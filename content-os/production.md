# Content OS: how it is built (production.md)

Stack, folders, file shapes, the API, safety, tests. Behaviour is in `logic.md`.

## 1. Machine and stack
- Windows 11. Python 3.14 and Flask 3.1 are installed. Node 24 is installed but **not used**.
- `ffprobe` is on PATH (video length).
- Add the `tzdata` package: Windows has no time zone database, and `zoneinfo` fails without it.
- Backend: Python standard library + Flask + tzdata. Nothing else.
- Frontend: one HTML page, plain CSS, plain JavaScript modules (`<script type="module">`). No framework, no bundler, no CDN, no web fonts. It must work with no internet.
- Tests: `pytest`.

## 2. Folders
```
D:\cluade-animations\
  studio\            Felt Sense engine (read-only)
  ytvideos\          junction → D:\ytvideos, the Next Word engine (read-only except status.json)
  content-os\
    plan.md  prd.md  logic.md  production.md  userexperience.md  direction.md
    memory.md  followup.md  CALENDAR.md (generated)
    start.bat  requirements.txt  config.json
    app\
      __init__.py
      server.py        Flask app and routes; thin, no logic
      store.py         ledger load and save, backups, change log, lock
      model.py         item and post helpers, status changes, tick-box logic
      timeutil.py      zones, slot maths, formatting
      rules.py         warnings
      challenge.py     100-day judging
      sync.py          runs adapters, merges
      copytext.py      parses caption.txt and upload.md
      writeback.py     Next Word status.json updates
      export.py        writes CALENDAR.md
      seed.py          first fill
      probe.py         ffprobe + cache
      adapters\  __init__.py  studio.py  nextword.py
    web\
      index.html
      css\  tokens.css  app.css
      js\   main.js  api.js  state.js  time.js
            views\  home.js  calendar.js  library.js  posted.js
            ui\     card.js  drawer.js  picker.js  toast.js  ticks.js  icons.js
    data\
      ledger.json  log.jsonl  seed.json  backups\  cache\probe.json
    tests\
      fixtures\  (tiny fake engine folders and sample caption.txt / upload.md / status.json)
      test_*.py
```
Tests never read or write the real engine folders; they point `config` at `tests/fixtures`.

## 3. Step 0: the junction
`D:\cluade-animations\ytvideos` exists and is empty. Replace it with a junction (run in `cmd`, not PowerShell):
```
rmdir "D:\cluade-animations\ytvideos"
mklink /J "D:\cluade-animations\ytvideos" "D:\ytvideos"
```
`rmdir` without `/S` only removes an empty folder, so it cannot delete anything by mistake. Never run `rmdir /S` or delete through the junction: that would delete the real files in `D:\ytvideos`.

## 4. Running
`start.bat`:
1. `cd` to its own folder.
2. `python -m pip install -r requirements.txt --quiet` (first run only matters).
3. Start `python -m app.server`.
4. Open `http://127.0.0.1:8765` in the default browser.

The server binds to `127.0.0.1` only. Never `0.0.0.0`. Debug mode off. If the port is taken, print a plain message and stop.

## 5. `config.json`
```json
{
  "port": 8765,
  "display_tz": "Asia/Kolkata",
  "channels": {
    "felt-sense": {
      "name": "Felt Sense",
      "adapter": "studio",
      "root": "D:/cluade-animations/studio",
      "write_back": false,
      "color": "#f472b6",
      "platforms": {
        "instagram": {
          "label": "Instagram",
          "tz": "Asia/Kolkata",
          "slots": { "reel": { "times": ["09:00", "18:00"] } },
          "quiet": ["23:00", "07:00"],
          "min_gap_hours": 4,
          "max_per_day": 2,
          "checklist": ["Upload the main .mp4, not the _voice-only file", "Set cover.jpg as the cover", "No song added", "Caption pasted"]
        },
        "youtube": {
          "label": "YouTube Shorts",
          "tz": "Asia/Kolkata",
          "slots": { "reel": { "times": ["06:30", "18:30"] } },
          "min_gap_hours": 4,
          "max_per_day": 2,
          "checklist": ["Upload the main .mp4", "Title and description pasted", "Not made for kids"]
        }
      }
    },
    "next-word": {
      "name": "Next Word",
      "adapter": "nextword",
      "root": "D:/cluade-animations/ytvideos",
      "write_back": true,
      "color": "#ef4444",
      "platforms": {
        "youtube": {
          "label": "YouTube",
          "tz": "America/New_York",
          "slots": {
            "short": { "times": ["11:00", "17:00"] },
            "long":  { "times": ["14:00"], "weekdays": ["Tue", "Fri"] }
          },
          "ahead_target": 14,
          "checklist": ["Title and description pasted", "Not made for kids", "Related video set (if any)", "Pinned comment posted after it goes live"]
        }
      }
    }
  },
  "challenge": {
    "name": "100 Days",
    "start": "2026-11-13",
    "days": 100,
    "milestones": [7, 30, 50, 75, 100],
    "targets": [
      { "channel": "felt-sense", "platform": "instagram", "kind": "reel",  "per_day": 2,  "from": "2026-11-13" },
      { "channel": "felt-sense", "platform": "youtube",   "kind": "reel",  "per_day": 2,  "from": "2026-11-16" },
      { "channel": "next-word",  "platform": "youtube",   "kind": "short", "per_day": 1,  "from": "2026-11-14" },
      { "channel": "next-word",  "platform": "youtube",   "kind": "short", "per_day": 2,  "from": "2026-11-16" },
      { "channel": "next-word",  "platform": "youtube",   "kind": "long",  "per_week": 2, "from": "2026-11-16" }
    ]
  }
}
```
`quiet`, `min_gap_hours`, `max_per_day`, `ahead_target`, `weekdays` are optional; a missing one switches its rule off.

