"""YouTube numbers: views, likes and comments for every posted YouTube post, fetched at most 8 times a day.

Read-only: one `videos.list?part=statistics` call per 50 video ids (the read-only scope is already granted).
Each posted post with a `youtube.video_id` on a connected channel gets one stats row per run, in the same shape
the stats POST uses, plus `by: "youtube"`.

Limit: 8 runs per calendar day in the display zone (IST), at least 3 hours apart. Runs are recorded in
<data>/cache/stats-runs.json. All network traffic goes through the module-level `http_request`, so tests
replace it (as in app/youtube.py). Tokens come from the YouTube client and are never logged or returned.
"""
from __future__ import annotations

import json
import os
import threading
import urllib.parse
from datetime import datetime, timedelta
from pathlib import Path

from . import model, timeutil
from . import youtube as yt_mod

API = yt_mod.API
BATCH = 50
PER_DAY = 8
GAP = timedelta(hours=3)
KEEP = 20                                  # run times kept in the file
PLATFORM = "youtube"


def http_request(method: str, url: str, headers: dict | None = None, data: bytes | None = None,
                 timeout: float = 60) -> tuple[int, dict, bytes]:
    """The HTTP layer (replace in tests). Same contract as youtube.http_request."""
    return yt_mod.http_request(method, url, headers, data, timeout)


class StatsError(Exception):
    """A plain sentence for the owner."""


def _int(v):
    try:
        return int(v)
    except (TypeError, ValueError):
        return None


