import copy
import shutil
import subprocess

from app import probe, sync
from tests.helpers_b import engines, probe_cache  # noqa: F401

A = "fs:2026-11-14_alpha-one"


def run(cfg, ledger):
    return sync.run(cfg, ledger)


def test_rule1_new_folders_become_items_unconfirmed(engines, ledger):
    cfg, _, _ = engines
    r = run(cfg, ledger)
    assert len(r["added"]) == 11 and r["changed"] == [] and r["missing"] == []
    assert len([k for k in ledger["items"] if k.startswith("fs:")]) == 4
    for item in ledger["items"].values():
        assert all(p["confirmed"] is False for p in item["posts"].values())
        assert item["production"]["stage_before"] is None
    assert ledger["items"][A]["posts"]["instagram"]["status"] == "ready"
    assert ledger["items"]["fs:2026-11-11_old-one"]["posts"]["youtube"]["status"] == "skipped"
    assert set(ledger["items"]["nw:S01-one"]["posts"]) == {"youtube"}


def test_second_sync_changes_nothing(engines, ledger):
    cfg, _, _ = engines
    run(cfg, ledger)
    before = copy.deepcopy(ledger)
    r = run(cfg, ledger)
    assert r == {"added": [], "changed": [], "missing": [], "skipped": r["skipped"]}
    assert ledger == before


def test_rule2_refreshes_item_fields_and_unconfirmed_posts(engines, ledger):
    cfg, studio_root, nw = engines
    run(cfg, ledger)
    (studio_root / "videos/new/2026-11-14_alpha-one/caption.txt").write_text("A New Title\n\nbody", encoding="utf-8")
    import json
    p = nw / "videos/shorts/S02-two/status.json"
    d = json.loads(p.read_text(encoding="utf-8"))
    d["stage"], d["upload"]["date"] = "scheduled", "2026-12-01"
    p.write_text(json.dumps(d), encoding="utf-8")
    r = run(cfg, ledger)
    assert sorted(r["changed"]) == [A, "nw:S02-two"]
    assert ledger["items"][A]["title"] == "A New Title"
    post = ledger["items"]["nw:S02-two"]["posts"]["youtube"]
    assert post["status"] == "scheduled" and post["at"] == "2026-12-01T11:00:00-05:00"
    assert ledger["items"]["nw:S02-two"]["production"]["stage"] == "scheduled"


def test_rule2_confirmed_post_is_never_changed(engines, ledger):
    cfg, _, nw = engines
    run(cfg, ledger)
    post = ledger["items"]["nw:S02-two"]["posts"]["youtube"]
    post.update(status="planned", at="2026-12-05T11:00:00-05:00", confirmed=True, notes="mine")
    import json
    p = nw / "videos/shorts/S02-two/status.json"
    d = json.loads(p.read_text(encoding="utf-8"))
    d["stage"] = "published"
    p.write_text(json.dumps(d), encoding="utf-8")
    run(cfg, ledger)
    assert post["status"] == "planned" and post["at"] == "2026-12-05T11:00:00-05:00" and post["notes"] == "mine"
    assert ledger["items"]["nw:S02-two"]["production"]["stage"] == "published"  # the item still refreshes


def test_rule2_keeps_stage_before_and_owner_fields(engines, ledger):
    cfg, _, _ = engines
    run(cfg, ledger)
    it = ledger["items"]["nw:S01-one"]
    it["production"]["stage_before"] = "rendered"
    it["notes"] = "owner note"
    it["posts"]["youtube"]["url"] = "https://youtu.be/x"
    run(cfg, ledger)
    assert it["production"]["stage_before"] == "rendered"
    assert it["notes"] == "owner note" and it["posts"]["youtube"]["url"] == "https://youtu.be/x"


def test_rule3_reel_moves_new_to_old_keeps_id_and_posts(engines, ledger):
    cfg, studio_root, _ = engines
    run(cfg, ledger)
    post = ledger["items"][A]["posts"]["instagram"]
    post.update(status="posted", at="2026-11-14T09:00:00+05:30", posted_at="2026-11-14T09:00:00+05:30", confirmed=True)
    shutil.move(str(studio_root / "videos/new/2026-11-14_alpha-one"), str(studio_root / "videos/old/2026-11-14_alpha-one"))
    r = run(cfg, ledger)
    item = ledger["items"][A]
    assert r["added"] == [] and r["missing"] == [] and A in r["changed"]
    assert item["shelf"] == "old" and "/videos/old/" in item["source"]["dir"]
    assert item["posts"]["instagram"]["status"] == "posted" and item["posts"]["instagram"]["confirmed"] is True
    assert item["missing"] is False