## 6. `data/ledger.json`
```json
{
  "version": 1,
  "last_sync": "2026-11-15T10:02:11+05:30",
  "seeded": false,
  "items": {
    "fs:2026-11-14_what-they-have": {
      "id": "fs:2026-11-14_what-they-have",
      "channel": "felt-sense",
      "kind": "reel",
      "title": "People Can Only Give You What They Have",
      "made": "2026-11-14",
      "shelf": "new",
      "source": {
        "dir": "D:/cluade-animations/studio/videos/new/2026-11-14_what-they-have",
        "video": "2026-11-14_what-they-have.mp4",
        "cover": "cover.jpg",
        "copy_file": "caption.txt"
      },
      "duration_s": 20.3,
      "production": { "stage": "rendered", "next": null, "blocked_by": null, "stage_before": null },
      "missing": false,
      "notes": "",
      "posts": {
        "instagram": {
          "status": "ready",
          "at": null,
          "suggested_at": null,
          "confirmed": false,
          "url": null,
          "posted_at": null,
          "notes": "",
          "checks": [],
          "stats": []
        },
        "youtube": { "status": "ready", "at": null, "suggested_at": null, "confirmed": false, "url": null, "posted_at": null, "notes": "", "checks": [], "stats": [] }
      }
    }
  }
}
```
- `source.video`, `source.cover`, `source.copy_file` are paths relative to `source.dir`, or null.
- `shelf` is `new`, `old`, or null (Next Word).
- `checks` is a list of the checklist lines that are ticked.
- A stats row: `{ "taken_at", "views", "likes", "comments", "saves", "shares", "follows", "avg_watch_s", "skip_pct" }`; every number optional.

### 6.1 Keeping the ledger safe
- One `threading.Lock` around every load → change → save.
- Save: write `ledger.json.tmp`, then `os.replace` onto `ledger.json`.
- Before each save, copy the current file to `data/backups/ledger-YYYYMMDD-HHMMSS.json`; keep the newest 50.
- Append one line per changed field to `data/log.jsonl`: `{ "ts", "item", "platform", "field", "old", "new", "by" }`, `by` being `owner`, `sync`, `seed` or `write_back`.
- If `ledger.json` is missing, start empty. If it is unreadable, stop with a plain message naming the newest backup; never overwrite it.

## 7. API
All bodies and replies are JSON. Errors: `{ "error": "a plain sentence" }` with status 400 or 404. Item ids contain `:`; use `<path:item_id>` in routes and `encodeURIComponent` on the client.

| Method and path | Body | Reply |
|---|---|---|
| `GET /api/state` | none | `{ config, items, warnings, challenge, now, last_sync }` |
| `POST /api/sync` | none | `{ added, changed, missing, skipped, state }` (`state` as above) |
| `PATCH /api/items/<id>/posts/<platform>` | any of `status`, `at`, `url`, `notes`, `checks`, `posted_at` | `{ item, warnings, challenge, write_back_warning }` |
| `POST /api/items/<id>/posts/<platform>/tick` | `{ "box": "scheduled" or "posted", "on": true or false, "at": optional }` | same as above; if a time is needed and missing: 400 with `{ "error", "needs_time": true, "suggested_at" }` |
| `POST /api/items/<id>/posts/<platform>/stats` | one stats row | `{ item }` |
| `PATCH /api/items/<id>` | `{ "notes" }` | `{ item }` |
| `GET /api/items/<id>/copy?platform=` | none | `{ fields: [ { key, label, text } ], reference: text or null, problem: text or null }` |
| `POST /api/items/<id>/open` | `{ "what": "folder" or "video" or "cover" }` | `{ ok: true }` |
| `GET /media/<id>/cover` | none | the image, or 404 |
| `GET /media/<id>/video` | none | the mp4, with range support (`send_file(path, conditional=True)`) |
| `GET /api/slots?from=YYYY-MM-DD&days=N` | none | `{ slots: [ { channel, platform, kind, at, item_id, status } ] }` for platform-zone dates in the range |
| `GET /api/free-slots?item=<id>&platform=&count=12` | none | `{ slots: [ at, ... ] }` the next free slots for that item's channel, platform and kind |
| `GET /api/challenge` | none | the challenge block (below) |

