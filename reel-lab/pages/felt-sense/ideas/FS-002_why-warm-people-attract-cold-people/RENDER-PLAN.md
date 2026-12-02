# FS-002 render plan (batches of 3)

Started 2026-11-21 15:20 IST. One subagent per reel, three reels at a time. Studio pipeline: `studio/skills/soft-papercut-engine/MAKE-A-VIDEO.md`.

| Batch | Reels | What the agents do | Expected | Watchdog fires |
|---|---|---|---|---|
| 1 | FS-002A1, B1, C1 | Build each angle's **base** project from scratch (script.json + plan.md + scenes.json), then voice → draft/QA → render → publish | ~40 min | +50 min, then every 15 min while running |
| 2 | FS-002A2, B2, C2 | Copy the base project, change only line 0, shot 0, hook_card, cover and title, then re-run voice → draft → render | ~30 min | +35 min, then every 15 min |
| 3 | FS-002A3, B3, C3 | Same as batch 2 | ~30 min | +35 min, then every 15 min |

**Why these times:**
- In FS-001, one reel took about 10-25 min of machine time: voice ~1 min, draft/QA 2-5 min, render 285-562 s, publish ~45 s.
- Batch 1 adds 10-15 min per agent for writing the scenes.
- Three Chrome renders in parallel on 12 cores add about 1.5× contention.
- Renders use a random local port, so parallel runs don't collide.

**Total:** about 1 h 40 min if nothing sticks.

**Watchdog rule:** a reel counts as stuck if its `make.log` or `AGENT-STATUS.md` hasn't changed for 12+ min while its agent is still running, or if its agent ended without a finished `*_voice-only.mp4`.
- Fix: resume with `make.py <project> --from render`, which keeps finished chunks, or rerun the failed step. If that fails, restart that one reel with a fresh agent.
- If it isn't stuck, leave it alone.

**Next batch starts automatically** as soon as all three reels of the current batch have a published `*_voice-only.mp4`.

## Log
- 15:20 batch 1 launched (3 agents: A1, B1, C1). Watchdog set for 16:11.
- 15:36 C1 published (35.0 s, hook 3.54 s, line 10 dropped to fit 35 s). Waiting for A1, B1.
- 15:44 B1 published (34.83 s, hook 3.24 s; QA leftover: signs in S6/S7 touch hair). A1 in final render since 15:41.
- 15:57 A1 published (35.13 s, hook 2.47 s). **Batch 1 done in 37 min** (no stuck reels; 16:11 watchdog cancelled as no longer needed).
- 15:58 batch 2 launched (A2, B2, C2). Watchdog set for 16:34.
- 16:41 watchdog: A2 OK (render 1213 s, publishing). **B2 and C2 stuck**: their capture.mjs/Chrome processes had been hung since 16:11 (B2 render chunk 0, C2 `check`), 30 min with no output. Killed both process trees. B2's render_chunks retried the chunk on its own; C2's check failed cleanly and its agent reruns it. Next watchdog 16:57.
- 16:43 A2 published (35.40 s, hook 2.81 s). B2 rendering again (part 3 of 6); C2 retrying `check`.
- 16:45 **HOLD: the user said not to start batch 3.** Do not launch A3/B3/C3 until the user says so. The watchdog still covers B2/C2.
- 16:46 B2 published (34.37 s, hook 2.75 s). C2 in QA round 2.
- 16:57 watchdog: C2 not stuck. QA passed at 16:55; final render is at part 1 and writing now. Nothing changed. Next watchdog 17:12.
- 17:01 C2 published (34.2 s, hook 2.74 s; S0 is a portrait because lint blocked opening on room). **Batch 2 done in 63 min** (the two hung Chrome processes cost about 30 min). The 17:12 watchdog was cancelled because nothing is running. **Batch 3 is ON HOLD until the user says go.**
- 17:28 the user said go: **batch 3 launched** (A3, B3, C3). Watchdog set for 18:03.
- 17:42 B3 published (34.6 s, hook 2.97 s). C3's status says it is published (34.4 s), report pending. A3 in final render since 17:38.
- 17:43 C3 published (34.4 s, hook 2.71 s, S0 doorway). Waiting on A3.
- 17:46 A3 published (35.01 s; the 13-word hook ran 4.11 s, so it was trimmed to "Cold people find you because you understand.", 2.43 s). **Batch 3 done in 18 min, no stuck reels.** 18:03 watchdog cancelled. **All 9 reels rendered.**
