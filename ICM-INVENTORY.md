# ICM inventory and migration map: claude-animations (proposal only)

Step 1 of the ICM restructure (icm-architect "Restructure mode", steps 1-5), run 2026-12-05.
**Nothing was moved, renamed or deleted.** This file is the proposal. Approve or change it before anything moves.

## 1. What I found

- 22 folders + 1 junction (`ytvideos` -> `D:\ytvideos`) + 9 loose files at the root. About 140k files and ~22 GB.
- There is **no root entry file**. The only maps are `pipeline.md` (897 lines, last edited 2026-11-10, now out of date) and my memory.
- Three folders already follow ICM well: `studio/` (AGENTS.md + CLAUDE.md/GEMINI.md pointers), `brand-channel/` and `ytvideos/`.
- **Hidden structure:** this is an *Umbrella* over two channel pipelines that share one set of reusable material:
  - **Felt Sense** (Instagram + Shorts): script -> scenes -> build -> mix -> review -> upload. Today's engine is `insta-animation/engine-lab`.
  - **Next Word** (YouTube): lives in `D:\ytvideos` and has its own AGENTS.md. It stays separate.
  - **Shared material:** SFX (`studio/sfx`, Earshot in `tools/`), music, voice, models, the ChatGPT bridge.
  - **Ops records** that track the content: `content-os`, `reel-lab`, `ig-sheet`, `night-queue`, `reel-watch`.

## 2. Inventory: every root item

The role column uses ICM's five roles: catalog, contract, factory (shared material), product (per-video work), dead.
Newest = the newest file inside the folder.

| Item | Size | Newest | What it is | Role | Referrers found |
|---|---|---|---|---|---|
| `insta-animation/` | 4.8 GB, 1.3k files | 12-05 | **Live Felt Sense engine** (engine-lab), videos, projects, rules | factory + product (mixed) | 42 hard paths in code; memory; FELT-SENSE log |
| `studio/` | 11.6 GB, 64k files | 12-05 | First Felt Sense engine (Soft Paper Cut). Its `sfx/` is the **shared SFX kit** | factory (sfx, music, brand) + product (53 projects) | **396 hard paths**: 197 to `studio/projects`, 145 to `studio/sfx`. Also `D:\ytvideos` mix.py x2 and insta mix.py |
| `ytvideos` | junction | 12-05 | Link to `D:\ytvideos` (Next Word) | catalog link | its own tools point back to `cluade-animations/studio/sfx` |
| `content-os/` | 335 MB | 12-05 | Tracker app for both channels | ops record library | 27 in-tree, 9 in skills/memory |
| `ig-sheet/` | 380 KB | 12-05 | Daily Instagram sheet job | ops | **scheduled task `felt-sense-sheet-daily`** |
| `night-queue/` | 588 MB | 12-05 | Overnight worker | ops | **scheduled tasks `night-queue` + `night-queue-watchdog`** |
| `chatgpt-bridge/` | 11 MB | 12-05 | Bridge jobs and logs | ops/factory | global skill `codex-bridge/cx.py` |
| `reel-lab/` | <1 MB | 12-01 | Data for the trial-reel skill | ops record library | global skill `reel-lab/lab.py` |
| `reel-watch/` | 185 MB | 12-04 | Downloaded reference reels (one dated folder) | product (research) | TOOLS.md |
| `brand-channel/` | 4.1 GB | 12-04 | Third channel (long-form, name TBD); has its own AGENTS.md | separate pipeline | 22 in-tree |
| `research/` | 1.1 GB, 14k files | 12-03 | Repos (Agent-Reach, Scrapling) + notes + niche report | factory (tools) + product (notes) mixed | the word "research" is everywhere, so the count is useless; no hard paths |
| `tools/` | 2.4 GB, 42k files | 12-05 | Earshot SFX venv/pack, openverse fetch | factory | EARSHOT_HOME; memory |
| `models/` | 141 MB | 12-02 | faster-whisper model cache | factory | used by voice tools |
| `papercraft-lab/` | large (.venv, .cache) | 12-04 | Experiment with an outside repo | experiment | TOOLS.md, bridge log |
| `stick-lab/` | 50 MB | 11-26 | Stick-man experiment ("just for fun") | experiment | 2 logs |
| `felt-sense-community/` | 18 MB | 11-24 | Carousel + story form | product | none |
| `nextword-3d/` | 250 MB | 11-24 | **Self-declared frozen archive** (its README says "MOVED to D:\ytvideos\engine3d") | dead (archive) | 2 mentions in insta-animation notes |
| `animation_skills/` | 647 MB | 11-20 | 4 downloaded frameworks (faceless-shorts, gbro, lemo-opuscar, onetake) | factory (vendor) | studio/README, TOOLS.md |
| `moon-illusion/` | 41 MB | 11-11 | Early one-off video build | dead (product) | none |
| `paper-house/` | 75 MB | 11-11 | Early one-off video build | dead (product) | none |
| `same-gift-different-rules/` | 166 MB | 11-11 | Early Felt Sense video build | product (done) | named in studio notes (HOOK-AUDIT, UPLOAD-KIT), names only, no paths |
| `why-everyone-tells-you/` | 143 MB | 11-11 | Same | product (done) | same |
| `you-just-know/` | 153 MB | 11-11 | Same | product (done) | same |
| `pipeline.md` | 897 lines | 11-10 | Big manual: 7 components + frameworks + customization | factory doc, acting as the map | studio/refs4 REPORT |
| `TOOLS.md` | 73 lines | 12-04 | Tools register | catalog | memory |
| `FELT-SENSE-CHANGES_LOG.md` | | 12-05 | Felt Sense change log | factory/log | memory, insta rules |
| `FELT-SENSE-UPLOAD-READY.md` | | 11-29 | Upload queue snapshot | product (stale?) | none |
| `FELT-SENSE-SCRIPT-STUDY.html` | | 12-01 | Script study page | product (research) | none |
| `FOLLOW-UPS.md` | 20 lines | 11-11 | Old to-do list | dead? | none |
| `FACELESS_SHORTS_CUSTOMIZATION_GUIDE.md` | | 11-07 | Vendor framework guide | factory (vendor doc) | none |
| `skill_explainer.md` | | 11-09 | Notes on skills | factory doc / dead? | none |
| `demo3_job.log` | | 12-04 | papercraft-lab log at the wrong level | belongs in papercraft-lab | none |

