# 11 · Mixing, levels and loudness (rules prefix MIX)

Said level targets side by side, then the measured loudness of every example. Preset: `formats/mix_level_presets.json`. Marks: **said / shown / heard (measured) / *derived***.

**Read first — units.** The presenters say "dB" on unnamed "audio meters" or clip gain; Earshot/ffmpeg measure **LUFS** (loudness) and **dBTP** (true peak) on the **decoded YouTube audio** of the tutorial, usually with the presenter's voice or music bed mixed in. They are different scales: a said "−20 dB" and a measured "−21 LUFS" are not the same claim. Nothing here gives a LUFS delivery target: **no source states one**.

## 1. Said targets, side by side (no source picked over another)
| Layer | v1 Film Editing Pro (said 14:09–14:34; graphic 14:06–14:34) | v4 Balladarez | v3 | v2 |
|---|---|---|---|---|
| Peaks | "make sure nothing peaks"; graphic: "nothing above 0 dB, clipping is bad" | — | — | — |
| Dialogue | **around −12 dB** (said); graphic line at **−10** ("a good place for typical dialogue") | — (host voice measured −14.5 LUFS) | — | — |
| SFX | **−10 to −30 dB** "depending on what they are" (said and graphic) | — | — | — |
| Score / music | **−20 to −30 dB** (said and graphic) | main score clip **Volume −3.8** in Inspector (shown 20:30, unexplained) | — | — |
| Pads | — | **"around −20 dB and −15 dB"**, never overpower visuals or story (said 2:16–2:22) | — | — |
| Ambience | "lower the volume… to a suitable level", no number (said 05:38–05:46) | no number | — | — |
| Foley | no number | no number | — | — |
| Vocal improv layer | — | "very low" (said 26:03) | — | — |
| Crossfade | — | 0 dB, 5.2 s (shown 20:22) | — | — |
| Ducking | none given | none given | none given | measured: none |
- v1 meter graphic scale (still `analysis/v1/checks/t_001434.jpg`): ticks 0, −5, −10, −16, −20, −30, −40, −50; red 0 to ≈−10, yellow −10 to ≈−20, green below. Meter type (peak/RMS/LUFS) and software not stated. Dialogue is "one of the loudest things" so people can follow the story (said 14:12–14:22).
- v4 works "really loud" while building structure and sets levels afterwards (said 12:44–12:57).
- Related, outside this KB's sources: `../video-editor-kb/formats/audio_mix_levels.json` (Dan Mace: vocals −9 to −12 dB, music ≈−20 dB, ducking −24 dB).

## 2. Measured relative levels (what the finished examples actually do)
| Relationship | Measured | Where |
|---|---|---|
| Ambience under voice | ambience alone −26 LUFS vs voice −14 LUFS (≈12 dB under) | v4 4:29–4:41 |
| Foley alone | −27 LUFS vs −11 to −14 around it | v4 5:19.55–5:27 |
| Pad stack alone | −21 LUFS short-term (≈8 dB below voiced parts) | v4 2:31–2:38.65 |
| Host voice, no music | −14.5 LUFS integrated (−14.7 in another stretch) | v4 5:27–5:55, 1:09–1:35 |
| Presenter voice in talking sections | ≈−16 LUFS short-term; chapters −14.9 to −17.4 integrated | v1 |
| Narration over music bed | −13 to −15 LUFS; un-narrated −17 | v2 |
| Voice sections | −14 to −17 LUFS | v3 |
| Drone alone (lead-in) | −24.5 / −23.8 LUFS mean; with music −15.2 / −14.4 | v3 10:29–11:24 |
| Combo section | −19 LUFS (3 LU under the voice-over) | v3 7:22.85–7:29 |
| End-card sting | −22 LUFS vs voice −15/−16 | v3 14:11.9–14:19 |
| Closing piano | −32 LUFS (≈18 LU under the rest) | v2 3:45–3:51 |
| Music bed under VO vs alone | −16 to −20 LUFS under VO; −8 to −12 when playing alone | v4 B §4.1 |

