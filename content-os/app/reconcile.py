"""Check YouTube: make the ledger agree with what is really on the channel (YouTube is the truth).

`apply` works on a ledger in place and returns what it did; the server runs it inside Store.update(by="youtube")
so write-back, CALENDAR.md, backups and the log all follow the normal path. No network here.
"""
from __future__ import annotations

import re
from datetime import datetime, timedelta

from . import copytext, model, timeutil

PLATFORM = "youtube"
LATE = timedelta(minutes=30)        # a private video this long past its time "stayed private"
SAME = timedelta(minutes=5)         # times closer than this count as equal
STAYED_PRIVATE = "stayed Private after its time (YouTube may be locking API uploads; see youtube-setup.md step 6)"


def norm_title(text: str) -> str:
    """Lower case, punctuation gone, spaces collapsed."""
    return re.sub(r"[^0-9a-z]+", " ", re.sub(r"['’`]", "", (text or "").lower())).strip()


def _warning(code: str, message: str, items: list[str], at: str | None) -> dict:
    return {"level": "warn", "code": code, "message": message, "items": items, "at": at}


def _parse(text):
    try:
        return timeutil.parse_dt(text) if text else None
    except ValueError:
        return None


def _near(a: datetime | None, b: datetime | None, tol: timedelta = SAME) -> bool:
    return a is not None and b is not None and abs(a - b) < tol


def apply(config: dict, ledger: dict, channel: str, videos: list[dict], now: datetime) -> dict:
    """Reconcile one channel. Returns {matched, updated, warnings, changes} where `changes` is a list of
    (item_id, post_before) for every post that was changed (the server writes those back)."""
    ch_name = config["channels"][channel]["name"]
    tz = config["channels"][channel]["platforms"][PLATFORM]["tz"]
    items = [i for i in ledger["items"].values() if i.get("channel") == channel and PLATFORM in (i.get("posts") or {})]

    # two videos with one title: a warning, never a change by title
    by_norm: dict[str, list[dict]] = {}
    for v in videos:
        by_norm.setdefault(norm_title(v["title"]), []).append(v)
    dup_norms = {k for k, vs in by_norm.items() if k and len(vs) > 1}

    by_id = {}
    for it in items:
        vid = ((it["posts"][PLATFORM].get("youtube") or {}).get("video_id"))
        if vid:
            by_id[vid] = it
    # title keys for items that have no video id yet (the title as YouTube would show it)
    by_title: dict[str, list[dict]] = {}
    for it in items:
        if (it["posts"][PLATFORM].get("youtube") or {}).get("video_id"):
            continue
        keys = {norm_title(it.get("title") or "")}
        keys.add(norm_title(copytext.cut_title(it.get("title") or "", copytext.YT_TITLE_MAX)))
        for k in keys - {""}:
            by_title.setdefault(k, []).append(it)

    warnings: list[dict] = []
    changes: list[tuple[str, dict]] = []
    matched = 0
    claimed: set[str] = set()

    for k in sorted(dup_norms):
        vs = by_norm[k]
        warnings.append(_warning(
            "yt_duplicate_title",
            f'{ch_name} has {len(vs)} videos on YouTube titled "{vs[0]["title"]}" ({", ".join(v["id"] for v in vs)}). '
            f"Nothing was changed; delete the extra one in YouTube Studio.", [], None))

    for v in videos:
        item = by_id.get(v["id"])
        if item is None:
            k = norm_title(v["title"])
            if k in dup_norms:
                continue
            cands = [i for i in by_title.get(k, []) if i["id"] not in claimed]
            if len(cands) != 1:
                continue
            item = cands[0]
        if item["id"] in claimed:
            continue
        claimed.add(item["id"])
        matched += 1
        post = item["posts"][PLATFORM]
        before = dict(post)
        before["youtube"] = dict(post["youtube"]) if isinstance(post.get("youtube"), dict) else post.get("youtube")
        changed = _reconcile_post(item, post, v, tz, now, warnings, ch_name)
        if changed:
            changes.append((item["id"], before))
    return {"matched": matched, "updated": len(changes), "warnings": warnings, "changes": changes}


def _record(post: dict, v: dict, publish_at: str | None, channel_title: str | None, now: datetime, tz: str) -> None:
    old = post.get("youtube") if isinstance(post.get("youtube"), dict) else {}
    post["youtube"] = {"video_id": v["id"], "uploaded_at": old.get("uploaded_at") or timeutil.to_iso(timeutil.convert(now, tz)),
                       "publish_at": publish_at, "channel_title": old.get("channel_title") or channel_title or ""}
    post["url"] = post.get("url") or f"https://youtu.be/{v['id']}"


def _reconcile_post(item: dict, post: dict, v: dict, tz: str, now: datetime, warnings: list, ch_name: str) -> bool:
    start = (dict(post), dict(post["youtube"]) if isinstance(post.get("youtube"), dict) else None)
    pub = _parse(v.get("publish_at"))
    title = f'"{item.get("title") or item["id"]}"'

    if v["privacy"] == "public":
        when = pub or _parse(v.get("published_at"))
        cur = _parse(post.get("posted_at"))
        if post["status"] != "posted" or (when is not None and not _near(cur, when)):
            posted_at = timeutil.to_iso(timeutil.convert(when or now, tz))
            model.apply_patch(post, {"status": "posted", "at": post.get("at") or posted_at, "posted_at": posted_at}, tz, now)
        _record(post, v, v.get("publish_at"), None, now, tz)
    elif v["privacy"] == "private" and pub is not None:
        if pub > now:
            at_cur = _parse(post.get("at"))
            if post["status"] != "scheduled" or not _near(at_cur, pub, timedelta(seconds=60)):
                model.apply_patch(post, {"status": "scheduled", "at": timeutil.to_iso(timeutil.convert(pub, tz))}, tz, now)
            _record(post, v, v["publish_at"], None, now, tz)
        elif now - pub > LATE:
            warnings.append(_warning("yt_stayed_private", f"{title} ({ch_name}) {STAYED_PRIVATE}.", [item["id"]],
                                     timeutil.to_iso(timeutil.convert(pub, tz))))
    changed = (dict(post), dict(post["youtube"]) if isinstance(post.get("youtube"), dict) else None) != start
    return changed
