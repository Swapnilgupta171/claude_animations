# Daily refresh: "Felt Sense Reels" Google Sheet

Spreadsheet ID: `1D17o-IW2ndyAFuh8syuxHjJ7ogkj15hHrEtXryTksDc`
Folder: `D:\cluade-animations\ig-sheet` (run everything from here)

Since 30 Nov 2026 the Python script never calls Instagram itself: Content OS is the only Instagram reader.
`daily.py fetch` asks Content OS for a fresh run (through its server if it is open, otherwise with
`python -m app.igfetch`), takes Content OS's newest raw snapshot (`content-os/data/instagram/snapshots/felt-sense/`),
and writes `out/plan.json`. Claude then makes the listed Google Sheets calls with the Google Sheets connector, one by one.
If the summary line ends in `STALE`, the newest snapshot is over 30 hours old (Content OS could not fetch):
still do the plan, and say so in the report. The old script is kept as `daily.before-content-os-2026-11-30.py`.
The sheet only ever gets rows ADDED (Snapshots rows, and rows for brand-new reels). Existing rows are never written:
every number on Reels is a header formula that reads the newest Snapshots row for that reel, so sorting is safe.

## Steps

1. `python daily.py fetch`
   - Prints one summary line, then `PLAN <path>`. A line starting `FAILED:` means stop and report it.
   - If it says `nothing due`, the run is done: report that in one line.
2. Read `out/plan.json`. Do its `steps` in order:
   - `get_values` steps (`check_reels`, `check_snaps`): call get_values on `range`. The answer must be exactly one row
     holding one Media ID (the row after it empty). If it isn't (no rows, two rows, or empty), STOP: write nothing,
     and report what came back. Someone has added or deleted rows by hand; Claude in a normal session fixes it.
   - `update_values` steps: call update_values with `range` and `values` copied exactly. Keep `null` as null
     (null cells are skipped, which protects the formulas). Do not turn null into "".
   - `update_spreadsheet` step (`snaps_grow`, only when Snapshots is nearly full): call update_spreadsheet with `requests`.
   - After each write succeeds, run `python daily.py done <step id>`. Never mark a step done that failed.
3. If a write fails, stop, do not retry more than once, and report which step and the error.
4. Report in 2-3 lines: reels fetched, new reels added (by title), any reels that could not be fetched.
   New reels need Length, Hook method, Script method and Engine filled in by hand (yellow columns): name them.

## Rules

- Never print, log or paste the Instagram token. It lives in Content OS; the script reads it itself.
- Never post, edit or delete anything on Instagram. Never scrape Instagram or open it in a browser.
- Do not change the sheet's formulas, formatting or hand-filled columns.
- `python daily.py status` shows the state and recent runs, if needed.
- Logs: `logs/daily.log`. Every fetch is also saved in `snapshots/` (the local history Content OS can read later).
