# Sound Design Knowledge Base — four tutorials, watched and listened to

Built 11 Dec 2026 from four YouTube tutorials on sound design for editors, the same way as `../video-editor-kb`. **Contains only what the videos say, show, or what was measured on their audio.** Every point carries its source video id (v1–v4) and timestamp (mm:ss in that video). Numbers computed from other numbers are marked *derived*; measurements say they are measurements. Where sources differ (e.g. level targets), each source's number is shown side by side; none is picked.

## Sources
| Id | Creator / presenter | Title | Length · fps | Link |
|---|---|---|---|---|
| v1 | Film Editing Pro — Chris MacDonald | How to SOUND DESIGN a Video \| Step-By-Step Tutorial | 17:06 · 24 | https://youtu.be/Wcxw3BPSt3A |
| v2 | Edit With Pal | 3 Types of Match Cuts Every Editor Should Know (sound: only the audio-match-cut part, 2:00–3:10) | 3:51 · 24 | https://youtu.be/vTPo8ifT2oQ |
| v3 | Film Editing Pro — Chris Macdonald | The Art of Stylized Sound Design for Editors | 14:19 · 30 | https://youtu.be/U15mmkAPDdo |
| v4 | Christopher Balladarez | How I Sound Design My Cinematic Films | 28:02 · 23.976 | https://youtu.be/MrDjaN-Fos0 |

## How an AI editing agent should use this
1. Start at `kb/00_INDEX.md`: phase → file → rule prefix → template, plus a 10-step **fast agent recipe**.
2. Load `rules/rules.json` (121 rules). Each rule: `id`, `phase`, `rule`, `why`, `src` (v1–v4), `ts`, `ev` (said / shown / heard), `kb`, optional `also` (other sources) and `derived`. Filter by `phase`: workflow → music → keys → ambience → silence → foley → sfx → layering → accent → space → transition → mix.
3. Open the `kb/` file a rule points to for detail, measurements and examples.
4. Fill the `formats/` templates per project (checklist, cue sheet, layer map, score blend, A/B review) and use the presets (sound vocabulary, combos, mix levels, Fairlight Foley bus).
5. Carry the limits in `kb/13` §5: Earshot tags are hints (times, levels, LUFS, true peak, clipping, gaps and sync are measurements); loudness is measured on decoded YouTube audio; said "dB" ≠ measured LUFS; several source mixes clip (negative examples); A/B demos are not level-matched; "shown" times from the 2-s sheets made on 2026-12-09 can be up to ≈1 s early.

## Folder map
| Path | What it is |
|---|---|
| `kb/00_INDEX.md` | Phase → file → rules → template; source chapters; evidence marks; fast agent recipe |
| `kb/01_workflow_and_passes.md` | Three steps, two-pass critique (six-problem list), music-first, structure before levels, iterate |
| `kb/02_music_and_score_editing.md` | Cutting a cue to the edit, finding music by waveform, pieces not songs, bar cuts, own risers, fades, crossfades, pace, page changes |
| `kb/03_keys_and_pitch.md` | Drones as notes, key matching (Alibi demo + FFT check), same-key songs and tonal SFX, booms in any key |
| `kb/04_ambience_atmosphere_silence.md` | Ambience under every location, measured bed levels, silence of score, stop-downs measured in all four videos |
| `kb/05_foley_and_sync.md` | Cover every action, variety, apex + markers, substitution, desk/location recording, measured Foley level, cut-sync table |
| `kb/06_sfx_vocabulary_and_shapes.md` | Whoosh, hit, boom/bass drop, suckback/reverse, rise, drone, pad, chimes, tonal one-shots: shape, use, placement, measurements; choosing sounds |
| `kb/07_layering_and_combos.md` | The v3 combo with measured offsets, similar-tone layering, two-element stacks, multi-layer score transitions |
| `kb/08_accenting_and_intensity.md` | The abstract not the obvious, finding moments, not every moment, overload vs subtle vs climax (measured), consistency |
| `kb/09_space_reverb_buses_filters.md` | Foley bus reverb in Fairlight (routing + values on screen), measured dry vs wet, low-pass, reverb tails, crossfade |
| `kb/10_transitions_and_audio_match_cuts.md` | v2 audio match cuts (said + measured), whoosh/boom/swell on cuts, transitions between music sections |
| `kb/11_mixing_levels_and_loudness.md` | Said level targets side by side, measured relative levels, loudness of every example, clipping, A/B bias |
| `kb/12_case_studies_and_cue_maps.md` | Overtime pass 1→2, Soulmate promo, v4 cold open, v4 full-edit cue map, Kilimanjaro ending, Peru intro |
| `kb/13_references_and_evidence_limits.md` | Sources, films, libraries, gear, pipeline, limits, unverified items, disagreements kept |
| `rules/rules.json` | Machine-readable rules (121) |
| `formats/sound_pass_checklist.md` | Pass-by-pass checklist with rule ids + the v1 six-problem critique table |
| `formats/sfx_cue_sheet_template.csv` | One row per sound: anchor, role, shape, key, track, start/end relative to the anchor, fades, level, meter, rule ids |
| `formats/layer_map_template.md` | Track/bus layouts from v1, v3, v4 + a blank project map |
| `formats/score_blend_template.md` | Music search log, piece plan, tonal layer, single-cue plan |
| `formats/ab_review_template.md` | Measure → level-match → listen (source checks) → verdict |
| `formats/sound_vocabulary.json` | Every sound type: shape, job, placement, key sensitivity, uses with timestamps, measurements, rules |
| `formats/combo_presets.json` | Ready stacks with offsets relative to the anchor (measured where available) |
| `formats/mix_level_presets.json` | Each source's said levels side by side + measured relative levels, finished-piece loudness, peak guidance |
| `formats/fairlight_foley_bus_reverb.json` | v1 Fairlight routing and reverb insert as read off the screen, plus measured effect |
| `analysis/vN/` | Per-video notes (`NOTES.md`; v4 `NOTES_A.md` + `NOTES_B.md`), Earshot runs `earshot/*.txt|.json`, `shots.csv`, `frame_metrics.csv`, keyframes `frames/`, `sheets/`, 2-s stills `timed/` + `timed_sheets/`, `checks/` full-res stills, Whisper `transcript.txt|.json`, YouTube subs `yt_subs_clean.txt` (v1, v2), `audio16k.wav`, `audio48k.wav` |
| `source/vN/` | The downloaded video, `video.info.json`, subtitles where available, download logs |
| `tools/` | Pipeline scripts (below) |
| `memory.md` | Project capsule and log |

