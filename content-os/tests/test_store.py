import json
import os

import pytest

from app.store import ConfigError, LedgerError, Store, load_config
from tests.conftest import REAL_CONFIG


def put(s):
    def fn(led):
        led["items"]["x"] = {"id": "x", "title": "T", "posts": {"instagram": {"status": "ready"}}}
    s.update(fn, by="sync")


def test_missing_ledger_starts_empty(store):
    assert store.read()["items"] == {}
    assert not store.path.exists()


def test_save_roundtrip_and_no_tmp(store):
    put(store)
    assert json.loads(store.path.read_text(encoding="utf-8"))["items"]["x"]["title"] == "T"
    assert not store.path.with_name("ledger.json.tmp").exists()


def test_atomic_save_failure_keeps_old_file(store, monkeypatch):
    put(store)
    before = store.path.read_text(encoding="utf-8")

    def boom(*a, **k):
        raise OSError("disk full")
    monkeypatch.setattr(os, "replace", boom)
    with pytest.raises(OSError):
        store.update(lambda led: led["items"]["x"].update(title="changed"))
    assert store.path.read_text(encoding="utf-8") == before


def test_backup_made_before_change(store):
    put(store)
    assert not store.backup_dir.exists()
    old = store.path.read_text(encoding="utf-8")
    store.update(lambda led: led["items"]["x"].update(title="U"))
    backups = list(store.backup_dir.glob("ledger-*.json"))
    assert len(backups) == 1 and backups[0].read_text(encoding="utf-8") == old


def test_backup_count_capped(tmp_path):
    s = Store(tmp_path / "d", keep_backups=5)
    put(s)
    for i in range(12):
        s.update(lambda led, i=i: led["items"]["x"].update(title=f"T{i}"))
    assert len(list(s.backup_dir.glob("ledger-*.json"))) == 5


def test_log_lines(store):
    put(store)
    store.update(lambda led: led["items"]["x"]["posts"]["instagram"].update(status="planned", at="A"), by="owner")
    rows = [json.loads(line) for line in store.log_path.read_text(encoding="utf-8").splitlines()]
    assert rows[0]["field"] == "item" and rows[0]["by"] == "sync"
    fields = {(r["platform"], r["field"]): r for r in rows[1:]}
    assert fields[("instagram", "status")]["old"] == "ready" and fields[("instagram", "status")]["new"] == "planned"
    assert fields[("instagram", "at")]["by"] == "owner"
    assert set(rows[1]) == {"ts", "item", "platform", "field", "old", "new", "by"}


def test_no_change_no_write(store):
    put(store)
    store.update(lambda led: None)
    assert not store.backup_dir.exists()


def test_failed_update_writes_nothing(store):
    put(store)
    before = store.path.read_text(encoding="utf-8")

    def fn(led):
        led["items"]["x"]["title"] = "half"
        raise ValueError("stop")
    with pytest.raises(ValueError):
        store.update(fn)
    assert store.path.read_text(encoding="utf-8") == before


def test_unreadable_ledger_not_overwritten(store):
    put(store)
    store.update(lambda led: led["items"]["x"].update(title="U"))
    store.path.write_text("{ broken", encoding="utf-8")
    with pytest.raises(LedgerError) as e:
        store.update(lambda led: led["items"].clear())
    assert "ledger-" in str(e.value)  # names the newest backup
    assert store.path.read_text(encoding="utf-8") == "{ broken"
    with pytest.raises(LedgerError):
        store.read()


def test_config_loads_and_validates():
    cfg = load_config(REAL_CONFIG)
    assert cfg["port"] == 8765 and "felt-sense" in cfg["channels"]


def test_config_errors_are_plain(tmp_path):
    cfg = json.loads(REAL_CONFIG.read_text(encoding="utf-8"))
    del cfg["challenge"]
    p = tmp_path / "c.json"
    p.write_text(json.dumps(cfg), encoding="utf-8")
    with pytest.raises(ConfigError, match="challenge"):
        load_config(p)
    cfg = json.loads(REAL_CONFIG.read_text(encoding="utf-8"))
    cfg["channels"]["next-word"]["platforms"]["youtube"]["tz"] = "Mars/Base"
    p.write_text(json.dumps(cfg), encoding="utf-8")
    with pytest.raises(ConfigError, match="Mars/Base"):
        load_config(p)
    with pytest.raises(ConfigError):
        load_config(tmp_path / "nope.json")


def test_switched_off_channels_and_platforms_are_set_aside():
    import copy as _copy
    from app.store import load_config, validate_config
    from tests.conftest import REAL_CONFIG
    raw = json.loads(open(REAL_CONFIG, encoding="utf-8").read())
    raw = _copy.deepcopy(raw)
    raw["channels"]["later"] = {"active": False, "name": "Later", "adapter": None, "root": None, "platforms": {}}
    raw["channels"]["felt-sense"]["platforms"]["instagram_trial"]["active"] = False
    raw["challenge"]["targets"].append({"channel": "later", "platform": "youtube", "kind": "short",
                                        "per_day": 1, "from": "2026-12-01"})
    cfg = validate_config(raw)
    assert "later" not in cfg["channels"] and "later" in cfg["inactive_channels"]  # no root needed while off
    assert "instagram_trial" in cfg["channels"]["felt-sense"]["inactive_platforms"]
    assert all(t["channel"] != "later" and t["platform"] != "instagram_trial" for t in cfg["challenge"]["targets"])
    assert any(t["channel"] == "later" for t in cfg["challenge"]["inactive_targets"])
    again = validate_config(cfg)  # validating twice keeps what was set aside
    assert "later" in again["inactive_channels"] and "instagram_trial" in again["channels"]["felt-sense"]["inactive_platforms"]
