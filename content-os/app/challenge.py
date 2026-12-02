"""The 100-day challenge block (logic.md section 8, shape in production.md 7.1)."""
from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime, timedelta

from . import timeutil
from .model import post_time


def _active_target(targets: list[dict], day: date) -> dict | None:
    """The entry with the latest `from` on or before `day`."""
    best = None
    for t in targets:
        f = date.fromisoformat(t["from"])
        if f <= day and (best is None or f >= date.fromisoformat(best["from"])):
            best = t
    return best


def _posts(config: dict, ledger: dict) -> list[dict]:
    """Every post that has a time and a status of planned, scheduled or posted."""
    out = []
    for item in ledger.get("items", {}).values():
        ch = config["channels"].get(item.get("channel"))
        if not ch:
            continue
        for plat, post in (item.get("posts") or {}).items():
            pf = ch["platforms"].get(plat)
            if not pf or post.get("status") not in ("planned", "scheduled", "posted"):
                continue
            stamp = post_time(post)
            if not stamp:
                continue
            at = timeutil.parse_dt(stamp)
            out.append({"item_id": item["id"], "channel": item["channel"], "platform": plat,
                        "kind": item.get("kind"), "status": post["status"], "at_raw": post.get("at"),
                        "when": at, "day": timeutil.local_date(at, pf["tz"])})
    return out


def build(config: dict, ledger: dict, now: datetime) -> dict:
    chal = config["challenge"]
    display_tz = config["display_tz"]
    start = date.fromisoformat(chal["start"])
    total = chal["days"]
    end = start + timedelta(days=total - 1)
    today = timeutil.local_date(now, display_tz)

    # Group the target entries by channel + platform + kind.
    groups: dict[tuple, list[dict]] = defaultdict(list)
    for t in chal["targets"]:
        groups[(t["channel"], t["platform"], t["kind"])].append(t)

    posts = _posts(config, ledger)
    by_key: dict[tuple, list[dict]] = defaultdict(list)
    for p in posts:
        by_key[(p["channel"], p["platform"], p["kind"])].append(p)

    days = []
    for n in range(1, total + 1):
        d = start + timedelta(days=n - 1)
        entries = []
        for key, entry_list in groups.items():
            active = _active_target(entry_list, d)
            if not active or "per_day" not in active:
                continue
            ch_id, plat, kind = key
            pf = config["channels"][ch_id]["platforms"][plat]
            day_posts = [p for p in by_key.get(key, []) if p["day"] == d]
            posted = [p for p in day_posts if p["status"] == "posted"]
            lined = [p for p in day_posts if p["status"] in ("planned", "scheduled")]
            slot_rows, used = [], set()
            for slot_at in timeutil.slots_on(pf, kind, d):
                hit = next((p for p in day_posts if p["at_raw"] and
                            timeutil.same_minute(timeutil.parse_dt(p["at_raw"]), slot_at)
                            and p["item_id"] not in used), None)
                if hit:
                    used.add(hit["item_id"])
                slot_rows.append({"at": timeutil.to_iso(slot_at),
                                  "item_id": hit["item_id"] if hit else None,
                                  "status": hit["status"] if hit else None})
            extra = [{"at": timeutil.to_iso(timeutil.convert(p["when"], pf["tz"])),
                      "item_id": p["item_id"], "status": p["status"]}
                     for p in day_posts if p["item_id"] not in used]
            entries.append({"channel": ch_id, "platform": plat, "kind": kind, "need": active["per_day"],
                            "bonus": bool(active.get("bonus")),
                            "posted": len(posted), "lined_up": len(lined), "slots": slot_rows, "extra": extra})

        # Bonus targets show on the day but never decide it; a day with only bonus targets is judged on them.
        req = [e for e in entries if not e["bonus"]] or entries
        met = bool(req) and all(e["posted"] >= e["need"] for e in req)
        any_posted = any(e["posted"] for e in entries)
        if not entries:
            state = "empty"
        elif d < today:
            state = "done" if met else ("partial" if any_posted else "missed")
        elif d == today:
            state = "done" if met else "today"
        else:
            if all(e["posted"] + e["lined_up"] >= e["need"] for e in req):
                state = "lined_up"
            elif any(e["posted"] + e["lined_up"] for e in req):
                state = "thin"
            else:
                state = "empty"
        days.append({"n": n, "date": d.isoformat(), "weekday": timeutil.WEEKDAYS[d.weekday()],
                     "state": state, "targets": entries})

    # Weeks (Monday to Sunday in each platform's zone).
    weeks = []
    week_start = start - timedelta(days=start.weekday())
    while week_start <= end:
        week_end = week_start + timedelta(days=6)
        w_targets = []
        for key, entry_list in groups.items():
            active = _active_target(entry_list, week_end)
            if not active or "per_week" not in active:
                continue
            in_week = [p for p in by_key.get(key, []) if week_start <= p["day"] <= week_end]
            w_targets.append({"channel": key[0], "platform": key[1], "kind": key[2],
                              "need": active["per_week"], "bonus": bool(active.get("bonus")),
                              "posted": sum(1 for p in in_week if p["status"] == "posted"),
                              "lined_up": sum(1 for p in in_week if p["status"] in ("planned", "scheduled")),
                              "item_ids": [p["item_id"] for p in in_week]})
        weeks.append({"start": week_start.isoformat(), "targets": w_targets})
        week_start += timedelta(days=7)

    # Streaks and totals.
    states = [dd["state"] for dd in days]
    streak = 0
    for dd in reversed(days):
        d = date.fromisoformat(dd["date"])
        if d >= today:
            continue
        if dd["state"] == "done":
            streak += 1
        else:
            break
    today_day = next((dd for dd in days if dd["date"] == today.isoformat()), None)
    if today_day and today_day["state"] == "done":
        streak += 1
    best = run = 0
    for dd in days:
        if date.fromisoformat(dd["date"]) > today:
            break
        run = run + 1 if dd["state"] == "done" else 0
        best = max(best, run)

    posted_total = sum(1 for p in posts if p["status"] == "posted" and start <= p["day"] <= end)
    days_done = states.count("done")

    milestones = []
    for m in chal["milestones"]:
        if 1 <= m <= total:
            md = start + timedelta(days=m - 1)
            reached = md <= today and days[m - 1]["state"] == "done"
            milestones.append({"n": m, "date": md.isoformat(), "reached": reached})

    ask_live = sorted(
        ({"item_id": p["item_id"], "platform": p["platform"], "at": p["at_raw"]}
         for p in posts if p["status"] == "scheduled" and p["when"] < now),
        key=lambda r: timeutil.minute_key(timeutil.parse_dt(r["at"])))

    return {
        "name": chal["name"], "start": chal["start"], "days_total": total,
        "today_n": (today - start).days + 1 if start <= today <= end else None,
        "today": today.isoformat(),
        "days_done": days_done, "streak": streak, "best_streak": best, "posted_total": posted_total,
        "milestones": milestones, "days": days, "weeks": weeks, "ask_live": ask_live,
    }
