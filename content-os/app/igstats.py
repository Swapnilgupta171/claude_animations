"""Instagram numbers for Felt Sense: reel insights fetched through Meta's official Graph API, at most twice a day.

How it works (built 2026-11-20, see instagram-plan.md; adjusted after a live test of the owner's token):
- The token is a never-expiring **system-user token** from "Instagram API setup with Unified login". It works on
  https://graph.facebook.com (not graph.instagram.com) and reads the Instagram account `instagram_api.ig_user_id`.
- Token file: <data>/instagram/<channel>.json. If <data>/instagram/<channel>-token.txt exists it is imported and deleted.
  The token is never logged, returned by the API, or written to the ledger.
- One run: list the account's reels (trial reels are included; `is_shared_to_feed` is false for a trial), match each
  to a ledger post (instagram = main, instagram_trial = trial), correct that post's time to the real publish time,
  and append one stats row (`by: "instagram"`). Reels that match nothing go to <data>/cache/ig-unmatched.json.
- A trial that later shows `is_shared_to_feed: true` was shared to the profile (a Reel Lab winner): the item's main
  `instagram` post is linked to the same media and ticked posted.
- Read-only. All network traffic goes through the module-level `http_request`, so tests replace it.
"""
from __future__ import annotations

import json
import os
import re
import threading
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from pathlib import Path

from . import model, timeutil

API = "https://graph.facebook.com/v24.0"
METRICS_BASE = "views,reach,likes,comments,saved,shares,total_interactions,ig_reels_avg_watch_time,ig_reels_video_view_total_time"
METRICS = METRICS_BASE + ",reels_skip_rate,reposts"  # if a reel refuses these two, it is asked again with METRICS_BASE
SNAP_KEEP = 400  # raw run snapshots kept in <data>/instagram/snapshots (the sheet refresh reads them)
MEDIA_FIELDS = "id,caption,timestamp,is_shared_to_feed,permalink,media_product_type"
PER_DAY = 2
GAP = timedelta(hours=6)
MANUAL_GAP = timedelta(minutes=10)
KEEP = 20
MAIN, TRIAL = "instagram", "instagram_trial"


def http_request(method: str, url: str, headers: dict | None = None, data: bytes | None = None,
                 timeout: float = 60) -> tuple[int, dict, bytes]:
    """The HTTP layer (replaced in tests)."""
    req = urllib.request.Request(url, method=method, data=data, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers or {}), e.read()


class IGError(Exception):
    """A plain sentence for the owner (never contains the token)."""


def norm(text: str | None) -> str:
    return re.sub(r"[^a-z0-9]+", "", (text or "").lower())[:40]


def first_line(text: str | None) -> str:
    for line in (text or "").splitlines():
        if line.strip():
            return line.strip()
    return ""


def parse_ig_time(ts: str) -> datetime:
    return datetime.strptime(ts, "%Y-%m-%dT%H:%M:%S%z")


def item_keys(item: dict) -> set[str]:
    """Normalised title + first line of the video's caption.txt."""
    keys = {norm(item.get("title"))}
    src = item.get("source") or {}
    d = src.get("dir")
    if d:
        for name in ([src["copy_file"]] if src.get("copy_file") else []) + ["caption.txt"]:
            try:
                keys.add(norm(first_line(Path(d, name).read_text(encoding="utf-8"))))
                break
            except OSError:
                continue
    return {k for k in keys if len(k) >= 8}


def same_text(a: str, b: str) -> bool:
    if not a or not b:
        return False
    short = min(len(a), len(b))
    return short >= 12 and (a.startswith(b) or b.startswith(a))


