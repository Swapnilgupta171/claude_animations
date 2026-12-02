# Content OS: build plan and agent instructions (plan.md)

Start here. This file tells each coding agent what to build, in what order, and how to know it is done. The owner starts each agent by hand and pastes that job's brief.

## 1. The documents
| File | What it holds |
|---|---|
| `plan.md` | this file: jobs, order, rules, briefs |
| `prd.md` | what the product is, the locked decisions, the feature list |
| `logic.md` | how every operation behaves (status, time, sync, text parsing, write-back, warnings, the challenge) |
| `production.md` | stack, folder layout, `config.json`, the ledger, the API, safety, tests, done checks |
| `userexperience.md` | every screen and flow |
| `direction.md` | the look: tokens, type, components, motion |
| `followup.md` | open questions for the owner |
| `memory.md` | the project's running log; every agent adds a line when it finishes |

## 2. Rules for every agent
1. Read `prd.md`, then the files your job lists, before writing code.
2. Work only inside `D:\cluade-animations\content-os`. Create only the files your job owns. Do not edit another job's files; if one of them blocks you, say so in your report.
3. **Never write, move, rename or delete anything in `D:\cluade-animations\studio`, `D:\ytvideos` or `D:\cluade-animations\ytvideos`.** The single exception is Job B's write-back to a Next Word `status.json`, and only through `app/writeback.py`. Tests use `tests/fixtures`, never the real folders.
4. Do not change the six documents. If something is unclear, missing or looks wrong, add a numbered question to `followup.md` under "Still open", choose the simplest behaviour that fits the documents, and name that choice in your report.
5. No new dependencies beyond Flask, tzdata and pytest. No Node, no npm, no CDN links, no web fonts.
6. Names of files, fields, routes and JSON keys are exactly as in `production.md`.
7. Bind the server to `127.0.0.1` only.
8. When done: run your tests, add one dated line to `memory.md` (what you built, what is not done), and finish with the report in section 6.

## 3. Order
```
Job 0  junction            (the owner, 1 minute)
Job A  backend core        ──┐
                             ├─► Job B  engines, sync, text, write-back, export, seed
                             └─► Job C  the web app            (B and C can run side by side)
Job D  review and first fill   (after A, B and C)
```
B and C never touch the same files, so they can run at the same time once A is finished.

Suggested models: A and B on Sonnet. C on Sonnet, or Opus if the first result looks plain: this job decides how good the app looks. D on the strongest model available.

## 4. Shared contracts (so B and C can work in parallel)
Job A creates these modules as stubs with the exact signatures; Job B fills them in.

```python
# app/adapters/studio.py and app/adapters/nextword.py
def scan(channel_id: str, channel_cfg: dict) -> tuple[list[dict], list[str]]:
    """Return (found, problems). Each found dict has the item keys of production.md section 6
    except posts, plus 'initial_posts': {platform: {status, at, suggested_at, posted_at}}."""

# app/sync.py
def run(config: dict, ledger: dict) -> dict:
    """Merge adapter results into ledger in place. Return {added, changed, missing, skipped}."""

# app/copytext.py
def get_fields(item: dict, platform: str) -> dict:
    """Return {fields: [{key, label, text}], reference: str|None, problem: str|None}."""

# app/writeback.py
def apply(item: dict, platform: str, config: dict) -> str | None:
    """Update the Next Word status.json for this post. Return a warning sentence, or None."""

# app/export.py
def write_calendar(config: dict, ledger: dict, challenge: dict, warnings: list) -> None:
    """Rewrite CALENDAR.md."""

# app/probe.py
def duration(path: str) -> float | None:
    """Video length in seconds from ffprobe, cached; None on failure."""
```
The stubs return empty results (`([], [])`, `{...empty lists...}`, `{"fields": [], "reference": None, "problem": "not built yet"}`, `None`) so the server runs before Job B lands.

