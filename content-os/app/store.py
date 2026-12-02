"""Config loader and the ledger store: lock, atomic save, backups, change log."""
from __future__ import annotations

import copy
import json
import os
import re
import shutil
import threading
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

from . import timeutil

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CONFIG = ROOT / "config.json"
DEFAULT_DATA = ROOT / "data"


BY_VALUES = ("owner", "sync", "seed", "write_back", "youtube", "instagram")  # who may be named in the change log


class ConfigError(Exception):
    pass


class LedgerError(Exception):
    pass


# ---------- config ----------

def _need(cond: bool, message: str) -> None:
    if not cond:
        raise ConfigError(message)


def _check_zone(name, where: str) -> None:
    try:
        ZoneInfo(name)
    except Exception:
        raise ConfigError(f"config.json: {where} has an unknown time zone name: {name!r}. "
                          f"Use a name like Asia/Kolkata or America/New_York.") from None


def _check_hhmm(text, where: str) -> None:
    ok = isinstance(text, str) and re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", text)
    _need(bool(ok), f"config.json: {where} must be a time like 09:00, not {text!r}.")


def _check_date(text, where: str) -> None:
    try:
        date.fromisoformat(text)
    except Exception:
        raise ConfigError(f"config.json: {where} must be a date like 2026-11-13, not {text!r}.") from None


def _check_youtube_upload(block, pid: str, where: str) -> None:
    """The optional youtube_upload block: missing means the feature is off for that channel."""
    _need(pid == "youtube", f"config.json: {where}: 'youtube_upload' belongs on the platform named 'youtube'.")
    _need(isinstance(block, dict), f"config.json: {where}: 'youtube_upload' must be an object like "
                                   f'{{"enabled": true, "category_id": "22"}}.')
    for key in ("enabled", "made_for_kids", "synthetic_media", "set_thumbnail"):
        _need(key not in block or isinstance(block[key], bool), f"config.json: {where}: 'youtube_upload.{key}' must be true or false.")
    cat = block.get("category_id", "22")
    _need(isinstance(cat, str) and cat.isdigit(), f"config.json: {where}: 'youtube_upload.category_id' must be a number in quotes, like \"22\".")
    unknown = set(block) - {"enabled", "category_id", "made_for_kids", "synthetic_media", "set_thumbnail"}
    _need(not unknown, f"config.json: {where}: 'youtube_upload' has an unknown key: {', '.join(sorted(unknown))}.")


def _split_inactive(cfg: dict) -> None:
    """Channels and platforms with "active": false are kept in config.json but switched off.

    They move to cfg["inactive_channels"] / channel["inactive_platforms"], so the rest of the app only ever sees
    what is switched on (their ledger items stay in the ledger, hidden). Challenge targets that name something
    switched off are set aside in cfg["challenge"]["inactive_targets"] until it is switched on again."""
    _need(isinstance(cfg.get("channels"), dict), "config.json: 'channels' must be an object.")
    inactive = dict(cfg.get("inactive_channels") or {})  # validating twice keeps what was split off
    for cid, ch in list(cfg["channels"].items()):
        _need(isinstance(ch, dict) and isinstance(ch.get("name"), str), f"config.json: channel '{cid}' needs a 'name'.")
        _need("active" not in ch or isinstance(ch["active"], bool), f"config.json: channel '{cid}': 'active' must be true or false.")
        if ch.get("active") is False:
            inactive[cid] = cfg["channels"].pop(cid)
            continue
        off = dict(ch.get("inactive_platforms") or {})
        for pid, pf in list((ch.get("platforms") or {}).items()):
            _need("active" not in pf or isinstance(pf["active"], bool), f"config.json: channel '{cid}', platform '{pid}': 'active' must be true or false.")
            if pf.get("active") is False:
                off[pid] = ch["platforms"].pop(pid)
        ch["inactive_platforms"] = off
    cfg["inactive_channels"] = inactive
    chal = cfg.get("challenge")
    if isinstance(chal, dict) and isinstance(chal.get("targets"), list):
        on, parked = [], list(chal.get("inactive_targets") or [])
        for t in chal["targets"]:
            ch = cfg["channels"].get(t.get("channel")) if isinstance(t, dict) else None
            switched_off = isinstance(t, dict) and (t.get("channel") in inactive or (
                ch is not None and t.get("platform") in ch["inactive_platforms"]))
            (parked if switched_off else on).append(t)
        chal["targets"], chal["inactive_targets"] = on, parked


