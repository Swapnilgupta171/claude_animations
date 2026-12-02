# Content OS: Phase 1 brief (the data underneath)

> **Status:** built on 30 Nov 2026 by Claude (Opus) at the owner's request. What was built, how to roll back and the open
> questions are in the 2026-11-30 "Phase 1 built" entry of `memory.md`.

Written 30 Nov 2026 by Claude (Opus) for the coding model that builds Phase 1. This is context and goals, not a
step-by-step plan: read the code, decide how to build it, and keep your own notes. When you finish, Claude reviews
the work.

## 1. What Content OS is

A local app (Python + Flask on `127.0.0.1:8765`, plain JS page in `web/`) that tracks every video the owner makes:
Felt Sense (Instagram reels: one main reel a day plus trial reels) and Next Word (YouTube Shorts and long videos).
It shows a 100-day challenge, a calendar, a library and results, auto-posts to Instagram, uploads to YouTube, and
fetches numbers from both.

- **Start with:** `memory.md` (what was built, in order; the 2026-11-30 entry is the newest), then `plan.md`,
  `logic.md`, `production.md`. `add-a-channel.md` explains the on/off switches added on 30 Nov.
- **Run:** `python -m app.server` from this folder (or `start.bat`). Before restarting, kill every python
  process whose command line has `-m app.server`: two servers can end up running at once.
- **Tests:** `python -m pytest -q`. 290 pass today. Two have failed since 21 Nov and are known:
  `test_export.py::test_ready_no_slot_per_channel` and `test_rules.py::test_empty_slot_grouped_per_platform`.
  `tests/conftest.py` pins the owner's live config so tests don't depend on it. Keep doing that.
- **Data:** `data/ledger.json` is the one source of truth. Every write goes through `app/store.py` (lock, atomic
  save, a backup in `data/backups/`, a change log in `data/log.jsonl`).

## 2. Where this phase sits

On 30 Nov the owner asked for the whole Content OS to be redesigned and restructured, and approved this direction.
It's built around the loop the owner actually runs: **make → trial → pick → main → learn → remake**.

- **Phase 0 (done 30 Nov):**
  - the lab folder is read
  - Night Atlas and Felt Sense YouTube Shorts are switched off
  - a placeholder channel `yt-new` is ready
  - the 100-day challenge counts the Felt Sense main reel only (trials and Next Word are `bonus`)
  - real slots, stale plans cleared
- **Phase 1 (this brief):** the data model, the sources, and the numbers that the new screens need.
- **Phase 2:** two new screens.
  - **Tonight**: the 6–10 PM run sheet, last night's trial results, and the "which trial becomes the main" decision.
  - **Pipeline**: script → rendering → ready → trial → main → revival, with versions stacked under one story.
- **Phase 3:**
  - **Insights**: leaderboards at equal age, what's working by hook and script method, a remake queue.
  - Merge Reel Lab into Content OS.
- **Phase 4:** accessibility, copy and polish.

Phase 1 adds no new screens. It must leave the current UI working on the new data, and give Phases 2 and 3 what
they need to read.

## 3. The owner's goals, in their words and choices

- "re-design, re-structure the whole content os". They want one place, not five.
- Today the same work lives in:
  - Content OS
  - Reel Lab (`D:\cluade-animations\reel-lab`, skill `~/.claude/skills/reel-lab`)
  - the Google Sheet "Felt Sense Reels"
  - `D:\cluade-animations\ig-sheet\daily.py`
  - `CALENDAR.md`
- The owner chose what to make next by looking at **skip rate** and **average watch time** across reels with over
  1K views, then remade the best stories (R04, R05 on 30 Nov). The app can't show either number today.
- "majority of my videos get views around 5 hrs". Most views come in the first hours, so comparing reels only
  makes sense at the same age.
- Keep the 100-day challenge. Merge Reel Lab (Phase 3). Night Atlas is quit. A new YouTube channel will come later.
- The owner runs the coding agents by hand and prefers small, reviewable steps over one big rewrite.

## 4. Observations (facts found on 30 Nov; check them, they are not diagnoses)