Job C builds against the API table in `production.md` section 7. Until Job B lands, the state has no items; Job C therefore also writes `web/dev/sample-state.json` (a realistic state with about 12 items across both channels, all statuses, and a challenge block) and loads it when the page is opened with `?sample=1`. The sample file is for development only.

---

## 5. The jobs

### Job 0: the junction (owner)
In `cmd` (not PowerShell):
```
rmdir "D:\cluade-animations\ytvideos"
mklink /J "D:\cluade-animations\ytvideos" "D:\ytvideos"
```
Check: `D:\cluade-animations\ytvideos\videos\shorts` lists the Shorts folders. Never delete through this link: it would delete the real files.

---

### Job A: backend core
**Read:** `prd.md`, `logic.md` (sections 1, 2, 3, 7, 8), `production.md` (all).

**Owns**
- `requirements.txt`, `start.bat`, `config.json`
- `app/__init__.py`, `app/server.py`, `app/store.py`, `app/model.py`, `app/timeutil.py`, `app/rules.py`, `app/challenge.py`
- stubs (section 4): `app/sync.py`, `app/copytext.py`, `app/writeback.py`, `app/export.py`, `app/probe.py`, `app/adapters/__init__.py`, `app/adapters/studio.py`, `app/adapters/nextword.py`
- `tests/test_timeutil.py`, `test_model.py`, `test_store.py`, `test_rules.py`, `test_challenge.py`, `test_server.py`, and `tests/conftest.py`

**Build**
1. `config.json` exactly as in `production.md` section 5; a loader that checks it and fails with a plain sentence when a key is missing or a zone name is wrong.
2. `store.py`: the ledger with the lock, atomic save, backups, change log (section 6.1).
3. `timeutil.py`: zone conversion, slot generation with `weekdays`, free and taken slots, next free slots, the display format.
4. `model.py`: status changes and the tick-box table (`logic.md` 2.1 and 2.2).
5. `rules.py`: all 13 warnings (`logic.md` 7).
6. `challenge.py`: the challenge block (`logic.md` 8, shape in `production.md` 7.1).
7. `server.py`: every route in `production.md` section 7, static files from `web/`, path safety (7.3), folder opening (7.2). After each write: call `writeback.apply` when the channel has `write_back`, then `export.write_calendar`. Run a sync at start.
8. `start.bat` as in section 4 of `production.md`.

**Done when**
- `python -m pytest tests -q` passes, covering the `timeutil`, `model`, `store`, `rules`, `challenge` and server rows of the test table.
- `python -m app.server` starts, and `GET /api/state` returns a valid state with an empty item list and a full 100-day challenge block.
- The server refuses a media or open request for a path outside the configured roots.

---

### Job B: engines, sync, text, write-back, export, first fill
**Needs:** Job A finished, and Job 0 done.
**Read:** `prd.md` (sections 2, 4, 7), `logic.md` (sections 4, 5, 6, 9, 10), `production.md` (sections 2, 5, 6, 9, 10).
Look at these real folders to learn the shapes (read only): `D:\cluade-animations\studio\videos\new\2026-11-14_what-they-have`, `D:\cluade-animations\ytvideos\videos\shorts\S08-streak`, `D:\cluade-animations\ytvideos\videos\long\001-v2-assistant-family`.