**Outside consumers** (step 4 of the method: things outside the tree that name paths in it):
- Claude scheduled tasks: `felt-sense-sheet-daily` (ig-sheet), `night-queue` + `night-queue-watchdog` (night-queue), `resume-004-ranger-video` (D:\ytvideos only).
- Global skills: `codex-bridge` (chatgpt-bridge), `reel-lab` (reel-lab).
- `D:\ytvideos\engine\tools\mix.py` and `engine3d\...\mix.py` read **`D:\cluade-animations\studio\sfx\wyzowl`**. `night-atlas/tools/trends.py` points back through the junction.
- My memory files (24) name many of these paths.
- The **night-queue watchdog** compares a file snapshot (`baseline_files.json`). Moving files during a night run would trigger a false SECURITY ALERT.
- No Windows Task Scheduler jobs point here.

## 3. Where it breaks ICM (why it feels messy)

1. **No catalog at the root.** A new agent cannot tell which engine is live. Only memory says `insta-animation` is the default.
2. **Engines pile up instead of being retired.** Four Felt Sense engines (`studio`, `insta-animation`, `stick-lab`, `papercraft-lab`) plus `nextword-3d` sit side by side, all at the same level.
3. **Shared material lives inside an old engine.** The shared SFX kit is `studio/sfx`, so the "old" engine can never be archived.
4. **Shared material and per-video work are mixed in the same folders.** For example, `insta-animation` holds the engine, the rules, 3 engine backups and the videos all together.
5. **Several homes per fact.** Felt Sense script rules are in `studio/SCRIPT-PLAYBOOK.md`, `insta-animation/SCRIPT-RULES.md`, `FELT-SENSE-CHANGES_LOG.md`, `insta-animation/memory.md` and my memory.
6. **Backups as folders.** `engine.backup-2026-11-26/28/28b` and `tools.backup-2026-11-26`. Git already keeps that history.
7. **`pipeline.md` is an everything-prompt.** At 897 lines it is far over ICM's ~60-line map and ~8k-tokens-per-step limits.

## 4. Proposed target tree (minimal moves)

Rule I followed: **don't move anything that hard paths point at**, because the path is the contract.
Live folders keep their names. ICM is added through maps and contracts, and only unreferenced items move.