## 3. Loudness of every analysed example
| Example | Integrated | True peak | LRA | Loudest short-term | Note |
|---|---|---|---|---|---|
| v1 first pass (1:50–2:35) | −21.4 LUFS | −0.6 dBTP | 8.7 | −16.3 | no clipping |
| v1 second pass (14:36–15:31) | −15.6 | **+1.0, 24 clipped runs** | 11.3–12.1 | −12.3 | clips — contradicts its own "nothing above 0" slide |
| v1 Foley before/after (7:37–7:50) | −15.4 | −1.4 | 6.6 | — | |
| v1 titles + chimes (8:40–9:05) | −15.4 | −1.0 | 5.5 | — | |
| v1 whooshes (9:10–9:46) | −15.0 | −0.3 | 4.5 | −13.5 | |
| v1 box hit (9:54–10:08) | −14.9 | **+1.0** | 16.1 | −14.2 | widest LRA |
| v1 bone crunch (10:24–10:40) | −15.8 | −1.1 | 9.7 | — | |
| v1 sundown (11:48–12:02) | −15.2 | 0.0 | 7.3 | −12.5 | |
| v1 overloaded (12:20–12:36) | — | 0.0 | 8.8 | **−11.4** | momentary −7.2 |
| v1 subtle (13:07–13:24) | −15.3 | −0.5 | 6.0 | −14.1 | |
| v1 climax (13:22–13:55) | −15.5 | **+0.8, 2 runs** | 12.7 | −13.7 | |
| v2 intro + picture matches (0:00–2:00) | −13.5 | **+0.8, 49 runs** | 7.2 | −11.1 | clips on impacts |
| v2 audio-match montage (1:58–3:10) | −14.9 | **+0.1, 2 runs** | 9.9 | — | clip at train cut 2:34.51 |
| v2 outro (3:08–3:51) | −14.0 | −0.3 | 6.4 | — | |
| v3 music-only promo (2:12–2:34; 12:00–12:19.5) | momentary mean −17.3 / −17.1 | — | — | max momentary −13.2 | with dialogue |
| v3 promo with SD (12:41–13:00.5) | momentary mean **−14.1** | window −0.7 | — | max momentary −10.7; window short-term −12.1 | +3 LU vs music-only |
| v3 SD stem alone (13:19–13:34) | momentary mean −16.4 | — | — | −12.2 | |
| v3 per-chapter windows | −14.8 to −17.1 | −2.1 to **+0.2** (clips 0:02.18, 1:45.65; +0.2 in combo) | 3.4–7.7 | — | |
| v4 cold open (0:00–1:09) | −13.4 | −0.3 | 10.1 | −9.3 | |
| v4 part A chapters | −11.9 to −16.6 | −0.3 to −1.5 | 2.4–19.0 | — | no clipping |
| v4 walkthrough ranges 9:17–22:09 | −12.7 to −16.2 | −0.3 to −1.5 | 5.9–10.7 | — | voice + playback |
| **v4 full edit (22:09–23:44)** | **−12.0** | −0.8 | 9.3 | **−8.3** | finished stylised score+SFX piece |
| v4 Kilimanjaro breakdown | −14.7 / −14.3 | −1.4 / −1.3 | 5.8 / 5.9 | −10.8 | |
| v4 Peru intro (26:37–27:46) | −13.0 | −0.5 | 6.0 | −9.3 | |
(Sources: `analysis/v1/NOTES.md` §4, `analysis/v2/NOTES.md` §3, `analysis/v3/NOTES.md` B0/B13/B14, `analysis/v4/NOTES_A.md` §4, `NOTES_B.md` §4.)

## 4. Clipping — negative examples
Source mixes that exceed 0 dBTP on the decoded audio: v1 second pass (+1.0, 24 runs), v1 box hit (+1.0), v1 climax (+0.8), v2 intro (+0.8, 49 runs), v2 montage (+0.1), v3 intro (+0.2, 5 runs), v3 1:45.65 (+0.1), v3 combo window (+0.2). Every clip happens on stacked hits/booms. v4 never exceeds −0.3 dBTP. *Derived* (note-takers' recommendation, not said by any presenter): check true peak after the final hits and keep it at or below about −1 dBTP; v4's whole video sits −0.3 to −1.5 dBTP.

## 5. A/B comparisons are not level-matched (measured)
- v1: second pass ≈6 dB louder than the first (−15.6 vs −21.4 LUFS).
- v3: SD version +3.0 to +3.2 LU louder (momentary mean) than music-only; not mentioned in narration.
- v3: matched-key drone +0.7–0.8 LU louder than mismatched.
Louder usually sounds "better", so *derived*: level-match versions before judging (see `formats/ab_review_template.md`).

## 6. Mix order (said)
v1: get score, dialogue and SFX playing at the correct levels relative to each other once "the pieces are there but the levels are all over the place" (said 13:54–14:08). v4: structure first, levels later (said 12:44–12:57). Dialogue is the loudest layer (v1 14:12–14:22).