**Owns** (replacing Job A's stubs)
- `app/adapters/studio.py`, `app/adapters/nextword.py`, `app/sync.py`, `app/copytext.py`, `app/writeback.py`, `app/export.py`, `app/probe.py`, `app/seed.py`, `data/seed.json`
- `tests/fixtures/**`, `tests/test_sync.py`, `test_adapters.py`, `test_copytext.py`, `test_writeback.py`, `test_export.py`, `test_seed.py`

**Build**
1. Both adapters (`logic.md` 4.2, 4.3) with the signature in section 4.
2. `sync.run` with merge rules 1–6.
3. `probe.duration` with the cache.
4. `copytext.get_fields` for Felt Sense on Instagram, Felt Sense on YouTube, and Next Word.
5. `writeback.apply` (`logic.md` 6): keep key order and the one-space indent; save and restore `stage_before`.
6. `export.write_calendar` (`logic.md` 9).
7. `seed.py` and `data/seed.json` from the table in `prd.md` section 7 (`logic.md` 10).
8. Fixtures: small fake engine trees (a few zero-byte or tiny mp4 files, real-shaped `caption.txt`, `status.json`, `upload.md`). Copy the *text shapes* from the real folders; do not copy videos.

**Done when**
- All tests pass, covering the `sync`, adapters, `copytext`, `writeback` rows of the test table.
- On the real folders: a sync reports 19 Felt Sense items (11 new, 8 old) and 23 Next Word items (18 Shorts, 5 long).
- `python -m app.seed` then `GET /api/challenge`: Day 1 is done; Day 2 shows Instagram 2 of 2 posted.
- `GET /api/items/fs:2026-11-14_what-they-have/copy?platform=instagram` returns the caption with no Sources lines.
- **Write-back is tested on fixtures only.** Do not tick anything on a real Next Word video; the owner will do that.
- After your whole session, no real engine file has a new modified time.

---

### Job C: the web app
**Needs:** Job A finished.
**Read:** `prd.md`, `userexperience.md` (all), `direction.md` (all), `production.md` (sections 7 and 8), `logic.md` (sections 2 and 3).
If your tool has the `ui-ux-pro-max` skill, run it first as `direction.md` section 2 says.

**Owns:** everything under `web/` (and `web/dev/sample-state.json`).

**Build, in this order** (each step should leave a working page)
1. `tokens.css`, `app.css`, the frame: rail, top bar, routing by hash, toasts, the sample-state switch.
2. `time.js` and `api.js`.
3. The upload card (drawer) with copy buttons, "Show in folder", tick boxes, the time picker, checklist, link, notes, numbers.
4. Home: hero band, today's plan with tick boxes, "Did this go live?", the 100-day grid with tile selection, weekly markers, needs-you, ready-no-slot.
5. The picker, both modes.
6. Calendar: week view with drag and drop, the ready tray, then month view.
7. Library and Posted.
8. Light theme, reduced-motion, keyboard (`userexperience.md` section 10), empty/loading/error states (section 9).

**Done when**
- With `?sample=1` and with the live server, all four views render with no console errors in Chrome or Edge.
- Every action in `userexperience.md` section 1 works end to end against the live server.
- Tile states, pips and tick boxes match `direction.md` section 7 in both themes.
- Nothing is loaded from the internet (check the Network tab).
- No text from files can inject HTML (titles and captions are escaped).
- At 1100 px and at 1920 px wide the layout holds with no overlap and no horizontal scroll.

---

### Job D: review and first fill
**Needs:** A, B and C finished.
**Read:** everything.

**Do**
1. Run the whole test suite. Read the code for the rules in section 2 (especially: no writes to the engines outside `writeback.py`; `127.0.0.1` only; path safety).
2. Start the app and walk through every done check in `production.md` section 10, and every flow in `userexperience.md` section 1. Compare each screen with `userexperience.md` and `direction.md`.
3. Fix what fails. Keep fixes small and inside the right module.
4. Run the first fill once on the real ledger.
5. Leave checks 7 (ticking a real Next Word video) for the owner; say so.
6. Write the result in `memory.md`: what passes, what was fixed, what is left.

---

## 6. Report format (every job ends with this)
```
JOB <letter>: <done | partly done>
Built: <files>
Tests: <command> → <N passed, M failed>
Checked by hand: <which done checks, and the result of each>
Not done / not checked: <list, or "nothing">
Choices I made where the documents were silent: <list, or "none">
Questions added to followup.md: <numbers, or "none">
```
State failures plainly. "Tests not run" is an acceptable line; "should work" is not.