**Items are folders, so versions look unrelated.**
- One ledger item = one video folder (`fs:<folder>`, `nw:<id>`).
- Remakes and variants of the same story appear as separate videos:
  - `R01_strong_one` is a remake of `N_strong_one`.
  - `M2_weapon_open_loop` and `M3_weapon_stop` are variants of `M_weapon_hurts_you`.
  - The studio folders `fs-001a1/a2/a3` are the hook variants of Reel Lab angle `FS-001A`.
  - `R05_knew_first` re-tells `L_intuitive_knew_first`.
- The `duplicate_title` warnings are partly this.
- Item ids are referenced from posts, `data/log.jsonl`, Reel Lab and Instagram links, so they must stay stable.

**The lab source is a stopgap.**
- Felt Sense reels are made in `D:\cluade-animations\insta-animation` (the default engine since 25 Nov), not in
  `studio`.
- On 30 Nov an `extra_shelves` key was added to the studio adapter so the finished lab videos are read.
- Lab layout:
  - **Project:** `projects/<P>/` holds:
    - `script.json`: `title`, `series`, `script_method` (classic / open_loop), `hook_card`, `cover`, `lines`,
      `sources`, `post.caption`, `post.hashtags`, and `reel_lab` {`variant`, `hook_type`, `pillar`, `funnel`,
      `target_action`}
    - `scenes.json`
    - `data/` (voice, words, cues)
    - `renders/<P>.mp4`
    - `review/`
  - **Package:** `videos/<YYYY-MM-DD>_<P>/` holds the mp4, `cover.jpg`, `*_voice-only.mp4`, `caption.txt`,
    `script.json`, `scenes.json` and `contact_sheet.jpg`.
- Some projects are experiments that were never meant to post (`A_baseline`, `B_oneshot`, `C_world`,
  `G_fundamentals`). `H_concept` holds only a `concept.md`.
- In-progress projects are invisible until they are packaged.
- **Rule:** never write in `insta-animation` or `studio`. Both are engine folders and read-only to this app.

**There are two Instagram fetchers.**
- `app/igstats.py` fetches `views, reach, likes, comments, saved, shares, total_interactions,
  ig_reels_avg_watch_time, ig_reels_video_view_total_time`, at most 8 times a day, 3 h apart.
  - It appends a row to `post.stats`, so a time series already exists.
  - It keeps `avg_watch_s`, but drops total watch time and never asks for `reels_skip_rate` or `reposts`.
    `model.STATS_KEYS` already has a `skip_pct` field that nothing fills.
- `ig-sheet/daily.py` fetches the same list plus `reels_skip_rate` and `reposts`.
  - It saves snapshots to `ig-sheet/snapshots/` and writes `out/plan.json`.
  - A scheduled Claude task (`felt-sense-sheet-daily`, about 10:07 AM; runbook `ig-sheet/DAILY_RUN.md`) then makes
    the Google Sheets calls.
  - The sheet is add-only. Its numbers are header-row formulas reading the newest Snapshots row, so sorting is safe.
    Don't change the sheet's design.
- Both use the same token (`data/instagram/felt-sense.json`). It must never be printed, logged or pasted.

**Tags are typed by hand.** The sheet's hand-filled columns are Length, Hook method, Script method and Engine. Lab
`script.json` files already carry some of this.

**The current UI is built around one shape.** Item → posts by platform → status road (planned / scheduled /
posted). Phase 2 replaces Home and Library; until then the current views must keep working.

## 5. What Phase 1 should achieve

How you get there is your call. If something here turns out to be a bad idea once you're in the code, say so in
your notes and do the better thing.

1. **Stories and cuts.**
   - A story (one idea told one way) can have several cuts (rendered versions: remakes, hook variants, re-cuts).
     Each cut is placed on platforms as posts.
   - The current UI and every existing id keep working.
   - The grouping can be inferred where it's safe (Reel Lab ids, lab `script.json`), and the owner can set or
     correct it, because the inference will never be complete (R01 ↔ N is only known from names and content).
2. **A real lab source.**
   - Content OS knows each lab project and how far it got (concept, scripted, voiced, rendered, packaged), and
     links the packaged video to its project.
   - Experiments that will never post can be told apart, so they don't fill "ready to plan".
   - This replaces the `extra_shelves` stopgap, or makes it the proper mechanism. Your choice; explain it.
