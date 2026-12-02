import copy
from datetime import datetime

from app import challenge
from tests.conftest import IST, NOW, make_item


def ig(ledger, name, status, at, **kw):
    return make_item(ledger, "felt-sense", "reel", name, status={"instagram": (status, at)}, platforms=["instagram"], **kw)


def day(block, n):
    return block["days"][n - 1]


def target(d, channel, platform="instagram", kind=None):
    return next(t for t in d["targets"] if t["channel"] == channel and t["platform"] == platform and (kind is None or t["kind"] == kind))


def ig_only(cfg):
    c = copy.deepcopy(cfg)
    c["challenge"]["targets"] = [t for t in c["challenge"]["targets"] if t["platform"] == "instagram"]
    return c


def test_empty_block_shape(cfg, ledger):
    b = challenge.build(cfg, ledger, NOW)
    assert len(b["days"]) == 100 and b["days_total"] == 100
    assert b["today_n"] == 3 and b["today"] == "2026-11-15"
    assert b["days"][0]["date"] == "2026-11-13" and b["days"][0]["weekday"] == "Fri"
    assert b["days"][-1]["date"] == "2027-02-20" and b["days"][-1]["weekday"] == "Sat"
    assert (b["days_done"], b["streak"], b["best_streak"], b["posted_total"]) == (0, 0, 0, 0)
    assert [m["n"] for m in b["milestones"]] == [7, 30, 50, 75, 100] and b["milestones"][0]["date"] == "2026-11-19"
    assert b["ask_live"] == [] and day(b, 3)["state"] == "today"


def test_outside_the_challenge(cfg, ledger):
    assert challenge.build(cfg, ledger, datetime(2026, 11, 1, 10, tzinfo=IST))["today_n"] is None
    assert challenge.build(cfg, ledger, datetime(2027, 3, 1, 10, tzinfo=IST))["today_n"] is None


def test_target_from_switching(cfg, ledger):
    b = challenge.build(cfg, ledger, NOW)
    assert [t["channel"] + t["platform"] for t in day(b, 1)["targets"]] == ["felt-senseinstagram"]  # day 1: IG only
    assert target(day(b, 2), "next-word", "youtube")["need"] == 1  # 14 Nov
    assert target(day(b, 3), "next-word", "youtube")["need"] == 1  # 15 Nov: 1 a day
    assert target(day(b, 4), "next-word", "youtube")["need"] == 2  # 16 Nov: 2 a day
    assert target(day(b, 3), "felt-sense", "instagram")["need"] == 2
    assert not any(t["platform"] == "youtube" and t["channel"] == "felt-sense" for t in day(b, 3)["targets"])
    assert any(t["platform"] == "youtube" and t["channel"] == "felt-sense" for t in day(b, 4)["targets"])


def test_platform_zone_day_rule(cfg, ledger):
    # 5 PM New York on Sun 15 Nov is 3:30 AM IST on Mon 16 Nov, but counts for 15 Nov.
    make_item(ledger, "next-word", "short", "s", status="scheduled", at="2026-11-15T17:00:00-05:00")
    b = challenge.build(cfg, ledger, NOW)
    t15 = target(day(b, 3), "next-word", "youtube")
    assert t15["lined_up"] == 1
    assert t15["slots"][1] == {"at": "2026-11-15T17:00:00-05:00", "item_id": "nw:s", "status": "scheduled"}
    assert t15["slots"][0]["item_id"] is None
    assert target(day(b, 4), "next-word", "youtube")["lined_up"] == 0


def test_extra_off_slot_posts(cfg, ledger):
    ig(ledger, "x", "planned", "2026-11-16T12:00:00+05:30")
    t = target(day(challenge.build(cfg, ledger, NOW), 4), "felt-sense", "instagram")
    assert t["lined_up"] == 1 and [e["item_id"] for e in t["extra"]] == ["fs:x"]


def test_day_states(cfg, ledger):
    ig(ledger, "a1", "posted", "2026-11-13T17:30:00+05:30")
    ig(ledger, "a2", "posted", "2026-11-13T23:30:00+05:30")
    ig(ledger, "b1", "posted", "2026-11-14T09:00:00+05:30")
    ig(ledger, "b2", "posted", "2026-11-14T18:00:00+05:30")  # day 2 also needs 1 Next Word short: partial
    ig(ledger, "c1", "scheduled", "2026-11-16T09:00:00+05:30")
    ig(ledger, "c2", "scheduled", "2026-11-16T18:00:00+05:30")
    ig(ledger, "d1", "planned", "2026-11-17T09:00:00+05:30")
    c = copy.deepcopy(cfg)
    b = challenge.build(c, ledger, NOW)
    assert day(b, 1)["state"] == "done"
    assert day(b, 2)["state"] == "partial"
    assert day(b, 3)["state"] == "today"
    assert day(b, 5)["state"] == "thin"  # 17 Nov: one lined up, needs more
    assert day(b, 6)["state"] == "empty"
    assert day(b, 4)["state"] == "thin"  # 16 Nov: IG covered, YouTube and Next Word not
    # now cover day 4 entirely
    for i in (1, 2):
        make_item(ledger, "felt-sense", "reel", f"yt{i}", status={"youtube": ("planned", f"2026-11-16T{'06:30' if i == 1 else '18:30'}:00+05:30")}, platforms=["youtube"])
        make_item(ledger, "next-word", "short", f"n{i}", status="planned", at=f"2026-11-16T{'11' if i == 1 else '17'}:00:00-05:00")
    assert day(challenge.build(c, ledger, NOW), 4)["state"] == "lined_up"


