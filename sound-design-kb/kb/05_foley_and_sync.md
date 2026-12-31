# 05 · Foley and sync to picture (rules prefix FOL)

Sources v1, v4 (sync measurements from all four). Marks: **said / shown / heard / *derived***.

## 1. Cover everything you see (v1)
- "We should be able to hear everything we see" (said v1 00:50–01:00).
- Be thorough: once some sounds are in, sections without them become "very very obvious" (said v1 06:34–06:42; first-pass fault "silent sections", 03:10–03:21).
- In the example: blinds, the watch, knocks on the door were added (said v1 06:42–06:47).

## 2. Variety: never the same sample for every repeat (v1)
- First-pass fault: one keystroke sound for every letter, one pen sound for every stroke (said v1 02:58–03:10).
- Fix (said v1 06:00–06:23; shown 06:10–06:22): take **one ~10 s typing clip** with many slightly different keystrokes, **cut it into single keystrokes, use each once**, line each up to the on-screen key press.
- Library search shown: Artlist "computer keyboard typing" variants (Mid Distance, Close Up, Brief, Hard) (shown v1 06:00–06:08).

## 3. Line up the apex, use markers (v1)
- Slide (shown v1 06:24–06:34; Whisper 06:27–06:30): editing with **waveforms visible** is vital when lining up the **apex** of a sound effect to the edit; **add markers** to make it easier.
- No frame/sample offsets are stated in v1.

## 4. When the sound doesn't exist (v1)
- Staple remover not in stock libraries → **a similar sound: metal on metal, scissors** (said v1 06:47–07:00; Artlist pruning-shears results shown 06:52–06:58).
- **Record Foley at your desk straight into the timeline** while watching the edit; procedure varies per NLE; performance need not be perfect — chop it afterwards (said v1 07:00–07:25). Gear shown 07:04–07:22: notebook + pen, Shure SM7B, XLR into a MOTU interface.
- Recorded Foley is studio-dry → it needs room reverb (see 09).

## 5. Foley in v4
- Foley "can fall in line with… ambience, but Foley makes physical actions feel believable and close" (said v4 5:09–5:20). Examples shown 5:14–5:26: shoe laces, tent flap, fire/logs, van door, footsteps on wet sand.
- **Record on location with the mic**; using what you captured saves a lot of time versus designing in post (said v4 5:27–5:36). His timelines keep camera-original audio clips (`.MXF`, `.MOV`, `.MP4` names on audio tracks, shown 0:10, 4:16, 26:57).
- **Heard (measured):** the voice-free Foley sequence 5:19.55–5:27.00 is **−27 LUFS**, with **gaps of 0.65–2.05 s** between events; events: tent zip 5:20.05 (+32.6 dB over the floor, 1.4 kHz), thud 5:21.02, steps on wood 5:21.2–5:21.7 (~1 kHz), knock 5:24.00 (+43.8 dB, 62 ms), grass steps 5:25.3–5:25.9 (2.2 kHz); mostly 1–3 kHz, RMS −25 to −49 dBFS. Foley is quiet and sparse, with real gaps, against −11 to −14 LUFS for the voice/score around it (*derived*) (`analysis/v4/earshot/A_08_foley_0510-0527.txt`).
- Silence-of-score example keeps hooves/footsteps going (+21.6 dB hits at 4:52.18–4:52.73) (v4 4:49–4:54.7, heard).

## 6. Heard: dry vs reverbed Foley (v1) → details in 09
Dry keystrokes 7:42.2–7:44.4: 27–48 ms clicks with near-digital silence between (33 % of 10 ms frames below −90 dBFS, median −52 dBFS). With reverb 7:46.0–7:49.1: longer events (63–116 ms), floor filled (0 % below −90, median −38 dBFS).

## 7. Sync of sound to picture cuts — measured across the videos
Earshot "sync": share of picture cuts with an audio onset within 1 frame (and within 100 ms), against the chance level for that window. Only clearly-above-chance numbers mean anything; screen-recorded tutorial windows say little about the demo's own picture.
| Video / window | Cuts | ≤1 frame (chance) | ≤100 ms | Median offset | Reading |
|---|---|---|---|---|---|
| v4 cold open 0:00–1:09 | 41 | **68 %** (26 %) | 93 % | 22 ms | cut to the music: 58 % on beat grid (chance 24 %), 15 % on strong accents (chance 3 %) |
| v2 audio-match montage 1:58–3:10 | 29 | **66 %** (55 %) | 83 % | 25 ms | incoming shot's sound starts on the cut; swell-carried cuts have the strong sound 130–200 ms after |
| v2 intro + matches 0:00–2:00 | 75 | 55 % (51 %) | 88 % | 34 ms | whooshes on cuts +7 to +74 ms |
| v1 sundown accent 11:48–12:02 | 7 | **71 %** (44 %) | 100 % | 24 ms | reverse cymbal into the cut + hit on it (small sample) |
| v1 whoosh run 9:10–9:46 | 27 | 48 % (39 %) | 78 % | 39 ms | weakly above chance |
| v4 Peru intro 27:08–27:13 | — | 4 hits within ±30 ms of film cuts | — | — | hits on cuts |
| v1 first vs second pass | 52 / 69 | 42 % (32 %) / 30 % (33 %) | 67 % / 54 % | 42 / 46 ms | second pass not better aligned (dense sustained bed); measure limit |
| v2 outro | 27 | 33 % (52 %) | 82 % | — | loose |
- *Derived* takeaway: in the tightly-cut examples, sounds that mark a cut start **within one frame (≈42 ms at 24 fps) of it**, median offsets 22–25 ms. Swell-type entries (risers, reverse cymbals) put their *peak/end* on the cut and the strong onset can land 100–200 ms after (v2 2:22.79, 2:26.50, 2:34.29).
- No presenter gives a frame offset. v1 says "line up the apex"; v4 lines the riser end to the hit start by the playhead (shown v4 3:54–3:57).

## 8. Agreement / difference
- v1 and v4 agree Foley makes actions believable; v1 adds variety, apex alignment, substitution and desk recording; v4 prefers location recording.
- Neither gives a Foley level in dB. Measured: v4 Foley alone −27 LUFS; v1 gives SFX "−10 to −30 dB" on meters (see 11).
