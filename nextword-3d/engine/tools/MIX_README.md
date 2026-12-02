# mix.py - sound mixer
1. Run from nextword-3d\: `python -I engine/tools/mix.py engine/src/videos/S28/sound.json engine/public/S28/mix_v2.wav` (needs numpy + ffmpeg; scipy NOT required, filters are FFT Butterworth).
2. Output: 48 kHz stereo 16-bit wav, mastered to master_lufs (default -14, ffmpeg loudnorm 2-pass, TP -1 dBTP, alimiter fallback). Stems (pre-master, float) go beside it: `<out>_stem_{voice,beds,music,drone,sfx}.wav`.
3. Top level: `duration`, `voice` (falls back to engine/public/S28/narration.wav), `master_lufs`, `intensity` [[t,0-1]], `perspective` [[t,name]] (dashcam, interior, exterior_front|flank|side|wide), optional `silence` [[a,b]].
4. `beds.engine` (mph keyframes, `decel` "a-b"), `beds.wind` (file), `beds.music` (file + `what` text parsed for start/rise/out/in windows), `beds.drone`.
5. Cue fields: `t`, `file` ("L:" sound-library, "W:" wyzowl; `pick` for a whole category), `until`/`loop_until`, `gain_db` (peak-relative), `pan` (-1..1), `what` (parsed: "Pitch up N %", "muffled in X (LP N kHz)", "+N dB at T", "slowing", "high-passed copy").
6. `synth`: "beep 1.8 kHz 60 ms x1", "riser ... 200->900 Hz ... ends at T", "N short blips 1.4 kHz, 80 ms apart".
7. `jumpscare`: list of layers (tire-screech is cut to 0.6 s, pitched up 40 %, plus reversed tail); summed, peak-normalised, then `gain_db`.
8. Notes: "FALSE RELIEF ... until X" silences sfx/music/drone; "SILENCE GAP 0.23 s" ducks all non-voice -30 dB; "only ... engine (-24 dB)" trims beds late.
9. Used library files are copied into nextword-3d\sfx\ (L\, W\, SOURCES.txt, CREDITS.txt); bed levels are relative to CONT_REF_DB in mix.py.
10. Music ducks 6 dB under voice (80 ms attack / 300 ms release sidechain).