```
D:\cluade-animations\
├─ AGENTS.md            NEW  <60 lines: what this is, which engine is live per channel, where each job goes
├─ CLAUDE.md            NEW  one line: @AGENTS.md
├─ GEMINI.md            NEW  one line: "Read AGENTS.md first."
├─ CONTEXT.md           NEW  the Felt Sense pipeline: stages -> which folder/file does each
│
├─ insta-animation\     LIVE Felt Sense engine (unchanged path)
│   └─ (step 4 later: a CONTEXT.md per stage: script, scenes, build, mix, review)
├─ studio\              unchanged path; marked "frozen engine + home of shared sfx/music"
├─ ytvideos  ->  D:\ytvideos   (junction, unchanged)
├─ brand-channel\       unchanged (already ICM-shaped)
│
├─ content-os\  reel-lab\  ig-sheet\  night-queue\  chatgpt-bridge\     ops (unchanged: scheduled tasks/skills depend on them)
├─ tools\  models\      shared tooling (unchanged)
│
├─ _docs\               NEW  reusable reference docs, moved from the root
│   ├─ pipeline.md                       (later: split into small reference files)
│   ├─ FACELESS_SHORTS_CUSTOMIZATION_GUIDE.md
│   ├─ skill_explainer.md
│   └─ FELT-SENSE-SCRIPT-STUDY.html
├─ _research\           NEW? or keep research\ as is (see Q3)
└─ _archive\            NEW  dead or finished items, never deleted
    ├─ 2026-11_early-builds\  moon-illusion, paper-house, same-gift-different-rules,
    │                         why-everyone-tells-you, you-just-know
    ├─ nextword-3d\           (its README already says frozen)
    ├─ stick-lab\             (if you agree it's done)
    ├─ FOLLOW-UPS.md, FELT-SENSE-UPLOAD-READY.md
    └─ insta-engine-backups\  engine.backup-* + tools.backup-*  (or delete; git has them, see Q4)
```

`TOOLS.md` and `FELT-SENSE-CHANGES_LOG.md` stay at the root for now. Both are live and named in memory.

## 5. Migration map

| # | Old path | New path | Role | Referrers | Risk |
|---|---|---|---|---|---|
| 1 | — | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `CONTEXT.md` | catalog | — | none (new files) |
| 2 | `moon-illusion/`, `paper-house/` | `_archive/2026-11_early-builds/` | dead | none | low |
| 3 | `same-gift-different-rules/`, `why-everyone-tells-you/`, `you-just-know/` | `_archive/2026-11_early-builds/` | finished product | named in studio docs (names only, no paths) | low |
| 4 | `nextword-3d/` | `_archive/nextword-3d/` | dead | 2 notes in insta-animation | low (update the 2 notes) |
| 5 | `pipeline.md`, `FACELESS_SHORTS_…md`, `skill_explainer.md`, `FELT-SENSE-SCRIPT-STUDY.html` | `_docs/` | factory doc | studio/refs4 REPORT (1) | low |
| 6 | `FOLLOW-UPS.md`, `FELT-SENSE-UPLOAD-READY.md` | `_archive/` | dead/stale | none | low (check first that they are really stale) |
| 7 | `demo3_job.log` | `papercraft-lab/` | product | none | none |
| 8 | `insta-animation/engine-lab/*.backup-*` | `_archive/insta-engine-backups/` | dead | none found | low (bigger folders, verify hashes) |
| 9 | `stick-lab/`, `papercraft-lab/` | `_archive/` or stay | experiment | logs only | your call (Q2) |
| — | `studio/`, `insta-animation/`, `content-os/`, `ig-sheet/`, `night-queue/`, `chatgpt-bridge/`, `reel-lab/`, `tools/`, `models/`, `ytvideos` | **stay** | live | hard paths, scheduled tasks, skills | moving these would break 400+ paths |

**How the moves would run** (method step 6): do it in the daytime, never during a night-queue run. Copy, verify file count and hashes, then remove the original. Re-take the night-queue baseline afterwards. Run `links.py` to check every link. Update the affected memory lines in the same change.

## 6. Questions for you

1. **Shared SFX:** later, should `studio/sfx` move to a real `_shared/sfx`? That means editing ~145 paths (insta mix.py, both D:\ytvideos mix.py files, sound.json files) in one change. Or leave it where it is and just document it in AGENTS.md? (My pick: leave it for now.)
2. Are `stick-lab` and `papercraft-lab` finished experiments (archive them) or still active?
3. `research/` holds 14k files, mostly cloned repos. Keep it as is, or split it into notes (keep) and vendor repos (`_vendor/`)?
4. The insta engine backup folders: archive them, or delete them since git has the history? (Deletion only with your explicit yes.)
5. Is `brand-channel` an active third channel, or paused? That decides whether AGENTS.md lists it as live.
