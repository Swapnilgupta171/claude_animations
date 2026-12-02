from app import rules
from tests.conftest import NOW, make_item

TODAY_6PM = "2026-11-15T18:00:00+05:30"


def run(cfg, ledger, code):
    return [w for w in rules.compute(cfg, ledger, NOW) if w["code"] == code]


def ig(ledger, name, status, at, **kw):
    return make_item(ledger, "felt-sense", "reel", name, status={"instagram": (status, at)}, platforms=["instagram"], **kw)


def test_warning_shape(cfg, ledger):
    ig(ledger, "a", "planned", "2026-11-15T09:00:00+05:30")
    w = run(cfg, ledger, "overdue")[0]
    assert set(w) == {"level", "code", "message", "items", "at"}
    assert w["level"] == "error" and w["items"] == ["fs:a"] and w["message"].endswith(".")


def test_overdue(cfg, ledger):
    ig(ledger, "a", "planned", "2026-11-15T09:00:00+05:30")
    ig(ledger, "b", "scheduled", "2026-11-15T08:00:00+05:30")
    assert len(run(cfg, ledger, "overdue")) == 2


def test_no_overdue_when_future_or_posted(cfg, ledger):
    ig(ledger, "a", "planned", TODAY_6PM)
    ig(ledger, "b", "posted", "2026-11-14T09:00:00+05:30")
    assert run(cfg, ledger, "overdue") == []


def test_quiet_hours(cfg, ledger):
    ig(ledger, "a", "planned", "2026-11-16T23:30:00+05:30")
    ig(ledger, "b", "planned", "2026-11-17T06:00:00+05:30")
    assert len(run(cfg, ledger, "quiet_hours")) == 2


def test_no_quiet_hours_in_the_day(cfg, ledger):
    ig(ledger, "a", "planned", "2026-11-16T09:00:00+05:30")
    ig(ledger, "b", "planned", "2026-11-16T22:59:00+05:30")
    assert run(cfg, ledger, "quiet_hours") == []


def test_quiet_window_uses_platform_zone(cfg, ledger):
    cfg["channels"]["next-word"]["platforms"]["youtube"]["quiet"] = ["23:00", "07:00"]
    make_item(ledger, "next-word", "short", "n", status="planned", at="2026-11-16T05:00:00-05:00")
    assert len(run(cfg, ledger, "quiet_hours")) == 1  # 5 AM New York, though 3:30 PM IST


def test_double_slot(cfg, ledger):
    ig(ledger, "a", "planned", "2026-11-16T09:00:00+05:30")
    ig(ledger, "b", "scheduled", "2026-11-16T09:00:00+05:30")
    w = run(cfg, ledger, "double_slot")
    assert len(w) == 1 and sorted(w[0]["items"]) == ["fs:a", "fs:b"]
    assert run(cfg, ledger, "gap") == []  # not reported twice


def test_gap_and_no_gap(cfg, ledger):
    ig(ledger, "a", "planned", "2026-11-16T09:00:00+05:30")
    ig(ledger, "b", "planned", "2026-11-16T11:00:00+05:30")
    assert len(run(cfg, ledger, "gap")) == 1
    ledger["items"]["fs:b"]["posts"]["instagram"]["at"] = "2026-11-16T18:00:00+05:30"
    assert run(cfg, ledger, "gap") == []


def test_too_many(cfg, ledger):
    for i, t in enumerate(["09:00", "14:00", "18:00"]):
        ig(ledger, f"p{i}", "planned", f"2026-11-16T{t}:00+05:30")
    w = run(cfg, ledger, "too_many")
    assert len(w) == 1 and len(w[0]["items"]) == 3


def test_missing_file(cfg, ledger):
    ig(ledger, "a", "planned", TODAY_6PM, video=False)
    ig(ledger, "b", "planned", "2026-11-16T09:00:00+05:30", missing=True)
    ig(ledger, "c", "planned", "2026-11-16T18:00:00+05:30")
    assert {w["items"][0] for w in run(cfg, ledger, "missing_file")} == {"fs:a", "fs:b"}