class StatsRunner:
    def __init__(self, config: dict, store, yt, now_fn, runs_path=None):
        self.config = config
        self.store = store
        self.yt = yt
        self.now_fn = now_fn
        self.tz = config["display_tz"]
        self.path = Path(runs_path) if runs_path else Path(store.dir) / "cache" / "stats-runs.json"
        self._lock = threading.Lock()

    # ---------- the limit ----------
    def now(self) -> datetime:
        return timeutil.convert(self.now_fn(), self.tz)

    def runs(self) -> list[datetime]:
        try:
            data = json.loads(self.path.read_text(encoding="utf-8"))
            raw = data.get("runs") if isinstance(data, dict) else None
        except (OSError, ValueError):
            raw = None
        out = []
        for r in raw or []:
            try:
                out.append(timeutil.convert(timeutil.parse_dt(r), self.tz))
            except (TypeError, ValueError):
                continue
        return sorted(out)

    def _record(self, when: datetime) -> None:
        runs = [timeutil.to_iso(r) for r in self.runs()] + [timeutil.to_iso(when)]
        self.path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.path.with_name(self.path.name + ".tmp")
        tmp.write_text(json.dumps({"runs": runs[-KEEP:]}, indent=1) + "\n", encoding="utf-8")
        os.replace(tmp, self.path)

    def next_allowed(self, n: datetime | None = None) -> datetime:
        """The first moment a run is allowed (n itself when it is allowed now)."""
        n = n or self.now()
        runs = self.runs()
        if not runs:
            return n
        last = runs[-1]
        t = max(n, last + GAP)
        while True:
            day = t.date()
            on_day = [r for r in runs if r.date() == day]
            if len(on_day) < PER_DAY:
                return t
            # the day is full: the next day's midnight (in the display zone), still GAP after the last run
            nxt = datetime.combine(day + timedelta(days=1), datetime.min.time(), tzinfo=t.tzinfo)
            t = timeutil.convert(max(nxt, last + GAP), self.tz)

    def allowed(self, n: datetime | None = None) -> bool:
        n = n or self.now()
        return self.next_allowed(n) <= n

    def status(self) -> dict:
        n = self.now()
        runs = self.runs()
        return {"last_run": timeutil.to_iso(runs[-1]) if runs else None,
                "next_at": timeutil.to_iso(self.next_allowed(n)), "allowed": self.allowed(n),
                "per_day": PER_DAY, "gap_hours": int(GAP.total_seconds() // 3600),
                "channels": self.channels()}

    # ---------- what to fetch ----------
    def channels(self) -> list[str]:
        st = self.yt.status()
        return [c for c, v in st.items() if v.get("connected")]

    def targets(self, ledger: dict) -> dict[str, list[tuple[str, str]]]:
        """channel -> [(item_id, video_id)] for posted YouTube posts with a video id."""
        out: dict[str, list[tuple[str, str]]] = {}
        chans = set(self.channels())
        for iid in sorted(ledger["items"]):
            it = ledger["items"][iid]
            post = (it.get("posts") or {}).get(PLATFORM)
            if it.get("channel") not in chans or not post or post.get("status") != "posted":
                continue
            vid = (post.get("youtube") or {}).get("video_id")
            if vid:
                out.setdefault(it["channel"], []).append((iid, str(vid)))
        return out

    def _fetch(self, channel: str, ids: list[str]) -> dict[str, dict]:
        """statistics for up to 50 ids in one call -> {video_id: {views, likes, comments}}."""
        url = f"{API}/videos?part=statistics&maxResults={BATCH}&id={urllib.parse.quote(','.join(ids), safe=',')}"
        status = 0
        body = b""
        for attempt in (0, 1):
            token = self.yt.access_token(channel, force=attempt == 1)
            try:
                status, _, body = http_request("GET", url, {"Authorization": f"Bearer {token}"}, None, 60)
            except OSError:
                raise StatsError("Could not reach YouTube to read the numbers. Try again later.") from None
            if status != 401:
                break
        if status != 200:
            raise StatsError(f"YouTube would not give the numbers: {yt_mod._api_message(status, body)}.")
        out = {}
        try:
            data = json.loads(body.decode("utf-8") or "{}")
        except (ValueError, UnicodeDecodeError):
            data = {}
        for v in (data.get("items") or []) if isinstance(data, dict) else []:
            s = v.get("statistics") or {}
            row = {"views": _int(s.get("viewCount")), "likes": _int(s.get("likeCount")),
                   "comments": _int(s.get("commentCount"))}
            out[str(v.get("id") or "")] = {k: x for k, x in row.items() if x is not None}
        return out

    # ---------- a run ----------
    def run(self, force_check: bool = True) -> dict:
        """Fetch and append. Returns {ran, updated, errors, next_at, message}. Refuses (ran False) when the limit
        says no or another run is going. A run is recorded when at least one call succeeded."""
        if not self._lock.acquire(blocking=False):
            return {"ran": False, "updated": 0, "errors": [], "next_at": timeutil.to_iso(self.next_allowed()),
                    "message": "The numbers are being refreshed right now."}
        try:
            n = self.now()
            if force_check and not self.allowed(n):
                nxt = self.next_allowed(n)
                return {"ran": False, "updated": 0, "errors": [], "next_at": timeutil.to_iso(nxt),
                        "message": f"Numbers refresh at most {PER_DAY} times a day, {int(GAP.total_seconds() // 3600)} hours apart. "
                                   f"Next refresh from {timeutil.convert(nxt, self.tz).strftime('%a %d %b, %I:%M %p').replace(' 0', ' ')} IST."}
            targets = self.targets(self.store.read())
            if not targets:
                return {"ran": False, "updated": 0, "errors": [], "next_at": timeutil.to_iso(n),
                        "message": "No posted video on a connected YouTube channel yet."}
            got: dict[str, dict] = {}
            errors: list[str] = []
            ok_calls = 0
            for channel, pairs in targets.items():
                ids = [v for _, v in pairs]
                for i in range(0, len(ids), BATCH):
                    try:
                        got.update(self._fetch(channel, ids[i:i + BATCH]))
                        ok_calls += 1
                    except (StatsError, yt_mod.YouTubeError) as e:
                        errors.append(str(e))
            if not ok_calls:
                return {"ran": False, "updated": 0, "errors": errors, "next_at": timeutil.to_iso(n),
                        "message": errors[0] if errors else "No numbers came back."}
            wanted = {iid: vid for pairs in targets.values() for iid, vid in pairs}

            def fn(ledger):
                count = 0
                for iid, vid in wanted.items():
                    it = ledger["items"].get(iid)
                    post = ((it or {}).get("posts") or {}).get(PLATFORM)
                    if not post or post.get("status") != "posted" or (post.get("youtube") or {}).get("video_id") != vid:
                        continue
                    row = got.get(vid)
                    if row is None:
                        continue
                    model.add_stats(post, dict(row, taken_at=timeutil.to_iso(n)), n, by="youtube")
                    count += 1
                return count
            updated = self.store.update(fn, by="youtube")
            self._record(n)
            return {"ran": True, "updated": updated, "errors": errors, "next_at": timeutil.to_iso(self.next_allowed()),
                    "message": f"Numbers refreshed for {updated} {'video' if updated == 1 else 'videos'}."}
        finally:
            self._lock.release()

    def run_if_allowed(self) -> dict | None:
        """For the start-up run and the hourly check: quiet, never raises."""
        try:
            if not self.allowed() or not self.channels():
                return None
            return self.run()
        except Exception as e:  # noqa: BLE001
            return {"ran": False, "updated": 0, "errors": [str(e)], "message": str(e)}

    def loop(self, stop: threading.Event | None = None, every: float = 3600, sleep=None) -> None:
        """Run now when allowed, then check every hour."""
        stop = stop or threading.Event()
        while not stop.is_set():
            r = self.run_if_allowed()
            if r and r.get("ran"):
                print(f"YouTube numbers: {r['message']}")
            if sleep:
                sleep(every)
            else:
                stop.wait(every)