def validate_config(cfg: dict) -> dict:
    _need(isinstance(cfg, dict), "config.json must hold one JSON object.")
    for key in ("port", "display_tz", "channels", "challenge"):
        _need(key in cfg, f"config.json is missing the key '{key}'.")
    _need(isinstance(cfg["port"], int), "config.json: 'port' must be a number.")
    _check_zone(cfg["display_tz"], "'display_tz'")
    _split_inactive(cfg)
    _need(isinstance(cfg["channels"], dict) and cfg["channels"], "config.json: 'channels' must list at least one channel.")
    for cid, ch in cfg["channels"].items():
        for key in ("name", "adapter", "root", "write_back", "platforms"):
            _need(key in ch, f"config.json: channel '{cid}' is missing the key '{key}'.")
        _need(ch["adapter"] in ("studio", "nextword"), f"config.json: channel '{cid}' has an unknown adapter '{ch['adapter']}'.")
        _need(isinstance(ch["write_back"], bool), f"config.json: channel '{cid}': 'write_back' must be true or false.")
        _need("lab_projects" not in ch or isinstance(ch["lab_projects"], str), f"config.json: channel '{cid}': 'lab_projects' must be a folder path.")
        for extra in ch.get("extra_shelves") or []:
            _need(isinstance(extra, dict) and isinstance(extra.get("dir"), str) and extra.get("shelf", "new") in ("new", "old"),
                  f"config.json: channel '{cid}': each 'extra_shelves' entry needs a 'dir' and a shelf of new or old.")
        _need(isinstance(ch["platforms"], dict) and ch["platforms"], f"config.json: channel '{cid}' needs at least one platform.")
        for pid, pf in ch["platforms"].items():
            where = f"channel '{cid}', platform '{pid}'"
            for key in ("label", "tz", "slots"):
                _need(key in pf, f"config.json: {where} is missing the key '{key}'.")
            _check_zone(pf["tz"], f"{where} 'tz'")
            _need(isinstance(pf["slots"], dict) and pf["slots"], f"config.json: {where} needs at least one slot kind.")
            for kind, spec in pf["slots"].items():
                _need(isinstance(spec.get("times"), list) and spec["times"], f"config.json: {where}, kind '{kind}' needs a list of 'times'.")
                for t in spec["times"]:
                    _check_hhmm(t, f"{where}, kind '{kind}', a time")
                for w in spec.get("weekdays", []):
                    _need(w in timeutil.WEEKDAYS, f"config.json: {where}, kind '{kind}' has a bad weekday '{w}'. Use Mon, Tue, Wed, Thu, Fri, Sat or Sun.")
            if "youtube_upload" in pf:
                _check_youtube_upload(pf["youtube_upload"], pid, where)
            if "quiet" in pf:
                _need(isinstance(pf["quiet"], list) and len(pf["quiet"]) == 2, f"config.json: {where}: 'quiet' must be two times.")
                for t in pf["quiet"]:
                    _check_hhmm(t, f"{where} 'quiet'")
    chal = cfg["challenge"]
    for key in ("name", "start", "days", "milestones", "targets"):
        _need(key in chal, f"config.json: 'challenge' is missing the key '{key}'.")
    _check_date(chal["start"], "'challenge.start'")
    _need(isinstance(chal["days"], int) and chal["days"] > 0, "config.json: 'challenge.days' must be a positive number.")
    for t in chal["targets"]:
        for key in ("channel", "platform", "kind", "from"):
            _need(key in t, f"config.json: a challenge target is missing the key '{key}'.")
        _need(t["channel"] in cfg["channels"] and t["platform"] in cfg["channels"][t["channel"]]["platforms"],
              f"config.json: a challenge target names an unknown channel or platform ({t['channel']}/{t['platform']}).")
        _check_date(t["from"], "a challenge target 'from'")
        _need(("per_day" in t) != ("per_week" in t), "config.json: each challenge target needs exactly one of 'per_day' or 'per_week'.")
        _need("bonus" not in t or isinstance(t["bonus"], bool), "config.json: a challenge target's 'bonus' must be true or false.")
    return cfg


def load_config(path: str | os.PathLike | None = None) -> dict:
    path = Path(path or DEFAULT_CONFIG)
    try:
        cfg = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise ConfigError(f"config.json was not found at {path}.") from None
    except (OSError, ValueError) as e:
        raise ConfigError(f"config.json could not be read: {e}") from None
    return validate_config(cfg)