def test_missed_and_done_with_next_word(cfg, ledger):
    later = datetime(2026, 11, 16, 8, 0, tzinfo=IST)
    ig(ledger, "a1", "posted", "2026-11-14T09:00:00+05:30")
    ig(ledger, "a2", "posted", "2026-11-14T18:00:00+05:30")
    make_item(ledger, "next-word", "short", "n", status="posted", at="2026-11-14T17:00:00-05:00")
    b = challenge.build(cfg, ledger, later)
    assert day(b, 1)["state"] == "missed"
    assert day(b, 2)["state"] == "done"
    assert day(b, 3)["state"] == "missed"
    assert b["streak"] == 0 and b["best_streak"] == 1 and b["days_done"] == 1 and b["posted_total"] == 3


def test_streak_and_best_streak_with_a_missed_day(cfg, ledger):
    c = ig_only(cfg)
    now = datetime(2026, 11, 18, 10, 0, tzinfo=IST)
    for d in (13, 14, 16, 17):
        ig(ledger, f"a{d}", "posted", f"2026-11-{d}T09:00:00+05:30")
        ig(ledger, f"b{d}", "posted", f"2026-11-{d}T18:00:00+05:30")
    ig(ledger, "t1", "posted", "2026-11-18T09:00:00+05:30")
    b = challenge.build(c, ledger, now)
    assert [day(b, n)["state"] for n in range(1, 7)] == ["done", "done", "missed", "done", "done", "today"]
    assert (b["streak"], b["best_streak"], b["days_done"]) == (2, 2, 4)
    ig(ledger, "t2", "posted", "2026-11-18T09:30:00+05:30")
    b = challenge.build(c, ledger, now)
    assert day(b, 6)["state"] == "done"
    assert (b["streak"], b["best_streak"], b["days_done"]) == (3, 3, 5)


def test_scheduled_past_post_is_ask_live_not_posted(cfg, ledger):
    c = ig_only(cfg)
    ig(ledger, "a", "scheduled", "2026-11-15T09:00:00+05:30")
    ig(ledger, "f", "scheduled", "2026-11-15T18:00:00+05:30")
    b = challenge.build(c, ledger, NOW)
    assert b["ask_live"] == [{"item_id": "fs:a", "platform": "instagram", "at": "2026-11-15T09:00:00+05:30"}]
    assert target(day(b, 3), "felt-sense")["posted"] == 0 and b["posted_total"] == 0


def test_weekly_targets(cfg, ledger):
    make_item(ledger, "next-word", "long", "l1", status="planned", at="2026-11-17T14:00:00-05:00")
    make_item(ledger, "next-word", "long", "l2", status="posted", at="2026-11-20T14:00:00-05:00")
    make_item(ledger, "next-word", "long", "l3", status="planned", at="2026-11-24T14:00:00-05:00")  # next week
    b = challenge.build(cfg, ledger, NOW)
    assert b["weeks"][0]["start"] == "2026-11-09" and b["weeks"][0]["targets"] == []  # target starts 16 Nov
    w = b["weeks"][1]
    assert w["start"] == "2026-11-16"
    assert w["targets"] == [{"channel": "next-word", "platform": "youtube", "kind": "long", "need": 2, "bonus": False,
                             "posted": 1, "lined_up": 1, "item_ids": ["nw:l1", "nw:l2"]}]
    assert b["weeks"][2]["targets"][0]["lined_up"] == 1
    # weekly targets never touch a day's state
    assert all(t["kind"] != "long" for d in b["days"] for t in d["targets"])


def test_milestone_ignores_earlier_missed_days(cfg, ledger):
    c = ig_only(cfg)
    ig(ledger, "a", "posted", "2026-11-19T09:00:00+05:30")
    ig(ledger, "b", "posted", "2026-11-19T18:00:00+05:30")
    m = challenge.build(c, ledger, datetime(2026, 11, 19, 20, 0, tzinfo=IST))["milestones"][0]
    assert m == {"n": 7, "date": "2026-11-19", "reached": True}
    m = challenge.build(c, ledger, datetime(2026, 11, 18, 20, 0, tzinfo=IST))["milestones"][0]
    assert m["reached"] is False


def test_bonus_targets_never_break_a_day(cfg, ledger):
    """A day is judged on the required targets only; bonus targets still show their counts."""
    c = copy.deepcopy(cfg)
    for t in c["challenge"]["targets"]:
        if not (t["channel"] == "felt-sense" and t["platform"] == "instagram"):
            t["bonus"] = True
    b = challenge.build(c, ledger, NOW)
    plain = challenge.build(cfg, ledger, NOW)
    for day_b, day_p in zip(b["days"], plain["days"]):
        req = [e for e in day_b["targets"] if not e["bonus"]]
        if req and all(e["posted"] >= e["need"] for e in req) and day_b["date"] < b["today"]:
            assert day_b["state"] == "done"
        assert [e["posted"] for e in day_b["targets"]] == [e["posted"] for e in day_p["targets"]]
    assert b["days_done"] >= plain["days_done"]
