# Night queue

Overnight research / experiment / testing runs, done after the Claude usage limit resets (~2:30 AM)(- the fetch of reels should be done using the CONTENT-OS folder present in claude - animation folder ).

## How it works
- **Evening:** write tasks in `tonight.md` (template inside).
- **2:45 AM:** the scheduled task "Night queue" (Claude desktop app → Scheduled) reads `tonight.md`, does each `[ ]` task in order, and writes output to `results/YYYY-MM-DD/`.
- **Morning:** open `results/YYYY-MM-DD/MORNING.md` first: what was done, what failed and why, what needs your decision.
- Finished tasks get moved from `tonight.md` into `done.md` with a link to their results, so `tonight.md` only holds what is left.

## Pieces
- `WORKER.md` — the full procedure both scheduled tasks follow (heartbeat, models, bridge use, hard rules, morning outputs). Edit this to change how the night run behaves.
- Scheduled task **Night queue** (~2:45–3:00 AM): the main worker.
- Scheduled task **Night queue watchdog** (every 10 min, 3:00–10:59 AM): reads `results/<date>/heartbeat.log`. No progress 30 min → diagnoses; +10 min → writes `control/SKIP_T<n>`; ~55 min → stops the main run and takes over the remaining tasks. Also runs a file-safety check each time and spot-checks quality every 30 min.
- `tools/snapshot.py` — baseline/compare of every file in the workspace, proving nothing was deleted or changed.
- Morning outputs in `results/<date>/`: `MORNING.md`, `NIGHT-REPORT.html`, `DECISIONS.md`, `SAFETY-CHECK.md`, `watchdog.log`, one folder per task.

## Rules the night run follows
- Never posts, publishes, sends messages, commits/pushes git, buys anything, or deletes files.
- Never edits original project files unless the task's "Allowed" line says so; otherwise it works on copies inside the results folder.
- Reads the relevant project's `memory.md` / `MEMORY.md` before working on it.
- If the usage limit runs out mid-run, unfinished tasks stay `[ ]` and appear in MORNING.md as "not reached".

## Laptop checklist (each night)
- Claude desktop app open (minimized is fine).
- Charger plugged in; lid open (or lid action = "Do nothing").
- Windows Settings → System → Power → "Sleep when plugged in" = Never.

## Changing it
- Run time: edit the task in the app (Scheduled → Night queue → Edit), or ask Claude.
- Run it now to test: Scheduled → Night queue → Run now.

