import json

import pytest

from app import challenge, seed, sync
from tests.conftest import NOW
from tests.helpers_b import engines, probe_cache  # noqa: F401


@pytest.fixture
def seed_file(tmp_path):
    entries = [
        {"item": "fs:2026-11-14_alpha-one", "platform": "instagram", "status": "posted",
         "at": "2026-11-14T09:00:00+05:30", "posted_at": "2026-11-14T09:10:00+05:30", "confirmed": True},
        {"item": "fs:2026-11-14_beta-two", "platform": "instagram", "status": "scheduled",
         "at": "2026-11-15T18:00:00+05:30", "confirmed": True},
        {"item": "nw:S01-one", "platform": "youtube", "status": "scheduled", "confirmed": False},
        {"item": "fs:2026-11-14_nothing-like-this", "platform": "instagram", "status": "posted",
         "at": "2026-11-14T09:00:00+05:30"},
    ]
    p = tmp_path / "seed.json"
    p.write_text(json.dumps({"version": 1, "entries": entries}), encoding="utf-8")
    return p


def test_real_seed_file_is_well_formed():
    entries = seed.load_seed()
    assert len(entries) == 10
    ig = [e for e in entries if e["platform"] == "instagram"]
    assert len(ig) == 5 and all(e["confirmed"] for e in ig)
    nw = [e for e in entries if e["item"].startswith("nw:S0")]
    assert len(nw) == 5 and not any(e["confirmed"] for e in nw)
    assert [e["status"] for e in ig].count("posted") == 4


def test_run_syncs_then_seeds(engines, store, seed_file):
    cfg, _, _ = engines
    result = seed.run(cfg, store, seed_path=seed_file, now=NOW)
    led = store.read()
    assert led["seeded"] is True and led["last_sync"] and len(led["items"]) == 11
    a = led["items"]["fs:2026-11-14_alpha-one"]["posts"]["instagram"]
    assert (a["status"], a["at"], a["posted_at"], a["confirmed"]) == (
        "posted", "2026-11-14T09:00:00+05:30", "2026-11-14T09:10:00+05:30", True)
    b = led["items"]["fs:2026-11-14_beta-two"]["posts"]["instagram"]
    assert b["status"] == "scheduled" and b["at"] == "2026-11-15T18:00:00+05:30" and b["posted_at"] is None
    s1 = led["items"]["nw:S01-one"]["posts"]["youtube"]
    assert s1["status"] == "scheduled" and s1["at"] == "2026-11-20T17:00:00-05:00" and s1["confirmed"] is False
    assert len(result["applied"]) == 3 and len(result["not_found"]) == 1
    assert "nothing-like-this" in result["not_found"][0]


def test_refuses_to_run_twice_without_force(engines, store, seed_file):
    cfg, _, _ = engines
    seed.run(cfg, store, seed_path=seed_file, now=NOW)
    with pytest.raises(seed.SeedError, match="--force"):
        seed.run(cfg, store, seed_path=seed_file, now=NOW)
    seed.run(cfg, store, force=True, seed_path=seed_file, now=NOW)


def test_seed_does_not_write_back(engines, store, seed_file):
    cfg, _, nw = engines
    p = nw / "videos/shorts/S01-one/status.json"
    before = (p.read_bytes(), p.stat().st_mtime_ns)
    seed.run(cfg, store, seed_path=seed_file, now=NOW)
    assert (p.read_bytes(), p.stat().st_mtime_ns) == before


def test_seed_is_logged_as_seed(engines, store, seed_file):
    cfg, _, _ = engines
    seed.run(cfg, store, seed_path=seed_file, now=NOW)
    rows = [json.loads(l) for l in store.log_path.read_text(encoding="utf-8").splitlines()]
    assert {"sync", "seed"} <= {r["by"] for r in rows}
    assert any(r["by"] == "seed" and r["field"] == "status" and r["new"] == "posted" for r in rows)


def test_seeded_posts_survive_a_later_sync(engines, store, seed_file):
    cfg, _, _ = engines
    seed.run(cfg, store, seed_path=seed_file, now=NOW)
    store.update(lambda led: sync.run(cfg, led), by="sync")
    a = store.read()["items"]["fs:2026-11-14_alpha-one"]["posts"]["instagram"]
    assert a["status"] == "posted"


def test_challenge_counts_seeded_posts(engines, store, seed_file):
    cfg, _, _ = engines
    seed.run(cfg, store, seed_path=seed_file, now=NOW)
    block = challenge.build(cfg, store.read(), NOW)
    day2 = block["days"][1]
    ig = next(t for t in day2["targets"] if t["platform"] == "instagram")
    assert ig["posted"] == 1
