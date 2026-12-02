import json
import os

from app import writeback
from tests.conftest import dt, make_item
from tests.helpers_b import engines, probe_cache, read_json  # noqa: F401

TODAY = "2026-11-15"
DIR = "videos/shorts/S02-two"


def setup_item(cfg, nw, status, at=None, posted_at=None, stage_before=None, folder=DIR):
    item = {"id": "nw:S02-two", "channel": "next-word", "kind": "short",
            "source": {"dir": str(nw / folder), "video": "renders/S02-two.mp4", "cover": None, "copy_file": None},
            "production": {"stage": "rendered", "next": None, "blocked_by": None, "stage_before": stage_before},
            "posts": {"youtube": {"status": status, "at": at, "posted_at": posted_at}}}
    return item


def apply(item, cfg):
    return writeback.apply(item, "youtube", cfg, today=TODAY)


def path(nw):
    return nw / DIR / "status.json"


def test_scheduled_writes_stage_and_new_york_time(engines):
    cfg, _, nw = engines
    item = setup_item(cfg, nw, "scheduled", at="2026-11-16T03:30:00+05:30")  # Sun 15 Nov 5:00 PM ET
    assert apply(item, cfg) is None
    d = read_json(path(nw))
    assert d["stage"] == "scheduled"
    assert d["upload"]["date"] == "2026-11-15" and d["upload"]["time_et"] == "17:00"
    assert d["updated"] == TODAY
    assert item["production"]["stage_before"] == "rendered"


def test_posted_uses_posted_at_and_summer_time(engines):
    cfg, _, nw = engines
    item = setup_item(cfg, nw, "posted", at="2027-07-10T20:30:00+05:30", posted_at="2027-07-10T21:30:00+05:30")
    apply(item, cfg)
    d = read_json(path(nw))
    assert d["stage"] == "published"
    assert d["upload"]["date"] == "2027-07-10" and d["upload"]["time_et"] == "12:00"  # EDT = UTC-4


def test_other_keys_and_order_are_kept(engines):
    cfg, _, nw = engines
    before = read_json(path(nw))
    item = setup_item(cfg, nw, "scheduled", at="2026-11-18T01:30:00+05:30")
    apply(item, cfg)
    after = read_json(path(nw))
    assert list(after) == list(before)
    assert list(after["upload"]) == list(before["upload"])
    for k in before:
        if k not in ("stage", "upload", "updated"):
            assert after[k] == before[k]


def test_format_one_space_indent_no_ascii_escape_final_newline(engines):
    cfg, _, nw = engines
    p = path(nw)
    d = read_json(p)
    d["next"] = "naïve ☃ text"
    p.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    apply(setup_item(cfg, nw, "scheduled", at="2026-11-18T01:30:00+05:30"), cfg)
    raw = p.read_bytes().decode("utf-8")
    assert raw.endswith("}\n") and not raw.endswith("\n\n")
    assert "☃" in raw and "\\u" not in raw
    assert raw.split("\n")[1].startswith(' "') and not raw.split("\n")[1].startswith('  ')
    assert "\r" not in raw
    assert not os.path.exists(str(p) + ".tmp")


def test_untick_restores_saved_stage(engines):
    cfg, _, nw = engines
    p = path(nw)
    item = setup_item(cfg, nw, "scheduled", at="2026-11-18T01:30:00+05:30")
    apply(item, cfg)
    assert read_json(p)["stage"] == "scheduled"
    item["posts"]["youtube"].update(status="planned")
    assert apply(item, cfg) is None
    d = read_json(p)
    assert d["stage"] == "rendered" and d["updated"] == TODAY
    assert item["production"]["stage_before"] is None  # used up


def test_all_non_live_statuses_restore(engines):
    cfg, _, nw = engines
    for status in ("ready", "planned", "skipped"):
        item = setup_item(cfg, nw, "scheduled", at="2026-11-18T01:30:00+05:30")
        apply(item, cfg)
        item["posts"]["youtube"]["status"] = status
        apply(item, cfg)
        assert read_json(path(nw))["stage"] == "rendered", status


