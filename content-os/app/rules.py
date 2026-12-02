"""The 13 warnings (logic.md section 7). Recomputed on every state read."""
from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta

from . import timeutil
from .model import LIVE_STATUSES

LEVEL_ORDER = {"error": 0, "warn": 1, "info": 2}


def _warning(level: str, code: str, message: str, items: list[str], at: str | None) -> dict:
    return {"level": level, "code": code, "message": message, "items": items, "at": at}


def _plural(n: int, one: str, many: str) -> str:
    return f"{n} {one if n == 1 else many}"


def compute(config: dict, ledger: dict, now: datetime) -> list[dict]:
    items = ledger.get("items", {})
    display_tz = config["display_tz"]
    out: list[dict] = []

    # Flatten live posts: (item, channel, platform, post, at_dt)
    live = []
    for item in items.values():
        ch = config["channels"].get(item.get("channel"))
        if not ch:
            continue
        for plat, post in (item.get("posts") or {}).items():
            pf = ch["platforms"].get(plat)
            if not pf or post.get("status") not in LIVE_STATUSES or not post.get("at"):
                continue
            live.append({"item": item, "ch_id": item["channel"], "ch": ch, "plat": plat, "pf": pf,
                         "post": post, "at": timeutil.parse_dt(post["at"])})

    def when(e) -> str:
        return timeutil.fmt(e["at"], display_tz) + " " + timeutil.zone_label(display_tz, e["at"])

    def title(e) -> str:
        return f'"{e["item"].get("title") or e["item"]["id"]}"'

    def where(e) -> str:
        return f'{e["ch"]["name"]} on {e["pf"]["label"]}'

    for e in live:
        post, item, at = e["post"], e["item"], e["at"]
        status = post["status"]
        not_posted = status != "posted"

        ig = post.get("instagram") or {}
        if ig.get("missed") and status == "planned" and not ig.get("media_id"):
            out.append(_warning("error", "ig_missed_slot",
                                f"Missed the {when(e)} Instagram slot for {title(e)} ({where(e)}): Content OS did not "
                                f"post it ({ig.get('missed_why') or 'it was not running'}). Post it now or pick a new time.",
                                [item["id"]], post["at"]))
        elif ig.get("needs_check") and not ig.get("media_id"):
            out.append(_warning("error", "ig_needs_check",
                                f"Instagram did not answer when {title(e)} ({where(e)}) was published. Check the "
                                f"Instagram app: tick Posted if the reel is there, or clear it on the card.",
                                [item["id"]], post["at"]))
        elif ig.get("error") and status != "posted" and not ig.get("media_id"):
            out.append(_warning("error", "ig_publish_failed",
                                f"Posting {title(e)} ({where(e)}) to Instagram failed: {ig['error']}",
                                [item["id"]], post["at"]))
        armed_window = status == "scheduled" and ig.get("auto") and at > now - timedelta(minutes=15)
        if status in ("planned", "scheduled") and at < now and not ig.get("missed") and not armed_window:
            out.append(_warning("error", "overdue",
                                f"{title(e)} ({where(e)}) was {status} for {when(e)} and that time has passed. "
                                f"Mark it posted, or move it to a new time.",
                                [item["id"]], post["at"]))
        if not_posted and timeutil.in_quiet(at, e["pf"]):
            q = e["pf"]["quiet"]
            out.append(_warning("error", "quiet_hours",
                                f"{title(e)} ({where(e)}) is set for {when(e)}, inside the quiet hours "
                                f"({q[0]} to {q[1]} {timeutil.zone_label(e['pf']['tz'], at)}).",
                                [item["id"]], post["at"]))
        if not_posted and (item.get("missing") or not (item.get("source") or {}).get("video")):
            reason = "its folder is missing" if item.get("missing") else "it has no video file"
            out.append(_warning("error", "missing_file",
                                f"{title(e)} ({where(e)}) has a time ({when(e)}) but {reason}.",
                                [item["id"]], post["at"]))
        if not_posted and not any(timeutil.same_minute(at, s) for s in
                                  timeutil.slots_on(e["pf"], item.get("kind"), timeutil.local_date(at, e["pf"]["tz"]))):
            out.append(_warning("info", "off_slot",
                                f"{title(e)} ({where(e)}) is set for {when(e)}, which is not one of the usual posting times.",
                                [item["id"]], post["at"]))
        if status == "scheduled" and not post.get("confirmed"):
            out.append(_warning("info", "unconfirmed",
                                f"{title(e)} ({where(e)}) shows as scheduled for {when(e)}, but you have not confirmed it yet.",
                                [item["id"]], post["at"]))

    # Group by channel + platform for the pair rules.
    groups: dict[tuple, list] = defaultdict(list)
    for e in live:
        groups[(e["ch_id"], e["plat"])].append(e)

    for (ch_id, plat), es in groups.items():
        es.sort(key=lambda e: e["at"])
        pf, ch = es[0]["pf"], es[0]["ch"]
        label = f'{ch["name"]} on {pf["label"]}'

        # double_slot
        by_minute = defaultdict(list)
        for e in es:
            by_minute[timeutil.minute_key(e["at"])].append(e)
        for same in by_minute.values():
            if len(same) > 1 and any(x["post"]["status"] != "posted" for x in same):
                out.append(_warning("error", "double_slot",
                                    f"{_plural(len(same), 'post', 'posts')} on {label} share the same time, {when(same[0])}: "
                                    + " and ".join(title(x) for x in same) + ".",
                                    [x["item"]["id"] for x in same], same[0]["post"]["at"]))

        # gap
        min_gap = pf.get("min_gap_hours")
        if min_gap:
            for a, b in zip(es, es[1:]):
                if timeutil.same_minute(a["at"], b["at"]):
                    continue
                if (b["at"] - a["at"]) < timedelta(hours=min_gap) and (
                        a["post"]["status"] != "posted" or b["post"]["status"] != "posted"):
                    out.append(_warning("warn", "gap",
                                        f"{title(a)} and {title(b)} on {label} are less than {min_gap} hours apart "
                                        f"({when(a)} and {when(b)}).",
                                        [a["item"]["id"], b["item"]["id"]], b["post"]["at"]))

        # too_many
        max_day = pf.get("max_per_day")
        if max_day:
            per_day = defaultdict(list)
            for e in es:
                per_day[timeutil.local_date(e["at"], pf["tz"])].append(e)
            for d, day_posts in sorted(per_day.items()):
                if len(day_posts) > max_day and any(x["post"]["status"] != "posted" for x in day_posts):
                    out.append(_warning("warn", "too_many",
                                        f"{label} has {len(day_posts)} posts on {timeutil.WEEKDAYS[d.weekday()]} {d.day} "
                                        f"{timeutil.MONTHS[d.month - 1]}, more than the {max_day} a day you set.",
                                        [x["item"]["id"] for x in day_posts], day_posts[0]["post"]["at"]))

    # empty_slot: one warning per channel + platform
    horizon = now + timedelta(days=3)
    for ch_id, ch in config["channels"].items():
        for plat, pf in ch["platforms"].items():
            empty = []
            for kind in pf.get("slots", {}):
                taken = timeutil.taken_map(ledger, ch_id, plat, kind)
                start = timeutil.local_date(now, pf["tz"]) - timedelta(days=1)
                for i in range(6):
                    for at in timeutil.slots_on(pf, kind, start + timedelta(days=i)):
                        if now < at <= horizon and timeutil.minute_key(at) not in taken:
                            empty.append(at)
            if empty:
                empty.sort()
                out.append(_warning("warn", "empty_slot",
                                    f'{ch["name"]} on {pf["label"]} has {_plural(len(empty), "empty slot", "empty slots")} '
                                    f"in the next 3 days.",
                                    [], timeutil.to_iso(empty[0])))

    # runway: lined-up Next Word-style Shorts ahead
    for ch_id, ch in config["channels"].items():
        for plat, pf in ch["platforms"].items():
            target = pf.get("ahead_target")
            if not target:
                continue
            ahead = [e for e in live if e["ch_id"] == ch_id and e["plat"] == plat
                     and e["item"].get("kind") == "short" and e["post"]["status"] in ("planned", "scheduled")
                     and e["at"] >= now]
            if len(ahead) < target:
                out.append(_warning("warn", "runway",
                                    f'Only {len(ahead)} {ch["name"]} Shorts are lined up ahead; the target is {target}.',
                                    [], None))

    # no_cover: one per item, for posts in the next 3 days
    seen = set()
    for e in sorted(live, key=lambda e: e["at"]):
        iid = e["item"]["id"]
        if (e["post"]["status"] in ("planned", "scheduled") and now <= e["at"] <= horizon
                and not (e["item"].get("source") or {}).get("cover") and iid not in seen):
            seen.add(iid)
            out.append(_warning("warn", "no_cover",
                                f'{title(e)} goes out on {when(e)} but has no cover image.', [iid], e["post"]["at"]))

    # old_shelf: one per item
    for item in items.values():
        if item.get("shelf") != "old":
            continue
        ch = config["channels"].get(item.get("channel"))
        if ch is None:
            continue
        posts = [(p, q) for p, q in (item.get("posts") or {}).items()
                 if q.get("status") in ("planned", "scheduled") and p in ch["platforms"]]
        if posts:
            names = ", ".join(sorted(ch["platforms"][p]["label"] for p, _ in posts))
            out.append(_warning("warn", "old_shelf",
                                f'"{item.get("title") or item["id"]}" is on the old shelf (it did not pass the hook check) '
                                f"but is planned or scheduled on {names}.",
                                [item["id"]], posts[0][1].get("at")))

    # duplicate_title
    by_title = defaultdict(list)
    for item in items.values():
        posts = (item.get("posts") or {}).values()
        if posts and all(q.get("status") == "skipped" for q in posts):
            continue
        t = (item.get("title") or "").strip().lower()
        if t:
            by_title[(item.get("channel"), t)].append(item)
    for (ch_id, _), same in by_title.items():
        if len(same) > 1:
            out.append(_warning("info", "duplicate_title",
                                f'{len(same)} videos in {config["channels"].get(ch_id, {}).get("name", ch_id)} share the title '
                                f'"{same[0].get("title")}".',
                                [i["id"] for i in same], None))

    out.sort(key=lambda w: (LEVEL_ORDER[w["level"]],
                            timeutil.minute_key(timeutil.parse_dt(w["at"])) if w["at"] else 10**12, w["code"]))
    return out
