# A/B review template (version vs version)

Why: every A/B in the sources is louder on the "better" side (v1 second pass ≈+6 dB, v3 SD version ≈+3 LU, v3 matched-key drone +0.7 LU — measured, `kb/11` §5). Louder tends to sound better, so this template level-matches before judging (MIX-08, *derived*). The listening checks come from the sources.

Project: ______  A = ______  B = ______  Same section in/out: ______

## 1. Measure both (same window)
| | A | B |
|---|---|---|
| Integrated LUFS | | |
| Loudest short-term LUFS | | |
| True peak dBTP | | |
| Clipped runs | | |
| LRA LU | | |
| Cut sync: % of cuts with an onset ≤1 frame (and the chance level) | | |
Earshot: `earshot timeline <file> --from S --to E --detail high` (tags are hints; LUFS, true peak, clipping, gaps and sync are measurements). Or `ffmpeg -i <file> -af ebur128=peak=true -f null -`.

## 2. Level-match
Gain B (or A) until the integrated LUFS match (no source gives a tolerance); then listen.

## 3. Listen (source checks)
- [ ] Score matches the edit (hits and dips on the picture) — v1 03:41–04:48
- [ ] No dead/quiet sections; ambience under every location — v1 02:49–03:21
- [ ] Variety: no repeated samples — v1 02:58–03:10
- [ ] Foley sits in the room (not dry) — v1 03:17–03:30
- [ ] Creative SD carries the abstract (emotion, camera moves) — v1 08:05–08:30
- [ ] Not every moment accented; only the climax at full intensity — v1 12:08–13:55
- [ ] Style consistent — v1 11:13–11:21
- [ ] Sound character fits picture and music; tonal sounds in key — v3 07:29–11:51
- [ ] SD soloed (music + dialogue muted) reads like a complementary music layer — v3 13:10–13:39
- [ ] Song blends seamless (same key, no gaps) — v4 7:08–12:04
- [ ] No peaks above 0 dB — v1 14:09–14:12

## 4. Verdict
| Check | A | B | Note |
|---|---|---|---|
| Level-matched preference | | | |
| Peaks safe | | | |
| Keep | | | |
