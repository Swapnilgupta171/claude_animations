from datetime import date

import pytest

from app import timeutil as tu
from tests.conftest import NOW, dt, make_item


def test_ist_to_new_york_across_midnight():
    ist = dt("2026-11-16T03:30:00+05:30")  # Monday 3:30 AM IST
    ny = tu.convert(ist, "America/New_York")
    assert (ny.date(), ny.hour, ny.minute) == (date(2026, 11, 15), 17, 0)  # Sunday 5 PM
    assert tu.local_date(ist, "Asia/Kolkata") == date(2026, 11, 16)
    assert tu.local_date(ist, "America/New_York") == date(2026, 11, 15)


def test_daylight_vs_standard_time():
    pf = {"tz": "America/New_York", "slots": {"short": {"times": ["17:00"]}}}
    summer = tu.slots_on(pf, "short", date(2026, 7, 15))[0]
    winter = tu.slots_on(pf, "short", date(2026, 11, 15))[0]
    assert summer.utcoffset().total_seconds() == -4 * 3600
    assert winter.utcoffset().total_seconds() == -5 * 3600
    assert tu.convert(summer, "Asia/Kolkata").strftime("%H:%M") == "02:30"
    assert tu.convert(winter, "Asia/Kolkata").strftime("%H:%M") == "03:30"


def test_naive_time_refused():
    with pytest.raises(ValueError):
        tu.parse_dt("2026-11-15T17:00:00")


def test_slots_weekdays(cfg):
    pf = cfg["channels"]["next-word"]["platforms"]["youtube"]
    assert tu.slots_on(pf, "long", date(2026, 11, 17))  # Tuesday
    assert tu.slots_on(pf, "long", date(2026, 11, 20))  # Friday
    assert tu.slots_on(pf, "long", date(2026, 11, 18)) == []  # Wednesday
    assert len(tu.slots_on(pf, "short", date(2026, 11, 18))) == 2
    assert tu.slots_on(pf, "reel", date(2026, 11, 18)) == []


def test_free_vs_taken(cfg, ledger):
    make_item(ledger, "felt-sense", "reel", "a", status={"instagram": ("planned", "2026-11-15T18:00:00+05:30")})
    rows = [s for s in tu.slots_in_range(cfg, ledger, date(2026, 11, 15), 1)
            if s["channel"] == "felt-sense" and s["platform"] == "instagram"]
    assert [s["item_id"] for s in rows] == [None, "fs:a"]
    free = tu.free_slots(cfg, ledger, "felt-sense", "instagram", "reel", NOW, 3)
    assert free[0].startswith("2026-11-16T09:00")  # 9:00 today has passed, 18:00 is taken
    assert len(free) == 3
    ledger["items"]["fs:a"]["posts"]["instagram"]["status"] = "skipped"  # skipped frees the slot
    assert tu.free_slots(cfg, ledger, "felt-sense", "instagram", "reel", NOW, 1)[0].startswith("2026-11-15T18:00")


def test_next_word_slot_lands_on_ist_date(cfg, ledger):
    free = tu.free_slots(cfg, ledger, "next-word", "youtube", "short", NOW, 2)
    assert free[0] == "2026-11-15T11:00:00-05:00"
    assert tu.convert(dt(free[0]), "Asia/Kolkata").strftime("%d %H:%M") == "15 21:30"


def test_quiet_window_crosses_midnight(cfg):
    ig = cfg["channels"]["felt-sense"]["platforms"]["instagram"]
    assert tu.in_quiet(dt("2026-11-15T23:30:00+05:30"), ig)
    assert tu.in_quiet(dt("2026-11-15T03:00:00+05:30"), ig)
    assert not tu.in_quiet(dt("2026-11-15T07:00:00+05:30"), ig)
    assert not tu.in_quiet(dt("2026-11-15T22:59:00+05:30"), ig)


def test_display_format():
    d = dt("2026-11-16T03:30:00+05:30")
    out = tu.fmt_display(d, "Asia/Kolkata", "America/New_York")
    assert out == {"primary": "Mon 16 Nov, 3:30 AM IST", "secondary": "ET: Sun 5:00 PM"}
    assert tu.fmt_display(d, "Asia/Kolkata", "Asia/Kolkata")["secondary"] is None