def test_empty_slot_grouped_per_platform(cfg, ledger):
    w = run(cfg, ledger, "empty_slot")
    texts = {x["message"] for x in w}
    assert len(w) == 3  # Instagram, Felt Sense YouTube, Next Word YouTube
    assert any("Felt Sense on Instagram has 6 empty slots in the next 3 days" in t for t in texts)
    ig(ledger, "a", "planned", TODAY_6PM)
    assert any("5 empty slots" in x["message"] for x in run(cfg, ledger, "empty_slot"))


def test_runway(cfg, ledger):
    nw = lambda: [x for x in run(cfg, ledger, "runway") if "Next Word" in x["message"]]  # other channels have their own runway
    w = nw()
    assert len(w) == 1 and "target is 14" in w[0]["message"] and "Only 0" in w[0]["message"]
    for i in range(14):
        make_item(ledger, "next-word", "short", f"s{i}", status="planned", at=f"2026-11-{16 + i // 2:02d}T11:00:00-05:00")
    assert nw() == []


def test_no_cover(cfg, ledger):
    ig(ledger, "a", "planned", TODAY_6PM, cover=False)
    ig(ledger, "b", "planned", "2026-11-25T09:00:00+05:30", cover=False)  # beyond 3 days
    w = run(cfg, ledger, "no_cover")
    assert [x["items"] for x in w] == [["fs:a"]]


def test_old_shelf(cfg, ledger):
    ig(ledger, "a", "planned", TODAY_6PM, shelf="old")
    ig(ledger, "b", "planned", "2026-11-16T09:00:00+05:30", shelf="new")
    assert [x["items"] for x in run(cfg, ledger, "old_shelf")] == [["fs:a"]]


def test_off_slot(cfg, ledger):
    ig(ledger, "a", "planned", "2026-11-16T10:00:00+05:30")
    ig(ledger, "b", "planned", "2026-11-16T09:00:00+05:30")
    assert [x["items"] for x in run(cfg, ledger, "off_slot")] == [["fs:a"]]
    assert run(cfg, ledger, "off_slot")[0]["level"] == "info"


def test_off_slot_long_on_wrong_weekday(cfg, ledger):
    make_item(ledger, "next-word", "long", "l", status="planned", at="2026-11-18T14:00:00-05:00")  # Wednesday
    assert len(run(cfg, ledger, "off_slot")) == 1
    ledger["items"]["nw:l"]["posts"]["youtube"]["at"] = "2026-11-17T14:00:00-05:00"  # Tuesday
    assert run(cfg, ledger, "off_slot") == []


def test_unconfirmed(cfg, ledger):
    ig(ledger, "a", "scheduled", TODAY_6PM, confirmed=False)
    ig(ledger, "b", "scheduled", "2026-11-16T09:00:00+05:30", confirmed=True)
    assert [x["items"] for x in run(cfg, ledger, "unconfirmed")] == [["fs:a"]]


def test_duplicate_title(cfg, ledger):
    make_item(ledger, "felt-sense", "reel", "a", title="Same Title")
    make_item(ledger, "felt-sense", "reel", "b", title="same title")
    make_item(ledger, "felt-sense", "reel", "c", title="Same Title", status="skipped")
    w = run(cfg, ledger, "duplicate_title")
    assert len(w) == 1 and sorted(w[0]["items"]) == ["fs:a", "fs:b"]
    ledger["items"]["fs:b"]["posts"]["instagram"]["status"] = "skipped"
    assert len(run(cfg, ledger, "duplicate_title")) == 1  # youtube post of b is not skipped
    ledger["items"]["fs:b"]["posts"]["youtube"]["status"] = "skipped"
    assert run(cfg, ledger, "duplicate_title") == []


def test_posted_history_is_not_flagged(cfg, ledger):
    ig(ledger, "old", "posted", "2026-11-13T23:30:00+05:30")  # the real 11:30 PM post
    assert run(cfg, ledger, "quiet_hours") == []
    assert run(cfg, ledger, "off_slot") == []


def test_errors_sorted_first(cfg, ledger):
    ig(ledger, "a", "planned", "2026-11-15T09:00:00+05:30")
    levels = [w["level"] for w in rules.compute(cfg, ledger, NOW)]
    assert levels == sorted(levels, key=["error", "warn", "info"].index)