def match(ledger: dict, channel: str, media: list[dict], tz: str) -> tuple[list[dict], list[dict]]:
    """Pure. Returns (links, unmatched). A link = {media, item_id, platform, how} with how in
    linked | caption | graduated. Media are handled oldest first; a post is linked to at most one media."""
    items = {iid: it for iid, it in ledger["items"].items() if it.get("channel") == channel}
    taken: dict[tuple[str, str], str] = {}           # (item, platform) -> media id
    by_media: dict[str, tuple[str, str]] = {}        # media id -> (item, platform) of the first link
    for iid, it in items.items():
        for pf in (MAIN, TRIAL):
            mid = (((it.get("posts") or {}).get(pf) or {}).get("instagram") or {}).get("media_id")
            if mid:
                taken[(iid, pf)] = mid
                by_media.setdefault(mid, (iid, pf))
    keys = {iid: item_keys(it) for iid, it in items.items()}
    links, unmatched = [], []
    for m in sorted(media, key=lambda x: x.get("timestamp") or ""):
        mid = str(m.get("id"))
        shared = bool(m.get("is_shared_to_feed"))
        if mid in by_media:
            iid, pf = by_media[mid]
            links.append({"media": m, "item_id": iid, "platform": pf, "how": "linked"})
            if pf == TRIAL and shared and (iid, MAIN) not in taken and (items[iid].get("posts") or {}).get(MAIN):
                taken[(iid, MAIN)] = mid
                links.append({"media": m, "item_id": iid, "platform": MAIN, "how": "graduated"})
            continue
        pf = MAIN if shared else TRIAL
        cap = norm(first_line(m.get("caption")))
        day = timeutil.convert(parse_ig_time(m["timestamp"]), tz).date() if m.get("timestamp") else None
        # A reel can't belong to a video made after it was published (two videos may share a title).
        cands = [iid for iid, ks in keys.items() if any(same_text(cap, k) for k in ks)
                 and (items[iid].get("posts") or {}).get(pf) is not None and (iid, pf) not in taken
                 and not (day and items[iid].get("made") and items[iid]["made"] > day.isoformat())]
        if not cands:
            unmatched.append(m)
            continue

        def rank(iid):
            it = items[iid]
            post = it["posts"][pf]
            t = post.get("posted_at") or post.get("at")
            same_day = bool(t and day and timeutil.convert(timeutil.parse_dt(t), tz).date() == day)
            return (post.get("status") == "posted" and same_day, it.get("shelf") == "new" and not it.get("missing"),
                    it.get("made") or "")
        iid = max(cands, key=rank)
        taken[(iid, pf)] = mid
        by_media[mid] = (iid, pf)
        links.append({"media": m, "item_id": iid, "platform": pf, "how": "caption"})
    return links, unmatched


def stats_row(ins: dict) -> dict:
    row = {"views": ins.get("views"), "reach": ins.get("reach"), "likes": ins.get("likes"),
           "comments": ins.get("comments"), "saves": ins.get("saved"), "shares": ins.get("shares")}
    if ins.get("ig_reels_avg_watch_time") is not None:
        row["avg_watch_s"] = round(ins["ig_reels_avg_watch_time"] / 1000, 1)
    if ins.get("reels_skip_rate") is not None:   # the API gives a percentage, e.g. 31.2
        row["skip_pct"] = round(float(ins["reels_skip_rate"]), 1)
    if ins.get("ig_reels_video_view_total_time") is not None:   # milliseconds
        row["total_watch_h"] = round(ins["ig_reels_video_view_total_time"] / 3.6e6, 2)
    if ins.get("reposts") is not None:
        row["reposts"] = ins["reposts"]
    return {k: v for k, v in row.items() if v is not None}


