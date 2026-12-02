"""First fill: python -m app.seed [--force]  (logic.md section 10). Never triggers write-back."""
from __future__ import annotations

import json
import sys
from datetime import datetime
from pathlib import Path

from . import challenge, export, rules, sync, timeutil
from .store import ConfigError, LedgerError, Store, load_config

SEED_PATH = Path(__file__).resolve().parent.parent / "data" / "seed.json"


class SeedError(Exception):
    pass


def load_seed(path: str | Path | None = None) -> list[dict]:
    try:
        data = json.loads(Path(path or SEED_PATH).read_text(encoding="utf-8"))
        entries = data["entries"]
    except (OSError, ValueError, KeyError, TypeError) as e:
        raise SeedError(f"The seed file could not be read ({e}).") from None
    return entries


def apply(ledger: dict, entries: list[dict]) -> dict:
    """Apply seed entries to the ledger in place. Returns {applied, not_found}."""
    applied, not_found = [], []
    for e in entries:
        item = ledger["items"].get(e["item"])
        post = (item or {}).get("posts", {}).get(e["platform"])
        if post is None:
            not_found.append(f"{e['item']} ({e['platform']})")
            continue
        at = e.get("at") or post.get("at") or post.get("suggested_at")
        status = e["status"]
        if status in ("planned", "scheduled", "posted") and not at:
            not_found.append(f"{e['item']} ({e['platform']}): no time to use")
            continue
        post["status"] = status
        post["at"] = at
        post["posted_at"] = (e.get("posted_at") or at) if status == "posted" else None
        post["confirmed"] = bool(e.get("confirmed", True))
        applied.append(e["item"])
    return {"applied": applied, "not_found": not_found}


def run(config: dict, store: Store, force: bool = False, seed_path=None, now: datetime | None = None) -> dict:
    """Sync, then apply the seed once. Raises SeedError if it already ran and force is off."""
    if store.read().get("seeded") and not force:
        raise SeedError("The first fill already ran. Use --force to run it again.")
    entries = load_seed(seed_path)
    now = now or datetime.now().astimezone()
    dtz = config["display_tz"]

    def do_sync(ledger):
        report = sync.run(config, ledger)
        ledger["last_sync"] = timeutil.to_iso(timeutil.convert(now, dtz))
        return report

    sync_report = store.update(do_sync, by="sync")

    def do_seed(ledger):
        result = apply(ledger, entries)
        ledger["seeded"] = True
        return result

    result = store.update(do_seed, by="seed")
    result["sync"] = sync_report
    try:
        ledger = store.read()
        export.write_calendar(config, ledger, challenge.build(config, ledger, now), rules.compute(config, ledger, now))
    except Exception as e:  # noqa: BLE001
        print(f"CALENDAR.md could not be written: {e}", file=sys.stderr)
    return result


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    try:
        config = load_config()
        result = run(config, Store(), force="--force" in argv)
    except (ConfigError, LedgerError, SeedError) as e:
        print(f"Seed not applied: {e}")
        return 1
    print(f"Seed applied to {len(result['applied'])} posts.")
    for line in result["not_found"]:
        print(f"Not found: {line}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
