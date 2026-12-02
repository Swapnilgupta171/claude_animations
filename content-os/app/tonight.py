"""The Tonight screen's numbers (Phase 2, 2026-12-01): how the recent trial reels are doing against the usual
trial, and which ones could become tonight's main reel.

A trial is compared with the other trial reels **at the same age** (model.stats_at_age), because most views come in
the first hours. "Usual" = the median of those comparable trials. The verdict is a rough rule, shown as a word and
the numbers behind it, never as a decision made for the owner:

  early   under 12 hours old, or fewer than 3 comparable trials
  winner  views >= 1.3 x usual, and skip rate no worse than usual + 2 points (or no skip rate yet)
  drop    views < 0.7 x usual, and skip rate at or above usual
  keep    everything else
"""
from __future__ import annotations

from datetime import datetime, timedelta
from statistics import median

from . import model, timeutil

MAIN, TRIAL = "instagram", "instagram_trial"
RECENT_DAYS = 3        # "last night's trials": posted in the last 3 days
CANDIDATE_DAYS = 7     # winners this recent can still become a main reel
MIN_AGE_H = 12
MIN_PEERS = 3


def _posted_at(post: dict) -> datetime | None:
    t = post.get("posted_at") or post.get("at")
    return timeutil.parse_dt(t) if t else None


def _row_near(post: dict, age_h: float) -> dict | None:
    return model.stats_at_age(post, age_h) or model.stats_at_age(post, age_h, tolerance=1.0)


def _verdict(r: float | None, skip: float | None, usual_skip: float | None) -> str:
    if r is None:
        return "early"
    worse_skip = skip is not None and usual_skip is not None and skip > usual_skip + 2
    if r >= 1.3 and not worse_skip:
        return "winner"
    if r < 0.7 and (skip is None or usual_skip is None or skip >= usual_skip):
        return "drop"
    return "keep"


def trial_results(config: dict, ledger: dict, now: datetime) -> list[dict]:
    """Every trial posted in the last CANDIDATE_DAYS days, newest first, with its verdict."""
    trials = []
    for item in ledger.get("items", {}).values():
        ch = config["channels"].get(item.get("channel"))
        if not ch or TRIAL not in ch["platforms"]:
            continue
        post = (item.get("posts") or {}).get(TRIAL)
        if not post or post.get("status") != "posted":
            continue
        at = _posted_at(post)
        if at:
            trials.append((item, post, at))
    out = []
    for item, post, at in trials:
        if now - at > timedelta(days=CANDIDATE_DAYS):
            continue
        rows = post.get("stats") or []
        latest = rows[-1] if rows else None
        age_h = (timeutil.parse_dt(latest["taken_at"]) - at).total_seconds() / 3600 if latest and latest.get("taken_at") else None
        usual = {"views": None, "skip_pct": None, "avg_watch_s": None, "peers": 0}
        r = None
        if latest and age_h is not None and age_h >= MIN_AGE_H:
            peers = [_row_near(p2, age_h) for it2, p2, at2 in trials if it2["id"] != item["id"] and at2 < at]
            peers = [p for p in peers if p and p.get("views") is not None]
            usual["peers"] = len(peers)
            if len(peers) >= MIN_PEERS:
                for k in ("views", "skip_pct", "avg_watch_s"):
                    vals = [p[k] for p in peers if p.get(k) is not None]
                    usual[k] = round(median(vals), 1) if vals else None
                if usual["views"] and latest.get("views") is not None:
                    r = round(latest["views"] / usual["views"], 2)
        main = (item.get("posts") or {}).get(MAIN) or {}
        out.append({
            "item_id": item["id"], "story": item.get("story"), "posted_at": timeutil.to_iso(at),
            "recent": now - at <= timedelta(days=RECENT_DAYS), "age_h": round(age_h, 1) if age_h is not None else None,
            "latest": latest, "usual": usual, "views_x": r,
            "verdict": _verdict(r, (latest or {}).get("skip_pct"), usual["skip_pct"]),
            "main_status": main.get("status"), "main_at": main.get("at"),
        })
    out.sort(key=lambda t: t["posted_at"], reverse=True)
    return out


def build(config: dict, ledger: dict, now: datetime) -> dict:
    results = trial_results(config, ledger, now)
    # A winner can become the main reel when its main post is still free (ready, not planned or posted).
    candidates = [t for t in results if t["verdict"] == "winner" and t["main_status"] == "ready"]
    candidates.sort(key=lambda t: t["views_x"] or 0, reverse=True)
    return {"trials": [t for t in results if t["recent"]], "candidates": [t["item_id"] for t in candidates],
            "rule": "Compared with the median trial at the same age. Winner: 1.3x usual views or more without a worse "
                    "skip rate. Drop: under 0.7x usual views with a skip rate at or above usual."}