# ---------- ledger ----------

def empty_ledger() -> dict:
    return {"version": 1, "last_sync": None, "seeded": False, "items": {}}


def _diff(old: dict, new: dict, by: str, ts: str) -> list[dict]:
    """One log row per changed field, across items and posts."""
    rows = []

    def row(item, platform, field, o, n):
        rows.append({"ts": ts, "item": item, "platform": platform, "field": field, "old": o, "new": n, "by": by})

    oi, ni = old.get("items", {}), new.get("items", {})
    for iid in list(oi) + [k for k in ni if k not in oi]:
        a, b = oi.get(iid), ni.get(iid)
        if a is None:
            row(iid, None, "item", None, "added")
            continue
        if b is None:
            row(iid, None, "item", "present", "removed")
            continue
        for key in list(a) + [k for k in b if k not in a]:
            if key == "posts":
                continue
            if a.get(key) != b.get(key):
                row(iid, None, key, a.get(key), b.get(key))
        pa, pb = a.get("posts", {}), b.get("posts", {})
        for plat in list(pa) + [k for k in pb if k not in pa]:
            x, y = pa.get(plat), pb.get(plat)
            if x is None or y is None:
                row(iid, plat, "post", "present" if x else None, "present" if y else None)
                continue
            for key in list(x) + [k for k in y if k not in x]:
                if x.get(key) != y.get(key):
                    row(iid, plat, key, x.get(key), y.get(key))
    return rows


class Store:
    def __init__(self, data_dir: str | os.PathLike | None = None, keep_backups: int = 50, clock=None):
        self.dir = Path(data_dir or DEFAULT_DATA)
        self.path = self.dir / "ledger.json"
        self.log_path = self.dir / "log.jsonl"
        self.backup_dir = self.dir / "backups"
        self.keep = keep_backups
        self.clock = clock or (lambda: datetime.now().astimezone())
        self.lock = threading.RLock()

    # -- loading
    def _newest_backup(self) -> Path | None:
        if not self.backup_dir.is_dir():
            return None
        files = sorted(self.backup_dir.glob("ledger-*.json"))
        return files[-1] if files else None

    def _load(self) -> dict:
        if not self.path.exists():
            return empty_ledger()
        try:
            data = json.loads(self.path.read_text(encoding="utf-8"))
            if not isinstance(data, dict) or not isinstance(data.get("items"), dict):
                raise ValueError("not a ledger")
            return data
        except (OSError, ValueError):
            backup = self._newest_backup()
            hint = (f"The newest backup is {backup}. Copy it over ledger.json to restore."
                    if backup else "There is no backup yet.")
            raise LedgerError(f"The ledger file {self.path} cannot be read, so nothing was changed. {hint}") from None

    def read(self) -> dict:
        with self.lock:
            return self._load()

    # -- saving
    def _backup(self) -> None:
        if not self.path.exists():
            return
        self.backup_dir.mkdir(parents=True, exist_ok=True)
        stamp = self.clock().replace(tzinfo=None)
        while True:
            target = self.backup_dir / f"ledger-{stamp:%Y%m%d-%H%M%S}.json"
            if not target.exists():
                break
            stamp += timedelta(seconds=1)
        shutil.copy2(self.path, target)
        files = sorted(self.backup_dir.glob("ledger-*.json"))
        for old in (files[:-self.keep] if self.keep else files):
            old.unlink()

    def _save(self, ledger: dict) -> None:
        self.dir.mkdir(parents=True, exist_ok=True)
        self._backup()
        tmp = self.path.with_name(self.path.name + ".tmp")
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(ledger, f, ensure_ascii=False, indent=2)
            f.write("\n")
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, self.path)

    def _write_log(self, rows: list[dict]) -> None:
        if not rows:
            return
        with open(self.log_path, "a", encoding="utf-8") as f:
            for r in rows:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")

    def update(self, fn, by: str = "owner"):
        """load -> fn(ledger) -> save, under the lock. Saves only if fn changed something.
        If fn raises, nothing is written. Returns whatever fn returns."""
        if by not in BY_VALUES:
            raise ValueError(f"'by' must be one of {', '.join(BY_VALUES)}.")
        with self.lock:
            ledger = self._load()
            before = copy.deepcopy(ledger)
            result = fn(ledger)
            if ledger != before:
                ts = self.clock().isoformat(timespec="seconds")
                self._save(ledger)
                self._write_log(_diff(before, ledger, by, ts))
            return result
