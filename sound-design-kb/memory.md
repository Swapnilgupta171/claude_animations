# sound-design-kb · memory capsule

**What:** a sound-design knowledge base for an AI editing agent, built from 4 YouTube videos the same way as `../video-editor-kb` (Dan Mace course): every point timestamped, nothing invented.

**User's request (2026-12-09):** "watch the following videos 30-60fps … about sound editing, take their knowledge and create a similar knowledge folder like video-editor-kb, named sound design." Later: "use earshot skill to listen to audio if needed, deploy sonnet or opus subagent if needed" and "use earshot to understand and note properly, take time if needed."

## Sources
| Id | Video | Length / fps | Link |
|---|---|---|---|
| v1 | Film Editing Pro — How to SOUND DESIGN a Video, Step-By-Step | 17:06 · 24 | https://youtu.be/Wcxw3BPSt3A |
| v2 | Edit With Pal — 3 Types of Match Cuts Every Editor Should Know | 3:51 · 24 | https://youtu.be/vTPo8ifT2oQ |
| v3 | Film Editing Pro — The Art of Stylized Sound Design for Editors | 14:19 · 30 | https://youtu.be/U15mmkAPDdo |
| v4 | Christopher Balladarez — How I Sound Design My Cinematic Films | 28:02 · 24 | https://youtu.be/MrDjaN-Fos0 |

## Method
- `tools/process_video.sh vN`: audio wavs, every-frame metrics + shots (`analyze_shots.py`), keyframes + contact sheets, a frame every 2 s (`timed_sheets.py`), Whisper transcript.
- Per-video watching (frames + transcript + Earshot listening) → `analysis/vN/NOTES.md`. v1, v3, v4 by Sonnet agents; v2 by the main session.
- Earshot = `../tools/earshot/Scripts/earshot.exe` with `EARSHOT_HOME=D:\cluade-animations\tools\models\earshot` (never cache on C:).
- Then merge into `kb/` topic files, `rules/rules.json`, `formats/`, README.

## Log
- 2026-12-09 12:10 started; downloads hit a subtitle 429 (re-downloaded without subs; Whisper covers it).
- 2026-12-09 ~12:15–20:49 laptop slept; v4 download failed and was re-run. v1–v3 extraction done; v4 extracting.
- 2026-12-09 21:30 all 4 extracted. v2 NOTES.md done (main session, Earshot over the whole video). Sonnet agents watching v1, v3, v4 part A (0–9:17), v4 part B (9:17–end) with Earshot `timeline --detail high` per chapter.
- 2026-12-09 ~22:30 all four agents stopped (5-hour usage limit). Their background Earshot queues finished anyway (v4 A all chapters, v4 B all chunks, v1 24 runs, v3 15 runs).
- 2026-12-11 20:35 agents resumed to finish NOTES (v1 NOTES.md, v3 NOTES.md, v4 NOTES_A.md + NOTES_B.md). Then: merge into kb/.
- Known: `earshot sheet` needs matplotlib + pillow, not in the Earshot venv (not installed; ask the user before adding packages).
- 2026-12-11 merge done: kb/00–13 (index + fast agent recipe, 13 topic files), rules/rules.json (121 rules, src+ts+ev+kb each), formats/ (9: pass checklist, SFX cue sheet csv, layer map, score blend, A/B review, sound_vocabulary.json, combo_presets.json, mix_level_presets.json, fairlight_foley_bus_reverb.json), README with pipeline re-run. v1 Whisper transcript is complete (0:00–16:44): used to fix 'de-stapling' (8:48), 'cymbal suck' (13:12) and the reverb before/after timing; the NOTES caveat about it is not carried. analysis/ notes untouched.
