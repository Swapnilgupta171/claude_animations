import json
import shutil

import pytest

from app import probe
from app.adapters import nextword, studio
from tests.helpers_b import engines, probe_cache  # noqa: F401


def by_id(found):
    return {f["id"]: f for f in found}


# ---------- studio ----------

def test_studio_finds_folders_with_mp4_only(engines):
    cfg, _, _ = engines
    found, problems = studio.scan("felt-sense", cfg["channels"]["felt-sense"])
    ids = sorted(by_id(found))
    assert ids == ["fs:2026-11-11_old-one", "fs:2026-11-13_gamma-slug-here", "fs:2026-11-14_alpha-one",
                   "fs:2026-11-14_beta-two"]  # empty-folder has no mp4, broken-json is skipped
    assert any("broken-json" in p for p in problems)


def test_studio_video_choice_folder_named_mp4_wins(engines):
    cfg, _, _ = engines
    found = by_id(studio.scan("felt-sense", cfg["channels"]["felt-sense"])[0])
    assert found["fs:2026-11-14_alpha-one"]["source"]["video"] == "2026-11-14_alpha-one.mp4"


def test_studio_video_choice_largest_not_voice_only(engines):
    cfg, _, _ = engines
    found = by_id(studio.scan("felt-sense", cfg["channels"]["felt-sense"])[0])
    # the voice-only file is bigger but must lose
    assert found["fs:2026-11-14_beta-two"]["source"]["video"] == "beta-two-engine.mp4"


def test_studio_only_voice_only_mp4_gives_no_video(engines):
    cfg, studio_root, _ = engines
    (studio_root / "videos/new/2026-11-14_beta-two/beta-two-engine.mp4").unlink()
    found = by_id(studio.scan("felt-sense", cfg["channels"]["felt-sense"])[0])
    assert found["fs:2026-11-14_beta-two"]["source"]["video"] is None


def test_studio_title_fallbacks(engines):
    cfg, _, _ = engines
    found = by_id(studio.scan("felt-sense", cfg["channels"]["felt-sense"])[0])
    assert found["fs:2026-11-14_alpha-one"]["title"] == "People Can Only Give You What They Have"  # caption wins over script.json
    assert found["fs:2026-11-14_beta-two"]["title"] == "Beta From Script"
    assert found["fs:2026-11-13_gamma-slug-here"]["title"] == "Gamma Slug Here"


def test_studio_item_shape(engines):
    cfg, _, _ = engines
    it = by_id(studio.scan("felt-sense", cfg["channels"]["felt-sense"])[0])["fs:2026-11-14_alpha-one"]
    assert it["kind"] == "reel" and it["made"] == "2026-11-14" and it["shelf"] == "new"
    assert it["source"]["cover"] == "cover.jpg" and it["source"]["copy_file"] == "caption.txt"
    assert it["source"]["dir"].endswith("videos/new/2026-11-14_alpha-one") and "\\" not in it["source"]["dir"]
    assert it["production"]["stage"] == "rendered"
    assert set(it["initial_posts"]) == {"instagram", "youtube"}
    assert "posts" not in it
    beta = by_id(studio.scan("felt-sense", cfg["channels"]["felt-sense"])[0])["fs:2026-11-14_beta-two"]
    assert beta["source"]["cover"] is None and beta["source"]["copy_file"] is None


def test_studio_shelf_sets_initial_status(engines):
    cfg, _, _ = engines
    found = by_id(studio.scan("felt-sense", cfg["channels"]["felt-sense"])[0])
    assert {p["status"] for p in found["fs:2026-11-14_alpha-one"]["initial_posts"].values()} == {"ready"}
    old = found["fs:2026-11-11_old-one"]
    assert old["shelf"] == "old"
    assert {p["status"] for p in old["initial_posts"].values()} == {"skipped"}


def test_studio_duration_uses_probe(engines, monkeypatch):
    cfg, _, _ = engines
    monkeypatch.setattr(probe, "duration", lambda p: 12.5)
    found = by_id(studio.scan("felt-sense", cfg["channels"]["felt-sense"])[0])
    assert found["fs:2026-11-14_alpha-one"]["duration_s"] == 12.5


# ---------- next word ----------

def test_nextword_counts_and_skips(engines):
    cfg, _, _ = engines
    found, problems = nextword.scan("next-word", cfg["channels"]["next-word"])
    ids = sorted(by_id(found))
    assert ids == ["nw:001-long-one", "nw:S01-one", "nw:S02-two", "nw:S03-three", "nw:S04-four",
                   "nw:S05-five", "nw:S06-six"]  # _batches, _hidden, _lab, no-status, files: skipped
    assert any("S07-bad" in p for p in problems)
    kinds = [f["kind"] for f in found]
    assert kinds.count("short") == 6 and kinds.count("long") == 1


def test_nextword_id_prefix_for_a_second_channel(engines):
    cfg, _, _ = engines
    ch = dict(cfg["channels"]["next-word"], id_prefix="na")
    found, _ = nextword.scan("night-atlas", ch)
    assert found and all(f["id"].startswith("na:") and f["channel"] == "night-atlas" for f in found)


@pytest.mark.parametrize("stage,status", [
    ("topic", "making"), ("research", "making"), ("script", "making"), ("direction", "making"),
    ("build", "making"), ("review", "making"), ("rendered", "ready"), ("packaged", "ready"),
    ("scheduled", "scheduled"), ("published", "posted"), ("dropped", "skipped")])
