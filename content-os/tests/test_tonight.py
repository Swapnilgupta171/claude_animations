"""app/tonight.py: trial verdicts against the usual trial at the same age, and main-reel candidates."""
from datetime import datetime, timedelta, timezone

from app import tonight

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
CONFIG = {"channels": {"felt-sense": {"platforms": {"instagram": {}, "instagram_trial": {}}}}}


def iso(dt):
    return dt.isoformat(timespec="seconds")


def trial(i, posted_ago_h, views, skip=30.0, watch=6.0, age_h=24.0, main="ready"):
    posted = NOW - timedelta(hours=posted_ago_h)
    stats = [{"taken_at": iso(posted + timedelta(hours=age_h)), "views": views, "skip_pct": skip, "avg_watch_s": watch}]
    return {"id": f"fs:{i}", "channel": "felt-sense", "posts": {
        "instagram_trial": {"status": "posted", "posted_at": iso(posted), "stats": stats},
        "instagram": {"status": main},
    }}


def ledger(*items):
    return {"items": {it["id"]: it for it in items}}


def peers():
    # three older trials at about 1000 views at 24 h, skip 30
    return [trial("p1", 140, 900), trial("p2", 130, 1000), trial("p3", 120, 1100)]


def by_id(res):
    return {r["item_id"]: r for r in res}


def test_winner_needs_views_and_no_worse_skip():
    led = ledger(*peers(), trial("win", 30, 1500, skip=31.0), trial("skippy", 29, 1500, skip=40.0))
    r = by_id(tonight.trial_results(CONFIG, led, NOW))
    assert r["fs:win"]["verdict"] == "winner" and r["fs:win"]["views_x"] == 1.5
    assert r["fs:win"]["usual"]["peers"] == 3 and r["fs:win"]["usual"]["views"] == 1000
    assert r["fs:skippy"]["verdict"] == "keep"  # skip rate 10 points worse than usual


def test_drop_and_keep():
    led = ledger(*peers(), trial("low", 30, 600, skip=35.0), trial("lowgood", 29, 600, skip=20.0), trial("mid", 28, 1000))
    r = by_id(tonight.trial_results(CONFIG, led, NOW))
    assert r["fs:low"]["verdict"] == "drop"
    assert r["fs:lowgood"]["verdict"] == "keep"  # few views but people stay: not a drop
    assert r["fs:mid"]["verdict"] == "keep"


def test_early_when_young_or_too_few_peers():
    young = trial("young", 6, 5000, age_h=5)
    led = ledger(*peers(), young)
    assert by_id(tonight.trial_results(CONFIG, led, NOW))["fs:young"]["verdict"] == "early"
    led2 = ledger(trial("p1", 140, 900), trial("p2", 130, 1000), trial("new", 30, 5000))
    r = by_id(tonight.trial_results(CONFIG, led2, NOW))["fs:new"]
    assert r["verdict"] == "early" and r["usual"]["peers"] == 2


def test_build_recent_window_and_candidates():
    led = ledger(*peers(), trial("win", 30, 1500), trial("planned", 31, 2000, main="planned"))
    out = tonight.build(CONFIG, led, NOW)
    ids = [t["item_id"] for t in out["trials"]]
    assert "fs:p1" not in ids  # older than 3 days
    assert ids[0] == "fs:win"  # newest first
    assert out["candidates"] == ["fs:win"]  # the planned one is already someone's main
    assert out["rule"]


def test_skips_unposted_and_other_channels():
    led = ledger(*peers(), {"id": "fs:x", "channel": "felt-sense", "posts": {"instagram_trial": {"status": "planned"}}},
                 {"id": "nw:y", "channel": "next-word", "posts": {}})
    assert {r["item_id"] for r in tonight.trial_results(CONFIG, led, NOW)} == {"fs:p1", "fs:p2", "fs:p3"}