class InstagramStats:
    def __init__(self, config: dict, store, now_fn, data_dir=None):
        self.config = config
        self.store = store
        self.now_fn = now_fn
        self.tz = config["display_tz"]
        base = Path(data_dir) if data_dir else Path(store.dir)
        self.tok_dir = base / "instagram"
        self.cache = base / "cache"
        self.runs_path = self.cache / "ig-stats-runs.json"
        self._lock = threading.Lock()

    # ---------- config and token ----------
    def channels(self) -> list[str]:
        return [c for c, ch in self.config["channels"].items() if (ch.get("instagram_api") or {}).get("enabled")]

    def cfg(self, channel: str) -> dict:
        return self.config["channels"][channel].get("instagram_api") or {}

    def _token_file(self, channel: str) -> Path:
        return self.tok_dir / f"{channel}.json"

    def token(self, channel: str) -> str | None:
        txt = self.tok_dir / f"{channel}-token.txt"
        if txt.exists():
            tok = txt.read_text(encoding="utf-8").strip()
            if tok:
                self.tok_dir.mkdir(parents=True, exist_ok=True)
                rec = {"token": tok, "ig_user_id": self.cfg(channel).get("ig_user_id"),
                       "imported_at": timeutil.to_iso(self.now())}
                tmp = self._token_file(channel).with_suffix(".tmp")
                tmp.write_text(json.dumps(rec, indent=1), encoding="utf-8")
                os.replace(tmp, self._token_file(channel))
            txt.unlink()
        try:
            return json.loads(self._token_file(channel).read_text(encoding="utf-8")).get("token") or None
        except (OSError, ValueError):
            return None

    def _mask(self, text: str, tok: str | None) -> str:
        return text.replace(tok, "***") if tok else text

    def _get(self, channel: str, path: str, **params) -> dict:
        tok = self.token(channel)
        if not tok:
            raise IGError("Instagram is not connected (see instagram-setup.md).")
        params["access_token"] = tok
        url = f"{API}/{path}?{urllib.parse.urlencode(params)}"
        try:
            status, _, body = http_request("GET", url, None, None, 60)
        except OSError:
            raise IGError("Could not reach Instagram. Try again later.") from None
        try:
            data = json.loads(body.decode("utf-8") or "{}")
        except (ValueError, UnicodeDecodeError):
            data = {}
        if status != 200:
            msg = ((data.get("error") or {}).get("message") if isinstance(data, dict) else None) or f"HTTP {status}"
            raise IGError(self._mask(f"Instagram said: {msg}", tok))
        return data

    # ---------- the limit ----------
    def now(self) -> datetime:
        return timeutil.convert(self.now_fn(), self.tz)

    def runs(self) -> list[datetime]:
        try:
            raw = json.loads(self.runs_path.read_text(encoding="utf-8")).get("runs") or []
        except (OSError, ValueError, AttributeError):
            raw = []
        out = []
        for r in raw:
            try:
                out.append(timeutil.convert(timeutil.parse_dt(r), self.tz))
            except (TypeError, ValueError):
                continue
        return sorted(out)

    def _record(self, when: datetime) -> None:
        runs = [timeutil.to_iso(r) for r in self.runs()] + [timeutil.to_iso(when)]
        self.cache.mkdir(parents=True, exist_ok=True)
        tmp = self.runs_path.with_name(self.runs_path.name + ".tmp")
        tmp.write_text(json.dumps({"runs": runs[-KEEP:]}, indent=1) + "\n", encoding="utf-8")
        os.replace(tmp, self.runs_path)

    def next_allowed(self, n: datetime | None = None, manual: bool = False) -> datetime:
        n = n or self.now()
        runs = self.runs()
        if not runs:
            return n
        last = runs[-1]
        if manual:
            return max(n, last + MANUAL_GAP)
        t = max(n, last + GAP)
        while len([r for r in runs if r.date() == t.date()]) >= PER_DAY:
            nxt = datetime.combine(t.date() + timedelta(days=1), datetime.min.time(), tzinfo=t.tzinfo)
            t = timeutil.convert(max(nxt, last + GAP), self.tz)
        return t

    def allowed(self, n: datetime | None = None, manual: bool = False) -> bool:
        n = n or self.now()
        return self.next_allowed(n, manual) <= n

    def unmatched(self) -> list[dict]:
        try:
            return json.loads((self.cache / "ig-unmatched.json").read_text(encoding="utf-8")).get("media") or []
        except (OSError, ValueError, AttributeError):
            return []

    def status(self) -> dict:
        n = self.now()
        runs = self.runs()
        conn = {c: bool(self.token(c)) for c in self.channels()}
        return {"last_run": timeutil.to_iso(runs[-1]) if runs else None,
                "next_at": timeutil.to_iso(self.next_allowed(n)), "allowed": self.allowed(n),
                "manual_allowed": self.allowed(n, manual=True), "per_day": PER_DAY,
                "channels": [c for c, ok in conn.items() if ok], "unmatched": len(self.unmatched())}

    # ---------- fetching ----------
    def media(self, channel: str) -> list[dict]:
        ig = self.cfg(channel).get("ig_user_id")
        if not ig:
            raise IGError(f"config.json: channels.{channel}.instagram_api.ig_user_id is missing.")
        cutoff = self.now() - timedelta(days=int(self.cfg(channel).get("fetch_days", 90)))
        out, after = [], None
        for _ in range(20):
            params = {"fields": MEDIA_FIELDS, "limit": 50}
            if after:
                params["after"] = after
            data = self._get(channel, f"{ig}/media", **params)
            page = [m for m in data.get("data") or [] if m.get("media_product_type") in (None, "REELS")]
            out += page
            after = ((data.get("paging") or {}).get("cursors") or {}).get("after")
            oldest = min((parse_ig_time(m["timestamp"]) for m in page if m.get("timestamp")), default=None)
            if not (data.get("paging") or {}).get("next") or not after or (oldest and oldest < cutoff):
                break
        return [m for m in out if not m.get("timestamp") or parse_ig_time(m["timestamp"]) >= cutoff]

    def insights(self, channel: str, media_id: str) -> dict:
        try:
            data = self._get(channel, f"{media_id}/insights", metric=METRICS)
        except IGError:
            data = self._get(channel, f"{media_id}/insights", metric=METRICS_BASE)
        out = {}
        for row in data.get("data") or []:
            vals = row.get("values") or []
            if vals and isinstance(vals[0].get("value"), (int, float)):
                out[row.get("name")] = vals[0]["value"]
        return out

    def account(self, channel: str) -> dict:
        ig = self.cfg(channel).get("ig_user_id")
        return self._get(channel, ig, fields="username,followers_count,media_count")

    # ---------- a run ----------
    def run(self, manual: bool = False) -> dict:
        if not self._lock.acquire(blocking=False):
            return {"ran": False, "updated": 0, "errors": [], "message": "Instagram numbers are being fetched right now."}
        try:
            n = self.now()
            chans = [c for c in self.channels() if self.token(c)]
            if not chans:
                return {"ran": False, "updated": 0, "errors": [], "message": "Instagram is not connected."}
            if not self.allowed(n, manual):
                nxt = self.next_allowed(n, manual)
                return {"ran": False, "updated": 0, "errors": [],
                        "message": f"Instagram numbers can be fetched again from "
                                   f"{timeutil.convert(nxt, self.tz).strftime('%I:%M %p').lstrip('0')} IST."}
            errors, plans, all_unmatched, accounts, snaps = [], [], [], {}, {}
            for ch in chans:
                try:
                    media = self.media(ch)
                    try:
                        accounts[ch] = self.account(ch)
                    except IGError as e:
                        errors.append(str(e))
                    links, unmatched = match(self.store.read(), ch, media, self.tz)
                    for ln in links:
                        try:
                            ln["insights"] = self.insights(ch, str(ln["media"]["id"]))
                        except IGError as e:
                            ln["insights"] = {}
                            errors.append(str(e))
                    plans += links
                    all_unmatched += [{"channel": ch, "id": m.get("id"), "timestamp": m.get("timestamp"),
                                       "trial": not m.get("is_shared_to_feed"), "permalink": m.get("permalink"),
                                       "caption": first_line(m.get("caption"))[:80]} for m in unmatched]
                    # Raw snapshot of every reel (matched or not), so the sheet refresh never calls Instagram itself.
                    raw = {}
                    for ln in links:
                        if ln["how"] != "graduated":
                            raw[str(ln["media"]["id"])] = dict(ln["media"], insights=ln["insights"],
                                                               item_id=ln["item_id"], platform=ln["platform"])
                    for m in unmatched:
                        try:
                            ins = self.insights(ch, str(m["id"]))
                        except IGError as e:
                            ins = {}
                            errors.append(str(e))
                        raw[str(m["id"])] = dict(m, insights=ins, item_id=None, platform=None)
                    snaps[ch] = list(raw.values())
                except IGError as e:
                    errors.append(str(e))
            if not plans and errors:
                return {"ran": False, "updated": 0, "errors": errors, "message": errors[0]}
            stamp = timeutil.to_iso(n)

            def fn(ledger):
                count, linked = 0, 0
                for ln in plans:
                    it = ledger["items"].get(ln["item_id"])
                    post = ((it or {}).get("posts") or {}).get(ln["platform"])
                    if not post:
                        continue
                    m = ln["media"]
                    if ln["how"] != "linked":
                        published = timeutil.to_iso(timeutil.convert(parse_ig_time(m["timestamp"]), self.tz))
                        when = stamp if ln["how"] == "graduated" else published
                        post["instagram"] = {"media_id": str(m["id"]), "permalink": m.get("permalink"),
                                             "matched_by": ln["how"], "matched_at": stamp}
                        post.update(status="posted", at=when, posted_at=when, confirmed=True)
                        if m.get("permalink") and not post.get("url"):
                            post["url"] = m["permalink"]
                        note = "Shared to profile (graduated trial), found by Instagram sync." if ln["how"] == "graduated" \
                            else "Linked to Instagram by sync; time is the real publish time."
                        post["notes"] = note
                        linked += 1
                    row = stats_row(ln.get("insights") or {})
                    if row and ln["how"] != "graduated":
                        model.add_stats(post, dict(row, taken_at=stamp), n, by="instagram")
                        count += 1
                return count, linked
            updated, linked = self.store.update(fn, by="instagram")
            self.cache.mkdir(parents=True, exist_ok=True)
            (self.cache / "ig-unmatched.json").write_text(
                json.dumps({"at": stamp, "media": all_unmatched}, indent=1, ensure_ascii=False), encoding="utf-8")
            if accounts:
                p = self.cache / "ig-account.json"
                try:
                    rows = json.loads(p.read_text(encoding="utf-8")).get("rows") or []
                except (OSError, ValueError, AttributeError):
                    rows = []
                for ch, a in accounts.items():
                    rows.append({"channel": ch, "taken_at": stamp, "followers": a.get("followers_count"),
                                 "media": a.get("media_count")})
                p.write_text(json.dumps({"rows": rows[-1000:]}, indent=1), encoding="utf-8")
            for ch, media in snaps.items():
                self._save_snapshot(ch, n, media)
            self._record(n)
            msg = f"Instagram numbers fetched for {updated} {'reel' if updated == 1 else 'reels'}"
            msg += f", {linked} newly linked" if linked else ""
            msg += f", {len(all_unmatched)} not matched to a video" if all_unmatched else ""
            return {"ran": True, "updated": updated, "linked": linked, "unmatched": len(all_unmatched),
                    "errors": errors, "message": msg + "."}
        finally:
            self._lock.release()

    # ---------- raw snapshots (read by D:/cluade-animations/ig-sheet/daily.py) ----------
    def snap_dir(self, channel: str) -> Path:
        return self.tok_dir / "snapshots" / channel

    def _save_snapshot(self, channel: str, when: datetime, media: list[dict]) -> None:
        """One file per run, the same shape ig-sheet used: {fetched_at, media: [{id, caption, timestamp,
        is_shared_to_feed, permalink, media_product_type, insights, item_id, platform}]}. No token inside."""
        d = self.snap_dir(channel)
        d.mkdir(parents=True, exist_ok=True)
        stamp = when.strftime("%Y-%m-%d_%H%M%S")
        tmp = d / f"{stamp}.tmp"
        tmp.write_text(json.dumps({"fetched_at": timeutil.to_iso(when), "channel": channel, "media": media},
                                  indent=1, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, d / f"{stamp}.json")
        for old in sorted(d.glob("*.json"))[:-SNAP_KEEP]:
            old.unlink()

    def run_if_allowed(self) -> dict | None:
        try:
            if not self.allowed() or not any(self.token(c) for c in self.channels()):
                return None
            return self.run()
        except Exception as e:  # noqa: BLE001
            return {"ran": False, "updated": 0, "errors": [str(e)], "message": str(e)}

    def loop(self, stop: threading.Event | None = None, every: float = 3600) -> None:
        stop = stop or threading.Event()
        while not stop.is_set():
            r = self.run_if_allowed()
            if r and r.get("ran"):
                print(r["message"])
            stop.wait(every)
