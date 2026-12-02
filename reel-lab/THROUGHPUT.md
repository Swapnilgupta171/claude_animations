# Reel output per hour

How many finished reels we produce per hour of working time. Every batch is logged from real timestamps (project start → published `*_voice-only.mp4`). Add a row after every batch.

## Current numbers (updated 2026-11-22 18:20 IST)

| Measure | Value | Based on |
|---|---|---|
| **Output, 3 agents in parallel** | **≈ 4.5 reels / hour** | FS-002: 9 reels in 119 active min |
| **Output, one session rendering one at a time** | **≈ 3.9 reels / hour end to end; 5.3 / hour in the render queue** | FS-004: 9 reels, 15:56 → 18:15 |
| Best batch so far | 10 reels / hour | FS-002 batch 3 (variants only, no hangs) |
| Worst batch so far | 2.9 reels / hour | FS-002 batch 2 (two Chrome hangs cost ~30 min) |
| Average time for one reel, start to published | ≈ 29 min (bases ≈ 24 min, variants ≈ 32 min with hangs, ≈ 14 min without) | FS-002, 9 reels |
| Planning a full concept (3 angles × 3 hooks, research, scripts, docs) | ≈ 30-40 min | FS-004 |
| **A whole concept, idea → 9 published reels** | **≈ 2.3-3 hours** (FS-004: 2 h 20 min) | FS-002 / FS-004 |

`page.json` says `renders_per_day: 6`. The real capacity is much higher: about 4 reels an hour, so 6 reels is roughly 1.5 hours of machine time.

## Batch log

| Date | Batch | Reels | How | Start → end | Active min | Reels / hr | Notes |
|---|---|---|---|---|---|---|---|
| 2026-11-21 | FS-002 batch 1 | A1, B1, C1 (bases) | 3 agents in parallel | 15:20 → 15:57 | 37 | 4.9 | Bases include writing scenes; no hangs |
| 2026-11-21 | FS-002 batch 2 | A2, B2, C2 | 3 agents in parallel | 15:58 → 17:01 | 63 | 2.9 | Two Chrome processes hung for ~30 min |
| 2026-11-21 | FS-002 batch 3 | A3, B3, C3 | 3 agents in parallel | 17:28 → 17:46 | 18 | 10.0 | Variants only, clean run |
| 2026-11-21 | **FS-002 total** | 9 | | 15:20 → 17:46 (27 min on hold excluded) | 119 | **4.5** | |
| 2026-11-22 | **FS-004 total** | 9 | one session; writing + voice in parallel, renders one at a time | 15:56 → 18:15 (planning to last publish) | 139 | **3.9** | Includes concept planning (~5 min), a mid-batch music change, 3 Chrome crashes, 2 lint re-dos and 1 re-render. Render queue alone: 16:33 → 18:15 = 9 reels in 102 min (5.3/hr), clean stretches 1 reel / 9 min (6.7/hr) |

## Per-reel log

| Reel | Type | Start | Published | Minutes | QA | Length |
|---|---|---|---|---|---|---|
| FS-002A1 | base | 15:21 | 15:57 | 36 | OK | 35.1 s |
| FS-002B1 | base | 15:21 | 15:43 | 22 | 1 leftover | 34.8 s |
| FS-002C1 | base | 15:22 | 15:36 | 14 | OK | 35.0 s |
| FS-002A2 | variant | 16:00 | 16:42 | 42 | OK | 35.4 s |
| FS-002B2 | variant | 16:00 | 16:46 | 46 | OK (Chrome hang) | 34.4 s |
| FS-002C2 | variant | 16:00 | 17:01 | 61 | OK (Chrome hang) | 34.2 s |
| FS-002A3 | variant | 17:29 | 17:46 | 17 | OK | 35.0 s |
| FS-002B3 | variant | 17:30 | 17:42 | 12 | OK | 34.6 s |
| FS-002C3 | variant | 17:29 | 17:42 | 13 | OK | 34.4 s |
| FS-004A1 | base | 16:00 | 16:33 | 33 (incl. a failed parallel draft) | 1 leftover, fixed, re-render queued | 35.5 s |
| FS-004B1 | base | 16:00 (final render queue 16:33) | 16:51 | 18 in queue (re-voiced to fit 35 s) | OK | ~35 s |
| FS-004C1 | base | 16:00 (final render queue 16:51) | 16:58 | 7 in queue | OK | ~35 s |
| FS-004A2 | variant | 16:58 | 17:07 | 9 | OK | ~36 s |
| FS-004B2 | variant | 17:07 | 17:16 | 9 (incl. re-voice) | OK | ~35 s |
| FS-004C2 | variant | 17:16 | 18:02 | 46 (lint block + new S0 + one Chrome crash) | OK | ~35 s |
| FS-004A3 | variant | 17:16 | 17:25 | 9 | OK | ~35 s |
| FS-004B3 | variant | 17:25 | 17:36 | 11 (+2 min QA re-check 18:12) | OK | 35.4 s |
| FS-004C3 | variant | 18:02 | 18:10 | 8 (after lint fix) | OK | 36.5 s |

## Where the time goes (one reel)

| Step | Typical time | Notes |
|---|---|---|
| Write script.json + scenes.json | 10-15 min | Bases only; variants copy the base |
| Voice | ~80 s | Can run in parallel safely |
| Draft + QA + contact sheet | 3-5 min per round, up to 2 rounds | Uses Chrome; more than 2 at once tends to hang |
| Final render | 4.5-20 min | Chunked; resumes after a crash |
| Publish | ~1 min | |

**What limits output:** Chrome. Voice and writing parallelise well, but three Chrome renders at once hung twice (FS-002 batch 2, FS-004 first drafts). The safe pattern seems to be: write and voice everything in parallel, then render 1-2 at a time.
