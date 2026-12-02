import pytest

from app import model
from tests.conftest import NOW

IG = "Asia/Kolkata"
FUTURE = "2026-11-15T18:00:00+05:30"
PAST = "2026-11-15T09:00:00+05:30"


def post(status="ready", at=None, **kw):
    p = model.new_post(status)
    p["at"] = at
    p.update(kw)
    return p


def test_box_state():
    assert model.box_state("scheduled") == {"scheduled": True, "posted": False}
    assert model.box_state("posted") == {"scheduled": True, "posted": True}
    for s in ("making", "ready", "planned", "skipped"):
        assert model.box_state(s) == {"scheduled": False, "posted": False}


def test_tick_scheduled_with_time():
    p = post("planned", FUTURE)
    model.tick(p, "scheduled", True, IG, NOW)
    assert p["status"] == "scheduled" and p["confirmed"] is True


def test_tick_scheduled_without_time_needs_time():
    p = post("ready")
    with pytest.raises(model.NeedsTime):
        model.tick(p, "scheduled", True, IG, NOW)
    assert p["at"] is None
    model.tick(p, "scheduled", True, IG, NOW, at=FUTURE)
    assert p["status"] == "scheduled" and p["at"] == FUTURE


def test_tick_posted_past_at_uses_at():
    p = post("scheduled", PAST)
    model.tick(p, "posted", True, IG, NOW)
    assert p["status"] == "posted" and p["posted_at"] == PAST


def test_tick_posted_future_at_uses_now():
    p = post("scheduled", FUTURE)
    model.tick(p, "posted", True, IG, NOW)
    assert p["status"] == "posted" and p["posted_at"] == "2026-11-15T10:00:00+05:30"


def test_tick_posted_from_ready_no_time():
    p = post("ready")
    model.tick(p, "posted", True, IG, NOW)
    assert p["status"] == "posted" and p["posted_at"] == "2026-11-15T10:00:00+05:30"
    assert model.box_state(p["status"]) == {"scheduled": True, "posted": True}


def test_untick_posted():
    p = post("posted", PAST, posted_at=PAST)
    model.tick(p, "posted", False, IG, NOW)
    assert p["status"] == "scheduled" and p["posted_at"] is None and p["at"] == PAST


def test_untick_scheduled():
    p = post("scheduled", FUTURE)
    model.tick(p, "scheduled", False, IG, NOW)
    assert p["status"] == "planned"
    q = post("scheduled", None)
    model.tick(q, "scheduled", False, IG, NOW)
    assert q["status"] == "ready" and q["at"] is None


def test_ready_clears_at():
    p = post("planned", FUTURE)
    model.apply_patch(p, {"status": "ready"}, IG, NOW)
    assert p["at"] is None and p["status"] == "ready"


def test_planned_and_scheduled_need_at():
    p = post("ready")
    with pytest.raises(model.ModelError):
        model.apply_patch(p, {"status": "planned"}, IG, NOW)
    with pytest.raises(model.NeedsTime):
        model.apply_patch(p, {"status": "scheduled"}, IG, NOW)


def test_setting_time_on_ready_plans_it():
    p = post("ready")
    model.apply_patch(p, {"at": FUTURE}, IG, NOW)
    assert p["status"] == "planned" and p["at"] == FUTURE
    model.apply_patch(p, {"at": None}, IG, NOW)
    assert p["status"] == "ready"


def test_time_is_stored_in_platform_zone():
    p = post("ready")
    model.apply_patch(p, {"at": "2026-11-16T03:30:00+05:30"}, "America/New_York", NOW)
    assert p["at"] == "2026-11-15T17:00:00-05:00"


def test_naive_and_bad_input_refused():
    p = post("ready")
    with pytest.raises(model.ModelError):
        model.apply_patch(p, {"at": "2026-11-15T18:00:00"}, IG, NOW)
    with pytest.raises(model.ModelError):
        model.apply_patch(p, {"status": "bogus"}, IG, NOW)
    with pytest.raises(model.ModelError):
        model.apply_patch(p, {"suggested_at": "x"}, IG, NOW)


def test_owner_edit_sets_confirmed_and_fields():
    p = post("ready")
    assert p["confirmed"] is False
    model.apply_patch(p, {"notes": "hi", "url": "https://x", "checks": ["a"]}, IG, NOW)
    assert p["confirmed"] is True and p["notes"] == "hi" and p["url"] == "https://x" and p["checks"] == ["a"]


def test_skip_and_unskip():
    p = post("ready")
    model.apply_patch(p, {"status": "skipped"}, IG, NOW)
    assert p["status"] == "skipped"
    model.apply_patch(p, {"status": "ready"}, IG, NOW)
    assert p["status"] == "ready"


def test_stats_row():
    p = post("posted", PAST, posted_at=PAST)
    row = model.add_stats(p, {"views": 10, "likes": 2}, NOW)
    assert p["stats"] == [row] and row["views"] == 10 and "taken_at" in row
    with pytest.raises(model.ModelError):
        model.add_stats(p, {"views": "many"}, NOW)
