# 13 · References, evidence and limits

## 1. Sources
| Id | Creator / presenter | Title | Length · fps | Link | Notes file |
|---|---|---|---|---|---|
| v1 | Film Editing Pro — Chris MacDonald (Lead Trainer) | How to SOUND DESIGN a Video, Step-By-Step Tutorial | 17:06 · 24 | https://youtu.be/Wcxw3BPSt3A | `analysis/v1/NOTES.md` |
| v2 | Edit With Pal | 3 Types of Match Cuts Every Editor Should Know (pub. 2 Jun 2026) | 3:51 · 24 | https://youtu.be/vTPo8ifT2oQ | `analysis/v2/NOTES.md` |
| v3 | Film Editing Pro — Chris Macdonald | The Art of Stylized Sound Design for Editors | 14:19 · 30 | https://youtu.be/U15mmkAPDdo | `analysis/v3/NOTES.md` |
| v4 | Christopher Balladarez | How I Sound Design My Cinematic Films | 28:02 · 23.976 | https://youtu.be/MrDjaN-Fos0 | `analysis/v4/NOTES_A.md` (0:00–9:17), `NOTES_B.md` (9:17–end) |

## 2. Films, shows and productions named or shown
- v1: "Overtime" (Craig D. Foster; Metro Screen and Journey in the Dark) — the film designed; Alien (Ridley Scott, 1979) — ambience; Hot Fuzz (Edgar Wright, 2007) — comedic whooshes.
- v2: Everything Everywhere All at Once, Lawrence of Arabia, Titanic, Better Call Saul, Psycho, Stranger Things, Pirates of the Caribbean, Forrest Gump.
- v3: "Soulmate" promo (actress Mandeep Dhillon, MobLand), The Odyssey (trailer), Sherlock Holmes: A Game of Shadows, Spider-Man: Brand New Day, Weapons, Crime 101, The Strangers: Chapter 1 (2024).
- v4: his own films — Peru "Killa Expeditions", Kilimanjaro Summit film, Antarctica, Socotra, "The Lioness" BTS.

## 3. Libraries, tools and gear
| Item | Source | Use |
|---|---|---|
| Artlist.io SFX | v1 05:48–06:58 | stock search ("computer keyboard typing", pruning shears) |
| Alibi Music | v3 09:36–11:42 | music + SFX search by Key and Mood; Track Details show key; key-suffixed drone files |
| Musicbed | v4 5:38–9:13 | music; genre filter, waveform thumbnails, key/BPM chips, Similar Songs; 14-day trial plug |
| Multiply Sound — Chapters Collection | v4 16:50–17:04 | tonal SFX in every key |
| Ocular Sounds collections (Complete Ambiences / Whooshes) | v4 file names | ambience and whoosh files |
| DaVinci Resolve (Fairlight mixer; Studio 21 Edit page, Inspector) | v1 07:52–08:04; v4 throughout | bus routing + reverb; volume, crossfade, AULowpass |
| Adobe Premiere Pro | v3 | timelines, project bins |
| Shure SM7B + MOTU interface | v1 07:04–07:22 | desk Foley recording |
| Film Editing Pro "Sound Design Mastery" (lesson 2 realistic SD, lesson 3 good vs bad SD) | v3 00:56–01:02 | not in this KB (not watched) |
| filmeditingpro.com/freetraining | v1 16:10–16:46 | plug |

## 4. How the evidence was produced (pipeline; re-run steps in README)
- Every frame measured (`frame_metrics.csv`, `shots.csv`), keyframe per shot + contact sheets, a still every 2 s (`timed/`, `timed_sheets/`), full-resolution checks (`checks/`).
- Speech: Whisper (`transcript.txt/.json`, faster-whisper) for all four, plus cleaned YouTube captions (`yt_subs_clean.txt`) where available. **v1's Whisper transcript is complete (0:00–16:44)**; v1 NOTES used the captions for speech times and Whisper agrees within about 1–4 s. Whisper corrections applied in this KB: the reverse impact is on the "**de-stapling** moment" (v1 08:48); the subtle fix is "leaving only the **cymbal suck**" (v1 13:12); the reverb before/after is said 07:37–07:48.
- Listening: Earshot `timeline --detail high` per chapter / demo window (`analysis/vN/earshot/*.txt|.json`), plus ffmpeg ebur128 and the note-takers' own RMS/FFT scripts (`analysis/v4/earshot/A_spectral.py`, `A_fine.py`, `B_onsets.py`; v3 FFT pitch checks).

## 5. Known limits — carry these when acting
1. **Earshot event tags are hints** (CLAP/AST guesses; right kind ≈1 in 4 on mixed material; most "events" under narration are speech syllables). **Times, levels, LUFS, true peak, clipping, gaps and cut-sync offsets are measurements.**
2. **Loudness is measured on decoded YouTube audio** (lossy AAC), usually with the presenter's voice or bed in the mix; true-peak values are decode values.
3. **Timed-sheet labels made on 2026-12-09 read ≈1 s early** (the picture is ≈1 s later than the label). v4 part A times were corrected with exact ffmpeg stills; "shown" times in v1, v2, v3 and v4 part B that came from 2-s sheets may be up to ≈1 s early. `tools/timed_sheets.py` is now fixed (`fps=1/N:round=down`).
4. **Several source mixes clip** (v1 second pass, box hit, climax; v2 intro and montage; v3 intro and combo) — use them as negative examples for peaks.
5. **Cut-sync figures** are near chance in most tutorial windows (presenter cuts, screen recordings); only the windows marked above chance in 05 §7 are evidence.
6. **A/B demos are not level-matched** (v1 +6 dB, v3 +3 LU); "better" includes "louder".
7. **Unit mismatch:** said "dB" (unnamed meter or clip gain) vs measured LUFS/dBTP.
8. **Not covered by any source:** EQ settings (v4 shows a flat EQ only), compression/limiting, panning/surround, ducking values, dialogue editing/cleanup, a delivery loudness target, mono/headphone checks.
9. Unverified items: v3's word "broms"; v3 pitch-song first notes (G, D, E); Spider-Man hit count; v1 reverb preset final choice ("Small Theatre" seen once); v4 "emotional riser" file name (`05 C… verthrow`); v4 Peru "silence" not detected; v4 Musicbed key filter not shown; Fixation strings' key not said; v4 timeline colour meanings differ between timelines (no fixed colour code).

## 6. Disagreements kept as-is
| Point | Side A | Side B |
|---|---|---|
| v1 dialogue level | said −12 dB | graphic line at −10 |
| v1 second pass "works much better" | narrator | cut-sync not better (30 % vs 42 %, both near chance); clips at +1.0 dBTP against its own rule |
| v1 climax boom "on the cut" | narration/graphic | 0 % of cuts on a strong accent (title card is not a cut in `shots.csv`) |
| v3 "accents on graphics" (music-only) | narrator | not confirmable from audio |
| v3 metal vs airy whoosh | narrator: different character | same peak/centroid measured; only length and mood tag differ |
| v4 pads "−20 / −15 dB" | said (unit unstated) | pad-only bed −21 LUFS short-term (consistent order, different unit) |
| v4 "silence" | said as contrast | measured silence of *score*: hooves continue, only ≈1.5 s near-silence |
| v4 Peru "fade in, silence" | said | no ≥0.3 s gap detected |
| Level targets across sources | v1: dialogue −12/−10, SFX −10…−30, score −20…−30 | v4: pads −20…−15; score clip −3.8 shown |