def test_nextword_every_stage_maps_to_a_status(engines, stage, status):
    cfg, _, nw = engines
    p = nw / "videos/shorts/S02-two/status.json"
    data = json.loads(p.read_text(encoding="utf-8"))
    data["stage"] = stage
    p.write_text(json.dumps(data), encoding="utf-8")
    found = by_id(nextword.scan("next-word", cfg["channels"]["next-word"])[0])
    assert found["nw:S02-two"]["initial_posts"]["youtube"]["status"] == status


def test_nextword_times_new_york(engines):
    cfg, _, _ = engines
    found = by_id(nextword.scan("next-word", cfg["channels"]["next-word"])[0])
    sched = found["nw:S01-one"]["initial_posts"]["youtube"]
    assert sched["at"] == "2026-11-20T17:00:00-05:00" == sched["suggested_at"]  # November: standard time
    ready = found["nw:S02-two"]["initial_posts"]["youtube"]
    assert ready["at"] is None and ready["suggested_at"] == "2026-11-21T11:00:00-05:00"
    pub = found["nw:S04-four"]["initial_posts"]["youtube"]
    assert pub["status"] == "posted" and pub["at"] == pub["posted_at"] == "2026-11-12T11:00:00-05:00"


def test_nextword_time_uses_daylight_time_in_summer(engines):
    cfg, _, nw = engines
    p = nw / "videos/shorts/S01-one/status.json"
    data = json.loads(p.read_text(encoding="utf-8"))
    data["upload"]["date"] = "2027-07-10"
    p.write_text(json.dumps(data), encoding="utf-8")
    found = by_id(nextword.scan("next-word", cfg["channels"]["next-word"])[0])
    assert found["nw:S01-one"]["initial_posts"]["youtube"]["at"] == "2027-07-10T17:00:00-04:00"


def test_nextword_missing_time_falls_back_to_first_slot(engines):
    cfg, _, _ = engines
    found = by_id(nextword.scan("next-word", cfg["channels"]["next-word"])[0])
    # 001-long-one has time_et null: the long slot is 14:00
    assert found["nw:001-long-one"]["initial_posts"]["youtube"]["suggested_at"] == "2026-11-24T14:00:00-05:00"


def test_nextword_video_cover_title_production(engines):
    cfg, _, _ = engines
    found = by_id(nextword.scan("next-word", cfg["channels"]["next-word"])[0])
    s1 = found["nw:S01-one"]
    assert s1["source"]["video"] == "renders/S01-one.mp4"
    assert s1["source"]["cover"] == "cover.jpg" and s1["source"]["copy_file"] == "upload.md"
    assert s1["title"] == "First Short Title #shorts"  # the 3-space note is cut
    assert s1["production"] == {"stage": "scheduled", "next": "the user checks", "blocked_by": None}
    assert found["nw:S02-two"]["source"]["cover"] == "renders/cover.png"  # found in renders/
    s3 = found["nw:S03-three"]
    assert s3["source"]["video"] is None and s3["source"]["cover"] is None
    assert s3["title"] == "S03-three"  # no upload.md: the id
    assert s3["initial_posts"]["youtube"]["status"] == "making"


def test_nextword_status_json_kind_wins_over_folder(engines):
    cfg, _, nw = engines
    shutil.move(str(nw / "videos/long/001-long-one"), str(nw / "videos/shorts/001-long-one"))
    found = by_id(nextword.scan("next-word", cfg["channels"]["next-word"])[0])
    assert found["nw:001-long-one"]["kind"] == "long"


def test_nextword_cover_named_after_folder(tmp_path):
    # S01-S05 keep their cover as renders/<folder>-cover.png (followup 6)
    folder = tmp_path / "S01-skinwalker-sister"
    (folder / "renders").mkdir(parents=True)
    (folder / "renders" / "S01-skinwalker-sister-cover.png").write_bytes(b"")
    assert nextword._find_cover(str(folder).replace("\\", "/")) == "renders/S01-skinwalker-sister-cover.png"
    (folder / "cover.jpg").write_bytes(b"")  # the listed names still win
    assert nextword._find_cover(str(folder).replace("\\", "/")) == "cover.jpg"


def test_studio_extra_shelves_add_a_flat_videos_folder(engines, tmp_path):
    cfg, _, _ = engines
    lab = tmp_path / "lab" / "videos"
    (lab / "2026-11-30_R04_over_giving").mkdir(parents=True)
    (lab / "2026-11-30_R04_over_giving" / "R04_over_giving.mp4").write_bytes(b"x" * 10)
    (lab / "2026-11-30_R04_over_giving" / "over_giving_voice-only.mp4").write_bytes(b"x")
    (lab / "2026-11-30_R04_over_giving" / "caption.txt").write_text("The Over-Giving Empath\n\nbody", encoding="utf-8")
    ch = dict(cfg["channels"]["felt-sense"], extra_shelves=[{"dir": str(lab), "shelf": "new"}])
    found = by_id(studio.scan("felt-sense", ch)[0])
    it = found["fs:2026-11-30_R04_over_giving"]
    assert it["title"] == "The Over-Giving Empath"
    assert it["shelf"] == "new" and it["made"] == "2026-11-30"
    assert it["source"]["video"] == "R04_over_giving.mp4"
    assert "fs:2026-11-14_alpha-one" in found  # the studio shelves are still read