3. **One Instagram fetch, with the numbers that matter.**
   - Skip rate, average watch time, total watch time, reach, shares, saves and reposts, stored over time.
   - It must be possible to ask "what were this reel's numbers at 24 h, 72 h, 7 d?"
   - Mind the API budget and the existing run limits.
4. **The Google Sheet fed from Content OS.**
   - `ig-sheet` should stop calling Instagram itself and build its rows from Content OS data, so there's one fetch
     and one token user.
   - The scheduled task and its runbook must keep working, or be updated together with the code.
5. **Tags on cuts.**
   - Hook method, script method, series, engine and length: taken from the files where they exist, and editable
     by the owner where they don't.
   - Readable by Phase 3 and exported to the sheet.
6. **Read access for the next phases.**
   - Phases 2 and 3 can ask the server for stories with their cuts and posts, a project's stage, and numbers at
     a given age.
   - No new screens now.

## 6. Hard rules (from the owner and from earlier phases)

- **Engine folders are read-only.** The one exception is the existing Next Word `status.json` write-back.
- **Instagram:** official Graph API only. Never scrape, never open Instagram in a browser, never post or delete
  except through the existing auto-post flow.
- **Never break the posting flows:**
  - Instagram auto-post (`app/igpublish.py`, armed posts, `lab.py posted` logging)
  - YouTube upload, schedule, move and check (`app/youtube.py`, `app/reconcile.py`)
- **Local only:** `127.0.0.1`, nothing loaded from the internet, no new paid services.
- **Back up before migrating:** back up the ledger (and config) before any migration. The migration must be safe
  to run twice, and the old ledger must still be readable if you have to roll back.
- **Tests:** keep the suite green apart from the 2 known failures, and add tests for what you build. Use fixtures,
  not the owner's real folders.
- **Switched-off things stay off:** respect the 30 Nov switches (`"active": false` on channels and platforms;
  `"bonus": true` challenge targets).
- **Don't touch:** `studio/`, `insta-animation/`, `reel-lab/` (their code and data), the Google Sheet's layout and
  formulas, `make.py publish`.
- **Owner decisions:** if a change needs one (for example, merging two real posts), stop and write it down as an
  open question. Don't guess.

## 7. Done when

- Opening the app shows the same screens as before, with no console errors, on the migrated ledger.
- R01_strong_one and N_strong_one show as cuts of one story (set by the owner or inferred), and so do M, M2 and M3.
- A lab project that is rendered but not packaged is known to Content OS with its stage.
- One Instagram run stores skip rate and total watch time, and a reel's numbers at 24 h / 72 h / 7 d can be read
  from the server (where snapshots exist; say what happens when one doesn't).
- The daily sheet refresh runs from Content OS data, makes no Instagram call of its own, and the sheet still sorts
  safely.
- Tests pass (plus the 2 known failures). The ledger backup from before the migration is in `data/backups/`.
- A new dated entry in `memory.md` says what changed, how to roll back, and lists open questions for the owner.

## 8. Useful paths

| What | Where |
|---|---|
| Content OS | `D:\cluade-animations\content-os` |
| Lab engine projects / packages | `D:\cluade-animations\insta-animation\projects`, `...\videos` |
| Old Felt Sense engine (read-only) | `D:\cluade-animations\studio\videos\new`, `...\old` |
| Next Word | `D:\cluade-animations\ytvideos` (a junction to `D:\ytvideos`) |
| Reel Lab workspace / skill | `D:\cluade-animations\reel-lab`, `~/.claude/skills/reel-lab` (`lab.py`) |
| Sheet refresh | `D:\cluade-animations\ig-sheet` (`daily.py`, `DAILY_RUN.md`, `sheet_state.json`) |
| Scheduled task | `C:\Users\Lenovo\.claude\scheduled-tasks\felt-sense-sheet-daily\SKILL.md` |
| Google Sheet id | `1D17o-IW2ndyAFuh8syuxHjJ7ogkj15hHrEtXryTksDc` |