## Re-run the pipeline on another video
From `D:\cluade-animations\sound-design-kb` (Git Bash). Put the download in `source/vN/`:
```bash
python -m yt_dlp --js-runtimes node -f "bv*[height<=720][ext=mp4]+ba[ext=m4a]" -o "source/vN/video.%(ext)s" --write-info-json --write-auto-subs --sub-langs "en.*" <URL>
```
(If subtitles hit HTTP 429, re-download without `--write-auto-subs`; Whisper covers speech.)

Then the whole extraction in one go:
```bash
bash tools/process_video.sh vN
```
It runs, in order:
| Step | Script | Interpreter | Output in `analysis/vN/` |
|---|---|---|---|
| Audio | ffmpeg | — | `audio16k.wav` (mono 16 kHz, for Whisper), `audio48k.wav` (stereo 48 kHz, for listening) |
| YouTube subs | `tools/vtt_clean.py <vtt> <out>` | system python | `yt_subs_clean.txt` (only if a .vtt exists) |
| Every frame + shots | `tools/analyze_shots.py <video> <dir>` | `../video-editor-kb/tools/venv/Scripts/python.exe` | `frame_metrics.csv`, `shots.csv` |
| Keyframes + chapter sheets | `tools/keyframes_and_sheets.py <video> <dir> <info.json>` | same venv | `frames/`, `sheets/` |
| A still every 2 s + 4×4 sheets | `tools/timed_sheets.py <video> <dir> 2` | same venv | `timed/t_hh-mm-ss.jpg`, `timed_sheets/` (fixed: `fps=1/N:round=down`, labels now exact; sheets made on 2026-12-09 read ≈1 s early) |
| Whisper transcript | `tools/transcribe.py <audio16k.wav> <dir>/transcript` | `~/.faceless-shorts/venv/Scripts/python.exe` (faster-whisper, small.en, CPU int8) | `transcript.txt` (`[hh:mm:ss] text`), `transcript.json` |

Listening with Earshot (not in the script; run per chapter or demo window):
```bash
export EARSHOT_HOME="D:\cluade-animations\tools\models\earshot"   # never let it cache on C:
"D:/cluade-animations/tools/earshot/Scripts/earshot.exe" timeline source/vN/video.mp4 --from <s> --to <s> --detail high --out analysis/vN/earshot/<name>.json > analysis/vN/earshot/<name>.txt
```
(`--video <file>` takes picture cuts from another file when analysing a wav; `--cues "1.5,3.2,…"` checks sync against your own cue times; `--threads N` limits CPU.) It reports sections, events with peak dBFS and "over bed" dB, integrated / short-term / momentary LUFS, true peak and clipped runs, LRA, gaps, beat grid, and sync of audio onsets to picture cuts (with chance levels). Treat its CLAP/AST tags as hints. `earshot sheet` needs matplotlib + pillow, which are not installed in the Earshot venv (ask before adding packages). For whole-window loudness, `ffmpeg -i analysis/vN/audio48k.wav -af ebur128=peak=true -f null -` is the cross-check used in the notes.

Then watch (stills + transcript + Earshot) into `analysis/vN/NOTES.md` and merge into `kb/`, `rules/rules.json` and `formats/` following this README's conventions.