def test_rule4_folder_gone_is_missing_and_comes_back(engines, ledger):
    cfg, studio_root, _ = engines
    run(cfg, ledger)
    folder = studio_root / "videos/new/2026-11-14_alpha-one"
    hidden = studio_root / "elsewhere"
    shutil.move(str(folder), str(hidden))
    r = run(cfg, ledger)
    assert r["missing"] == [A] and ledger["items"][A]["missing"] is True
    assert A in ledger["items"]  # never deleted
    shutil.move(str(hidden), str(folder))
    r = run(cfg, ledger)
    assert ledger["items"][A]["missing"] is False and A in r["changed"]


def test_unreachable_root_does_not_mark_everything_missing(engines, ledger):
    cfg, studio_root, _ = engines
    run(cfg, ledger)
    shutil.rmtree(studio_root)
    r = run(cfg, ledger)
    assert r["missing"] == [] and any("cannot be reached" in s for s in r["skipped"])
    assert ledger["items"][A]["missing"] is False


def test_rule5_duration_from_probe_and_none_on_failure(engines, ledger, monkeypatch):
    cfg, _, _ = engines
    run(cfg, ledger)
    assert ledger["items"][A]["duration_s"] is None  # zero-byte file: ffprobe fails, nothing else breaks
    monkeypatch.setattr(probe, "duration", lambda path: 20.3)
    r = run(cfg, ledger)
    assert ledger["items"][A]["duration_s"] == 20.3 and A in r["changed"]


def test_rule6_broken_folder_is_skipped_and_reported(engines, ledger):
    cfg, _, _ = engines
    r = run(cfg, ledger)
    assert "fs:2026-11-12_broken-json" not in ledger["items"]
    assert "nw:S07-bad" not in ledger["items"]
    assert any("broken-json" in s for s in r["skipped"]) and any("S07-bad" in s for s in r["skipped"])
    assert len(r["added"]) == 11


def test_rule6_a_broken_folder_already_in_ledger_is_not_marked_missing(engines, ledger):
    cfg, studio_root, _ = engines
    run(cfg, ledger)
    (studio_root / "videos/new/2026-11-14_beta-two/script.json").write_text("{ broken", encoding="utf-8")
    r = run(cfg, ledger)
    assert r["missing"] == [] and any("beta-two" in s for s in r["skipped"])
    assert ledger["items"]["fs:2026-11-14_beta-two"]["missing"] is False


# ---------- probe ----------

def test_probe_runs_ffprobe_and_caches(tmp_path, monkeypatch):
    video = tmp_path / "v.mp4"
    video.write_bytes(b"abc")
    calls = []

    def fake_run(cmd, **kw):
        calls.append(cmd)
        return subprocess.CompletedProcess(cmd, 0, stdout="20.34\n", stderr="")
    monkeypatch.setattr(probe.shutil, "which", lambda n: "ffprobe")
    monkeypatch.setattr(probe.subprocess, "run", fake_run)
    assert probe.duration(str(video)) == 20.3
    assert probe.duration(str(video)) == 20.3
    assert len(calls) == 1  # second answer came from the cache
    video.write_bytes(b"abcdef")  # size changed: cache no longer valid
    assert probe.duration(str(video)) == 20.3
    assert len(calls) == 2


def test_probe_none_without_ffprobe_or_on_failure(tmp_path, monkeypatch):
    video = tmp_path / "v.mp4"
    video.write_bytes(b"abc")
    monkeypatch.setattr(probe.shutil, "which", lambda n: None)
    assert probe.duration(str(video)) is None
    monkeypatch.setattr(probe.shutil, "which", lambda n: "ffprobe")
    monkeypatch.setattr(probe.subprocess, "run", lambda *a, **k: subprocess.CompletedProcess(a, 1, stdout="", stderr="bad"))
    assert probe.duration(str(video)) is None
    assert probe.duration(str(tmp_path / "nope.mp4")) is None
