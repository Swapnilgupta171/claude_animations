# Content OS: logic (logic.md)

How every operation works. Names of files, fields and routes are defined in `production.md`.

## 1. Items and posts
- An **item** is one video. Its id is `fs:<folder name>` (Felt Sense) or `nw:<folder name>` (Next Word).
- An item has one **post** per platform listed for its channel in `config.json`. Felt Sense: `instagram` and `youtube`. Next Word: `youtube`.
- Item `kind`: `reel` (Felt Sense), `short` or `long` (Next Word, from `status.json`).

## 2. Post status
| Status | Meaning | Set by |
|---|---|---|
| `making` | not rendered yet | sync |
| `ready` | rendered, no time | sync |
| `planned` | has a time inside the OS only | owner (calendar, picker) |
| `scheduled` | scheduled on the platform itself | owner (Scheduled tick) |
| `posted` | live | owner (Posted tick) |
| `skipped` | will not be posted | owner; or sync for shelf `old` and stage `dropped` |

### 2.1 The two tick boxes
Shown wherever a post appears.
| Action | Result |
|---|---|
| Tick **Scheduled** | status → `scheduled`. If the post has no `at`, first ask for a time (the next free slot is pre-filled). |
| Tick **Posted** | status → `posted`; `posted_at` = `at` if `at` is in the past, else now. Scheduled shows ticked. |
| Untick **Posted** | status → `scheduled`; `posted_at` → null. |
| Untick **Scheduled** | status → `planned` if `at` is set, else `ready`. |

Box state from status: `scheduled` → Scheduled ticked; `posted` → both ticked; anything else → none.

### 2.2 Other rules
- Any status may change to any other; the owner must be able to fix mistakes.
- `planned` and `scheduled` need `at`. Setting `ready` clears `at`.
- Every change made by the owner sets `confirmed: true` on that post.
- "Skip this video" sets `skipped` on that post only; "Unskip" returns it to `ready`.

