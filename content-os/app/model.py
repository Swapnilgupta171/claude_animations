"""Items, posts, status changes and the tick boxes (logic.md section 2)."""
from __future__ import annotations

from datetime import datetime

from . import timeutil

STATUSES = ("making", "ready", "planned", "scheduled", "posted", "skipped")
LIVE_STATUSES = ("planned", "scheduled", "posted")
STATS_KEYS = ("taken_at", "views", "reach", "likes", "comments", "saves", "shares", "follows", "avg_watch_s", "skip_pct",
              "total_watch_h", "reposts")
PATCH_KEYS = ("status", "at", "url", "notes", "checks", "posted_at")


class ModelError(Exception):
    """A change the owner asked for that cannot be made; the message is a plain sentence."""


class NeedsTime(ModelError):
    def __init__(self):
        super().__init__("This post needs a time before it can be scheduled.")


def new_post(status: str = "ready") -> dict:
    return {"status": status, "at": None, "suggested_at": None, "confirmed": False, "url": None,
            "posted_at": None, "notes": "", "checks": [], "stats": []}


def new_item(item_id: str, channel: str, kind: str, title: str, platforms: list[str], status: str = "ready") -> dict:
    return {"id": item_id, "channel": channel, "kind": kind, "title": title, "made": None, "shelf": None,
            "source": {"dir": None, "video": None, "cover": None, "copy_file": None},
            "duration_s": None,
            "production": {"stage": None, "next": None, "blocked_by": None, "stage_before": None},
            "missing": False, "notes": "",
            "posts": {p: new_post(status) for p in platforms}}


def box_state(status: str) -> dict:
    """Which tick boxes show as ticked for a status."""
    return {"scheduled": status in ("scheduled", "posted"), "posted": status == "posted"}


def post_time(post: dict) -> str | None:
    """The time a post counts at: posted_at when posted, else at."""
    if post.get("status") == "posted":
        return post.get("posted_at") or post.get("at")
    return post.get("at")


def _norm_time(value, tzname: str, label: str) -> str | None:
    if value is None:
        return None
    if not isinstance(value, str):
        raise ModelError(f"'{label}' must be a time written like 2026-11-15T18:00:00+05:30.")
    try:
        dt = timeutil.parse_dt(value)
    except ValueError:
        raise ModelError(f"'{label}' must be a time with an offset, like 2026-11-15T18:00:00+05:30.") from None
    return timeutil.to_iso(timeutil.convert(dt, tzname))


def apply_patch(post: dict, patch: dict, tzname: str, now: datetime) -> dict:
    """Apply an owner edit to a post in place. Raises ModelError / NeedsTime. Sets confirmed."""
    unknown = [k for k in patch if k not in PATCH_KEYS]
    if unknown:
        raise ModelError(f"These fields cannot be changed here: {', '.join(unknown)}.")

    old_status = post["status"]
    status = patch.get("status", old_status)
    if status not in STATUSES:
        raise ModelError(f"'{status}' is not a status. Use one of: {', '.join(STATUSES)}.")
    at = _norm_time(patch["at"], tzname, "at") if "at" in patch else post.get("at")

    if "at" in patch and "status" not in patch:
        if at and status == "ready":
            status = "planned"
        elif at is None and status == "planned":
            status = "ready"
    if "status" in patch and status == "ready":
        at = None
    if status in ("planned", "scheduled") and not at:
        if status == "scheduled":
            raise NeedsTime()
        raise ModelError("A planned post needs a time.")

    posted_at = None
    if status == "posted":
        if "posted_at" in patch:
            posted_at = _norm_time(patch["posted_at"], tzname, "posted_at")
        elif old_status == "posted":
            posted_at = post.get("posted_at")
        if posted_at is None:
            if at and timeutil.parse_dt(at) <= now:
                posted_at = at
            else:
                posted_at = timeutil.to_iso(timeutil.convert(now, tzname))

    if "url" in patch:
        url = patch["url"]
        if url is not None and not isinstance(url, str):
            raise ModelError("'url' must be text.")
        post["url"] = url or None
    if "notes" in patch:
        if not isinstance(patch["notes"], str):
            raise ModelError("'notes' must be text.")
        post["notes"] = patch["notes"]
    if "checks" in patch:
        checks = patch["checks"]
        if not isinstance(checks, list) or not all(isinstance(c, str) for c in checks):
            raise ModelError("'checks' must be a list of the ticked checklist lines.")
        post["checks"] = checks

    post["status"] = status
    post["at"] = at
    post["posted_at"] = posted_at
    post["confirmed"] = True
    return post


def tick(post: dict, box: str, on: bool, tzname: str, now: datetime, at: str | None = None) -> dict:
    """The tick-box table of logic.md 2.1. Raises NeedsTime when Scheduled needs a time."""
    if box not in ("scheduled", "posted"):
        raise ModelError("'box' must be 'scheduled' or 'posted'.")
    status = post["status"]
    if at is not None:
        post["at"] = _norm_time(at, tzname, "at")  # applied only if the change below succeeds
    cur_at = post.get("at")
    if box == "scheduled":
        if on:
            if status == "posted":
                patch = {}
            else:
                if not cur_at:
                    raise NeedsTime()
                patch = {"status": "scheduled", "at": cur_at}
        else:
            patch = {"status": "planned" if cur_at else "ready"}
    else:
        if on:
            patch = {} if status == "posted" else {"status": "posted"}
        elif status == "posted":
            patch = {"status": "scheduled", "at": cur_at or post.get("posted_at")}
        else:
            patch = {}
    return apply_patch(post, patch, tzname, now)


def add_stats(post: dict, row: dict, now: datetime, by: str | None = None) -> dict:
    """Append one stats row. `by` is set by the server only ("youtube" for fetched numbers); the owner's own
    rows from the stats POST carry no `by`."""
    if not isinstance(row, dict):
        raise ModelError("A stats row must be an object of numbers.")
    clean = {}
    for key, value in row.items():
        if key not in STATS_KEYS:
            raise ModelError(f"'{key}' is not a stats field.")
        if key == "taken_at":
            if not isinstance(value, str):
                raise ModelError("'taken_at' must be a time.")
        elif value is not None and (isinstance(value, bool) or not isinstance(value, (int, float))):
            raise ModelError(f"'{key}' must be a number.")
        clean[key] = value
    clean.setdefault("taken_at", timeutil.to_iso(now))
    if by:
        clean["by"] = by
    post.setdefault("stats", []).append(clean)
    return clean


def stats_at_age(post: dict, hours: float, tolerance: float = 0.5) -> dict | None:
    """The stats row taken closest to `hours` after the post went out, as long as it is within +-tolerance
    (0.5 = 12-36 h for 24 h). None when there is no such row (fetches run twice a day, so a young reel or a reel
    that was not fetched around that age has none). The row comes back with `age_h` added."""
    posted = post.get("posted_at") or post.get("at")
    if not posted or hours <= 0:
        return None
    start = timeutil.parse_dt(posted)
    best = None
    for row in post.get("stats") or []:
        if not row.get("taken_at"):
            continue
        age = (timeutil.parse_dt(row["taken_at"]) - start).total_seconds() / 3600
        if abs(age - hours) <= hours * tolerance and (best is None or abs(age - hours) < abs(best[0] - hours)):
            best = (age, row)
    return dict(best[1], age_h=round(best[0], 1)) if best else None