### 7.1 The challenge block
```json
{
  "name": "100 Days", "start": "2026-11-13", "days_total": 100,
  "today_n": 3, "today": "2026-11-15",
  "days_done": 2, "streak": 2, "best_streak": 2, "posted_total": 4,
  "milestones": [ { "n": 7, "date": "2026-11-19", "reached": false } ],
  "days": [
    { "n": 3, "date": "2026-11-15", "weekday": "Sun", "state": "today",
      "targets": [
        { "channel": "felt-sense", "platform": "instagram", "kind": "reel", "need": 2, "posted": 0, "lined_up": 1,
          "slots": [
            { "at": "2026-11-15T09:00:00+05:30", "item_id": null, "status": null },
            { "at": "2026-11-15T18:00:00+05:30", "item_id": "fs:2026-11-14_called-crazy-once", "status": "scheduled" }
          ],
          "extra": [] }
      ] }
  ],
  "weeks": [
    { "start": "2026-11-16", "targets": [ { "channel": "next-word", "platform": "youtube", "kind": "long", "need": 2, "posted": 0, "lined_up": 1, "item_ids": [] } ] }
  ],
  "ask_live": [ { "item_id": "…", "platform": "youtube", "at": "…" } ]
}
```
- `slots`: the platform's slots for that day, each with the post in it, if any. `extra`: posts of that target on that day that sit off-slot.
- `ask_live`: past posts still `scheduled` (the "Did this go live?" list).
- `n` is 1 on the start date. Before the start or after day 100, `today_n` is null and the home screen says so.

### 7.2 Opening folders
- `folder` → `explorer.exe <dir>`. `video`, `cover` → `explorer.exe /select,<file>`.
- Call with `subprocess.Popen([...])`, an argument list, never a shell string. Explorer needs backslashes: convert with `os.path.normpath`.
- Explorer returns a non-zero exit code even on success; do not treat it as an error.

### 7.3 Path safety
- `open` and `/media` use only paths built from the ledger item (`source.dir` + a relative name). Never a path from the request.
- Resolve the final path and check it is inside one of the channel `root`s from config (compare resolved real paths, case-insensitively, so the junction and `D:\ytvideos` both pass only when configured). Otherwise reply 400.

## 8. Frontend notes
- `api.js`: one function per route; throws an Error carrying the server's sentence.
- `state.js`: holds the last state; `refresh()` re-fetches and re-renders the current view; called after every write, on window focus, and every 60 s.
- `time.js`: formatting with `Intl.DateTimeFormat` and an explicit `timeZone`. Never use the browser's local zone implicitly.
- Views render with template strings into one root element; events by delegation. No inline `onclick`.
- Escape every string that comes from files before putting it in HTML (titles, captions, notes).
- Copy uses `navigator.clipboard.writeText` (allowed on `127.0.0.1`).
- Drag and drop uses the native HTML5 API.
- The URL hash holds the view and the open item: `#home`, `#home/2026-11-20`, `#calendar/2026-11-16`, `#library`, `#posted`, with `?item=<id>&p=<platform>` for the drawer.

## 9. Tests (pytest)
| Area | Must cover |
|---|---|
| `timeutil` | IST ↔ New York across midnight; a date in US daylight time and one in standard time; slots with `weekdays`; free vs taken |
| `model` | every row of the tick-box table in `logic.md` 2.1; `ready` clears `at`; owner edits set `confirmed` |
| `store` | atomic save, backup made, backup count capped, log lines, unreadable ledger is not overwritten |
| `sync` | each merge rule 1–6 in `logic.md` 4.1; a reel moved new → old keeps its posts |
| adapters | upload-video choice with and without `_voice-only`; title fallbacks; every Next Word stage → status; `_` folders skipped |
| `copytext` | Sources block removed; missing caption; YouTube title cut at 100; `upload.md` title note removed; multi-paragraph description; missing labels |
| `writeback` | each row of `logic.md` 6; other keys and key order kept; one-space indent; `stage_before` restored |
| `rules` | one test per warning code, plus one "no warning" case each for `quiet_hours`, `gap`, `overdue` |
| `challenge` | target `from` switching (1 a day on 15 Nov, 2 a day on 16 Nov); the platform-zone day rule; every day state; streak and best streak with a missed day; weekly targets; `ask_live` |
| server | path safety refuses an outside path; `tick` returns `needs_time`; unknown id → 404 |

## 10. Done checks (manual, on the real folders)
1. `start.bat` opens the app with no errors in the terminal or the browser console.
2. Sync finds **19** Felt Sense items (11 new, 8 old) and **23** Next Word items (18 Shorts, 5 long), the counts on 15 Nov 2026.
3. After the first fill, the home screen shows Day 1 and Day 2 as done for Instagram and today's 6:00 PM reel as scheduled.
4. Drag a ready reel to a calendar slot → it shows on the home screen and in `CALENDAR.md`.
5. Copy on a Felt Sense card puts the caption on the clipboard with no Sources lines.
6. "Open folder" opens Explorer at the right folder; "Show in folder" selects the file.
7. Tick Scheduled on a Next Word Short → its `status.json` has `stage: "scheduled"` and the right New York date and time; untick → the old stage is back.
8. Apart from step 7, no file under `D:\cluade-animations\studio` or `D:\ytvideos` has a new modified time.
9. Pull the network cable (or go offline): the app still loads and works.
