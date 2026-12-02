"""One Instagram numbers run from the command line: `python -m app.igfetch` (run from the content-os folder).

Used by the Google Sheet refresh (D:/cluade-animations/ig-sheet/daily.py) when the Content OS server is not
running, so Content OS stays the only thing that calls Instagram. It obeys the same run limits as the app's
"Refresh numbers" button (a manual run needs 10 minutes since the last one). When the server is running, call
POST /api/stats/refresh instead: two writers at once is what the store's lock is for, but there is no need.
Prints one line; exit code 0 when a run happened or was simply not allowed yet, 1 on an error.
"""
from __future__ import annotations

import sys
from datetime import datetime, timezone

from . import igstats
from .store import ConfigError, LedgerError, Store, load_config


def main() -> int:
    try:
        config = load_config()
        store = Store()
        store.read()
    except (ConfigError, LedgerError) as e:
        print(f"FAILED: {e}")
        return 1
    runner = igstats.InstagramStats(config, store, lambda: datetime.now(timezone.utc))
    if not runner.channels():
        print("FAILED: no channel has instagram_api switched on in config.json.")
        return 1
    r = runner.run(manual=True)
    print(r.get("message") or "")
    return 1 if (r.get("errors") and not r.get("ran")) else 0


if __name__ == "__main__":
    sys.exit(main())