## 3. Time
- Every stored time is ISO 8601 with an offset. Never store a bare local time.
- Each platform has its own zone (`tz` in config). A slot time such as `17:00` means 17:00 in that zone on that date.
- The display zone is IST (`display_tz`). Every screen shows IST first; when the platform's zone differs, the platform's own time follows in muted text.
- Calendar columns are IST days. A New York 5:00 PM slot on Sun 15 Nov is 3:30 AM IST on Mon 16 Nov, so it sits in Monday's column with a note "ET: Sun 5:00 PM".
- Use `zoneinfo` with the `tzdata` package. Daylight saving must come from the zone data, never from a fixed offset.
- **Slots.** For a platform and an item kind, config gives `times` and optional `weekdays`. A slot exists on a date (in the platform's zone) if `weekdays` is absent or contains that weekday. A slot is **taken** by a post of that channel + platform + kind whose `at` is the same minute and whose status is `planned`, `scheduled` or `posted`; otherwise it is **free**.

## 4. Sync
Runs at server start and on the Sync button. Each adapter returns the items it found; `sync` merges them into the ledger.

### 4.1 Merge rules
1. **New folder** → new item; posts start as the adapter says, with `confirmed: false`.
2. **Known item** → refresh `title`, `source`, `duration_s`, `production`, `shelf`. A post with `confirmed: true` is never changed by sync. A post with `confirmed: false` may have its status and times refreshed from the engine.
3. **A reel that moves between `videos\new` and `videos\old`** keeps its id and its posts; only `shelf` and `source.dir` change. (The id is the folder name, which does not change.)
4. **Folder gone** → `missing: true`. Kept, greyed, never deleted. If it comes back, `missing: false`.
5. **Length** from `ffprobe`, cached by path + modified time + size. If `ffprobe` fails, `duration_s` is null and nothing else breaks.
6. A broken folder (bad JSON, unreadable file) is skipped with a line in the sync report; it never stops the sync.

### 4.2 Studio adapter (Felt Sense)
- Scan `videos/new/*` and `videos/old/*`; a folder counts if it holds at least one `.mp4`.
- **Upload video:** the mp4 whose name without extension equals the folder name; if none, the largest mp4 whose name does not end in `_voice-only`.
- **Cover:** `cover.jpg` if present, else none.
- **Title:** first non-empty line of `caption.txt`; else `title` in `script.json`; else the slug (folder name without the date) in title case.
- **`made`:** the `YYYY-MM-DD` at the start of the folder name.
- **Posts for a new item:** shelf `new` → both posts `ready`; shelf `old` → both posts `skipped`.
- `production` is `{ "stage": "rendered" }`.

### 4.3 Next Word adapter
- Scan `videos/shorts/*` and `videos/long/*`; skip names starting with `_`; skip folders without `status.json`.
- **Upload video:** `renders/<id>.mp4` if present; else none (the item is still listed).
- **Cover:** first found of `cover.jpg`, `cover.png`, `thumbnail.jpg`, `thumbnail.png`, in the folder then in `renders/`.
- **Title:** from `upload.md` (section 5.2); else the id.
- **`production`:** `stage`, `next`, `blocked_by` from `status.json`.
- **Stage → status** (only while the post is `confirmed: false`): `topic, research, script, direction, build, review` → `making`; `rendered, packaged` → `ready`; `scheduled` → `scheduled`; `published` → `posted`; `dropped` → `skipped`.
- **Times:** `upload.date` + `upload.time_et` in New York time → `suggested_at` always. When the stage is `scheduled` or `published`, also → `at` (and `posted_at` for `published`).

## 5. Text to paste
Never stored; parsed from the engine's file each time it is asked for.

### 5.1 Felt Sense (`caption.txt`)
- Line 1 = title. Skip blank lines. The rest = body.
- The Sources block starts at a line that is exactly `Sources:` (ignoring case and surrounding spaces) and runs to the end. Remove it from the body, and trim trailing blank lines.
- **Instagram fields:** `title`, `caption` (the body).
- **YouTube fields:** `title` (cut to 100 characters at a word boundary), `description` (the body).
- The Sources block is returned separately as `reference`, marked not for copying.
- No `caption.txt` → fields are empty and the card says "No caption file in this folder".

### 5.2 Next Word (`upload.md`)
Lines look like `- **Label:** text`.
- `title`: the text after `**Title:**`. If the line has a run of 3 or more spaces followed by `(`, cut from there (it is a note).
- `description`: the indented lines under the `**Description:**` bullet up to the next line starting with `- **`. Remove the common indent; keep blank lines between paragraphs; trim both ends.
- `pinned_comment`, `related_video`: the text after their labels. `related_video` equal to `none` (any case) → empty.
- A missing label → that field is empty; no error.

## 6. Write-back (Next Word only)
Runs after a post change when the channel has `write_back: true`. It edits only that video's `status.json`.
| Post becomes | Change in `status.json` |
|---|---|
| `scheduled` | `stage: "scheduled"`; `upload.date`, `upload.time_et` from `at` in New York time; `updated` = today |
| `posted` | `stage: "published"`; `upload.date`, `upload.time_et` from `posted_at`; `updated` = today |
| `ready`, `planned`, `skipped` (after having been scheduled or posted) | `stage` → the value saved in the ledger as `production.stage_before`; `updated` = today |
- Before the first write-back for an item, save the current `stage` as `production.stage_before`.
- Keep all other keys and their order. Write with one-space indent, `ensure_ascii=False`, and a final newline. Write atomically.
- Never run that engine's tools.
- A failed write does not undo the ledger change; the reply carries a warning the UI shows.

## 7. Warnings
Recomputed on every state read. Only posts with status `planned`, `scheduled` or `posted` count for the time rules. Each warning: level, code, a full plain sentence, the item ids, and a time.

| Code | Level | Fires when |
|---|---|---|
| `overdue` | error | `planned` or `scheduled`, and `at` is in the past |
| `quiet_hours` | error | `at` falls in the platform's quiet window (platform zone; the window may cross midnight) |
| `double_slot` | error | two posts of one channel + platform at the same minute |
| `missing_file` | error | a post has a time but the item has no video, or is `missing` |
| `gap` | warn | two posts of one channel + platform closer than `min_gap_hours` |
| `too_many` | warn | more posts than `max_per_day` on one day (platform zone) |
| `empty_slot` | warn | a free slot in the next 3 days |
| `runway` | warn | fewer `planned` + `scheduled` Next Word Shorts ahead than `ahead_target` |
| `no_cover` | warn | a post in the next 3 days whose item has no cover |
| `old_shelf` | warn | a shelf `old` reel is `planned` or `scheduled` |
| `off_slot` | info | `at` is not one of the platform's slot times |
| `unconfirmed` | info | `scheduled` with `confirmed: false` |
| `duplicate_title` | info | two items of one channel share a title (ignoring case), neither fully skipped |

Group `empty_slot` into one warning per channel + platform ("Instagram has 3 empty slots in the next 3 days").

## 8. The 100-day challenge
Config: `start`, `days`, `milestones`, `targets`.

### 8.1 Targets
- A target names `channel`, `platform`, optional `kind`, a `from` date, and either `per_day` or `per_week`.
- For a given day, the active target for a channel + platform + kind is the entry with the latest `from` on or before that day. Before any `from`, that target does not exist for the day.
- Current targets:
  - Felt Sense · Instagram · 2 a day from 13 Nov 2026.
  - Felt Sense · YouTube · 2 a day from 16 Nov 2026.
  - Next Word · YouTube · Shorts · 1 a day from 14 Nov 2026, then 2 a day from 16 Nov 2026.
  - Next Word · YouTube · long · 2 a week from 16 Nov 2026.

### 8.2 Which day a post belongs to
The date of `posted_at` (or `at` when not posted) **in the post's own platform zone**. A Next Word Short at 5:00 PM New York on 15 Nov counts for 15 Nov.

### 8.3 Judging a day (daily targets only)
For each active daily target on that day:
- `posted` = posts of that channel + platform + kind on that day with status `posted`.
- `lined_up` = those with status `planned` or `scheduled`.
- `need` = `per_day`.

| State | Rule |
|---|---|
| `done` | every target has `posted ≥ need` |
| `partial` | the day is past or today, some posts are posted, not every target is met |
| `missed` | the day is past and nothing is posted |
| `today` | the day is today and not `done` (shown with the today outline; `partial` detail still shown in pips) |
| `lined_up` | future, and `posted + lined_up ≥ need` for every target |
| `thin` | future, something lined up, not enough |
| `empty` | future, nothing lined up |

"Today" is the current date in IST.

### 8.4 Weekly targets
- A week runs Monday to Sunday in the platform's zone.
- For each week of the challenge: `need` = `per_week`, plus `posted` and `lined_up` counted as above over the week.
- Weekly targets never change a day's state or the streak. They show as a marker at the end of each week row.

### 8.5 Streak and totals
- **Streak:** the number of `done` days in a row ending yesterday, plus one if today is already `done`.
- **Best streak:** the longest run of `done` days so far.
- **Posted total:** all posts with status `posted` dated inside the challenge.
- **Days done:** count of `done` days; this drives the progress ring.
- A past post still `scheduled` is not counted as posted. The home screen asks "Did this go live?" and one tick settles it.
- **Milestones:** day numbers from config. A milestone is `reached` when its day is today or past and that day is `done`. Earlier missed days do not block it.

## 9. CALENDAR.md
Rewritten after every change and every sync. Sections, in this order:
1. A header: generated time in IST, and "Generated by the Content OS. Do not edit; change things in the app."
2. **Challenge:** day number, date, streak.
3. **Next 7 days:** a table: when (IST) · when (platform zone) · channel · platform · title · status · folder path.
4. **Ready, no slot:** a list per channel.
5. **Posted, last 14 days:** when · channel · platform · title · link.
6. **Warnings:** the sentences, errors first.

## 10. First fill
`python -m app.seed` applies `data/seed.json` (the table in `prd.md` section 7) with `confirmed: true`, except the five Next Word Shorts, which stay `confirmed: false`. It records that it ran and refuses to run again without `--force`. It runs a sync first so the items exist. It does not trigger write-back.
