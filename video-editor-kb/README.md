# Video Editor Knowledge Base — Dan Mace, "How to Master the Art of Filmmaking"

Source: https://youtu.be/XlYWZRf_IKM · Dan Mace · published 14 Apr 2024 · 2 h 49 min 28 s · 23.976 fps · 1280×720 copy analysed.
Built 7 Dec 2026. **Contains only what the video says or shows.** Every point has the timestamp where it appears, so you can check it.
Where a number is computed from his words (not said directly), it is marked *derived* or *interpretation*.

## How an AI editing agent should use this
1. Load `rules/rules.json` (80 rules, each with phase, why, timestamp and a link to the detail file). Filter by `phase` for the step you're on.
2. For detail and examples, open the `kb/` file the rule points to.
3. Fill the `formats/` templates per project (logline, hook, two-pager, edit log, shot list, review notes) and apply the presets (export, audio mix, timeline colours, folder and bin structures).
4. Use `analysis/` as ground truth about how this video itself is cut (shot list, camera movement, pacing per chapter, keyframes).

## Folder map
| Path | What it is |
|---|---|
| `kb/00_INDEX.md` | Filmmaking phases → which file to read |
| `kb/01_idea_and_concept.md` | Where ideas come from, the 4-question filter, reference banks |
| `kb/02_logline_title_thumbnail_hook.md` | Logline formula, title/thumbnail/first-line link, hook formulas |
| `kb/03_story_and_scripting.md` | 4 story ingredients, 3 acts, story devices (singular, honey pots, comic relief, storybook ending) |
| `kb/04_preproduction_planning.md` | Budget, research, fixer, release forms, 3+1 day schedule, gear list, gear bay |
| `kb/05_music.md` | Music = 40%, diegetic scoring, motif + four chords, stems, crescendo build |
| `kb/06_camera_settings_and_data.md` | fps, S-Log3, shutter, ND, WB, native ISO, file naming, 3-drive backup |
| `kb/07_camera_position_coverage_and_movement.md` | Interview setup, eyeline X, coverage list, follows, match cuts, no-gimbal rule, ethics |
| `kb/08_field_production_and_logging.md` | Edit logs, day-by-day shoot, turning problems into story |
| `kb/09_edit_project_setup_and_workflow.md` | Drive folders, bins, interview pipeline, selects → scenes → master, colour coding, reviews |
| `kb/10_edit_structure_pacing_and_cuts.md` | 0–7 s / 7–30 s / 30–90 s formula, beat map of the 10:03 film, fast/space pacing, cut types |
| `kb/11_sound_design_and_mix.md` | Mix order and levels, SFX devices |
| `kb/12_color_grade.md` | LUT → contrast + saturation |
| `kb/13_animation_graphics_export_upload.md` | Paper animation rules, bleed in/out, export preset, QC |
| `kb/14_visual_analysis_of_this_video.md` | Measured: 2,709 shots, shot lengths, cut rate per chapter, movement mix, keyframe sheets, what's on screen |
| `kb/15_references.md` | People, films, books, tools named |
| `formats/` | Templates and presets (md / csv / json / txt) |
| `rules/rules.json` | Machine-readable rules |
| `analysis/checks/` | Full-resolution frames of key screens (Premiere panels, export settings, whiteboards, folder trees) used to verify the numbers |
| `analysis/` | transcript (Whisper `transcript.txt/.json` + cleaned YouTube subs `yt_subs_clean.txt`), `shots.csv`, `frame_metrics.csv` (every frame), `frames/` (one keyframe per shot), `sheets/` (contact sheets per chapter) |
| `source/` | The video, YouTube info JSON and subtitles |
| `tools/` | Scripts used (re-runnable on any other video): `transcribe.py`, `analyze_shots.py`, `keyframes_and_sheets.py`, `vtt_clean.py` |

## Re-run on another video
```powershell
python -m yt_dlp --js-runtimes node -f "bv*[height<=720][ext=mp4]+ba[ext=m4a]" -o "source/video.%(ext)s" --write-info-json --write-auto-subs --sub-langs "en.*" <URL>
```
```powershell
tools\venv\Scripts\python.exe tools\analyze_shots.py source\video.mp4 analysis
```
```powershell
tools\venv\Scripts\python.exe tools\keyframes_and_sheets.py source\video.mp4 analysis source\video.info.json
```
Transcription needs the faster-whisper venv: `~\.faceless-shorts\venv\Scripts\python.exe tools\transcribe.py <16 kHz wav> analysis\transcript`.
