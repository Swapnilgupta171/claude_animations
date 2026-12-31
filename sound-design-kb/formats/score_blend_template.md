# Score search + blend template

For building a score from several library songs and tonal SFX (v4 method, with v1/v3 cue-cutting). Rule ids → `rules/rules.json`; detail → `kb/02`, `kb/03`.

## 1. Search log
| # | Library | Filters used (genre / mood / key) | Song | Artist | Key | BPM | Waveform read (slow build? clean ending? climax where?) | End scrubbed? | Keep? |
|---|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | | |
| 2 | | | | | | | | | |
| 3 | | | | | | | | | |
Method: filter genre (v4 used Ambient + Cinematic) or key + mood (v3 used Key: D flat + Badass) → read waveform thumbnails before listening → scrub to the end → song page key/BPM → Similar Songs for more in the same key (MUS-08, KEY-04). Note BPM even though neither source discusses it (v4's two A-minor songs were 124 and 60 BPM).

**Sequence key:** ______ (all songs and tonal SFX must share it; booms exempt — KEY-05, KEY-06)

## 2. Piece plan (use pieces, not whole songs — MUS-07)
| Piece | Song | Source in/out | Timeline in/out | Role (intro / build / riser / climax / breather / ending) | Join type (bar cut on hit / fade-in / crossfade 0 dB ≈5.2 s / overlap) | Fade in | Fade out |
|---|---|---|---|---|---|---|---|
| P1 | | | | | | | |
| P2 | | | | | | | |
| P3 | | | | | | | |
| P4 | | | | | | | |
Checks: cut on bar lines and drop the next piece on a hit (MUS-10) · repeat/drop a bar to change pace (MUS-11) · fade in incoming songs (MUS-12) · overlap, no butt-joins, no digital silence (MUS-14) · own riser from a same-key song ending at the climax (MUS-09) · structure before levels (WF-05).

## 3. Tonal layer (after the structure — WF-06)
| Moment (timeline) | Element (riser / boom stack / swoosh hit / swell / trill / ticking build / pad / vocal improv) | File | Key | Peaks or starts at | Fade | FX (reverb tail / low-pass) |
|---|---|---|---|---|---|---|
| | | | | | | |
| | | | | | | |
Checks: risers peak on the next section's downbeat, booms on it (TRN-07, LAY-09) · page changes get a tonal hit or are smoothed and A/B'd with and without the fade (TRN-08, MUS-16) · vocal improv / textures very low (SFX-21) · low-pass passages return to full band on a hit (SPC-05).

## 4. For a single stock cue instead (v1)
| Section | Cue in/out | Why this section (before tone change / final hit) | Lands on picture at |
|---|---|---|---|
| Opening | | | |
| Big moment | | | |
Checks: start before the tone changes, end section's final hit on the action, similar-sounding join (MUS-01…MUS-03); beatless/drone cues are easiest (MUS-04); no lyrical cue under dialogue, use a drone lead-in (MUS-17).