def test_posted_then_unposted_goes_back_through_scheduled(engines):
    cfg, _, nw = engines
    item = setup_item(cfg, nw, "posted", at="2026-11-18T01:30:00+05:30", posted_at="2026-11-18T01:30:00+05:30")
    apply(item, cfg)
    assert read_json(path(nw))["stage"] == "published"
    item["posts"]["youtube"].update(status="scheduled", posted_at=None)
    apply(item, cfg)
    assert read_json(path(nw))["stage"] == "scheduled"
    assert item["production"]["stage_before"] == "rendered"  # saved once, not overwritten
    item["posts"]["youtube"]["status"] = "ready"
    apply(item, cfg)
    assert read_json(path(nw))["stage"] == "rendered"


def test_stage_before_is_not_overwritten_when_already_saved(engines):
    cfg, _, nw = engines
    item = setup_item(cfg, nw, "scheduled", at="2026-11-18T01:30:00+05:30", stage_before="packaged")
    apply(item, cfg)
    assert item["production"]["stage_before"] == "packaged"
    item["posts"]["youtube"]["status"] = "planned"
    apply(item, cfg)
    assert read_json(path(nw))["stage"] == "packaged"


def test_engine_already_scheduled_saves_rendered_not_scheduled(engines):
    cfg, _, nw = engines
    item = setup_item(cfg, nw, "posted", at="2026-11-18T01:30:00+05:30", folder="videos/shorts/S01-one")
    item["source"]["dir"] = str(nw / "videos/shorts/S01-one")  # fixture S01 is already stage "scheduled"
    apply(item, cfg)
    assert item["production"]["stage_before"] == "rendered"


def test_nothing_to_undo_writes_nothing(engines):
    cfg, _, nw = engines
    p = path(nw)
    before = p.read_bytes()
    mtime = p.stat().st_mtime_ns
    item = setup_item(cfg, nw, "skipped")
    assert apply(item, cfg) is None
    assert p.read_bytes() == before and p.stat().st_mtime_ns == mtime


def test_unchanged_post_does_not_rewrite(engines):
    cfg, _, nw = engines
    item = setup_item(cfg, nw, "scheduled", at="2026-11-18T01:30:00+05:30")
    apply(item, cfg)
    mtime = path(nw).stat().st_mtime_ns
    apply(item, cfg)
    assert path(nw).stat().st_mtime_ns == mtime


def test_failures_return_a_warning_sentence(engines):
    cfg, _, nw = engines
    item = setup_item(cfg, nw, "scheduled", at="2026-11-18T01:30:00+05:30", folder="videos/shorts/S07-bad")
    w = apply(item, cfg)
    assert isinstance(w, str) and "could not be read" in w and "saved in the app" in w
    item = setup_item(cfg, nw, "scheduled", at="2026-11-18T01:30:00+05:30", folder="videos/shorts/nope")
    assert "could not be read" in apply(item, cfg)
    item = setup_item(cfg, nw, "scheduled", at=None)
    assert "no time" in apply(item, cfg)


def test_path_outside_the_root_is_refused(engines, tmp_path):
    cfg, _, nw = engines
    outside = tmp_path / "outside"
    outside.mkdir()
    (outside / "status.json").write_text('{"stage": "rendered"}', encoding="utf-8")
    item = setup_item(cfg, nw, "scheduled", at="2026-11-18T01:30:00+05:30")
    item["source"]["dir"] = str(outside)
    assert "outside" in apply(item, cfg)
    assert json.loads((outside / "status.json").read_text()) == {"stage": "rendered"}


def test_channel_without_write_back_is_never_touched(engines):
    cfg, studio_root, _ = engines
    item = {"id": "fs:x", "channel": "felt-sense", "source": {"dir": str(studio_root)},
            "production": {}, "posts": {"instagram": {"status": "posted", "at": "2026-11-15T09:00:00+05:30"}}}
    assert writeback.apply(item, "instagram", cfg) is None
    assert not (studio_root / "status.json").exists()
