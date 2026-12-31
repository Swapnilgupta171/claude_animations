# 00 · Index: phase → file → rules → template

| Phase (agent step) | Read | Rules prefix | Templates / presets |
|---|---|---|---|
| Plan the passes, critique, iterate | 01 | WF | formats/sound_pass_checklist.md, formats/ab_review_template.md |
| Music / score: find, cut, blend, pace | 02 | MUS | formats/score_blend_template.md |
| Keys and pitch of tonal sounds | 03 | KEY | formats/score_blend_template.md |
| Ambience and silence | 04 | AMB, SIL | formats/layer_map_template.md |
| Foley and sync to picture | 05 | FOL | formats/sfx_cue_sheet_template.csv |
| Stylized SFX vocabulary, choosing sounds | 06 | SFX | formats/sound_vocabulary.json |
| Layering and combos | 07 | LAY | formats/combo_presets.json, formats/sfx_cue_sheet_template.csv |
| Which moments, how much intensity | 08 | ACC | formats/combo_presets.json |
| Space: reverb, buses, filters, crossfades | 09 | SPC | formats/fairlight_foley_bus_reverb.json, formats/layer_map_template.md |
| Transitions and audio match cuts | 10 | TRN | formats/combo_presets.json |
| Mix, levels, loudness, peaks | 11 | MIX | formats/mix_level_presets.json, formats/ab_review_template.md |
| Worked examples / cue maps | 12 | — | formats/sfx_cue_sheet_template.csv |
| Sources, evidence, limits, disagreements | 13 | — | — |

## Sources (ids used everywhere)
| Id | Video | Length | Strength |
|---|---|---|---|
| v1 | Film Editing Pro — How to SOUND DESIGN a Video, Step-By-Step | 17:06 | full workflow on a short film: score → ambience → Foley → reverb bus → creative SD → balance → level guide |
| v2 | Edit With Pal — 3 Types of Match Cuts | 3:51 | audio match cuts (2:00–3:10); its own edit shows whoosh/boom/swell placement |
| v3 | Film Editing Pro — The Art of Stylized Sound Design | 14:19 | the five shapes, combos, sound character, musical pitch/key, music-only vs SD A/B |
| v4 | Christopher Balladarez — How I Sound Design My Cinematic Films | 28:02 | layer vocabulary (pads, risers, hits, whooshes, ambience, silence, Foley), music search, keys, blending scores in Resolve, full cue map, two film breakdowns |

## Chapters of the sources
- **v1:** 00:00 intro · 00:35 three steps · 01:48 critique of pass 1 · 03:40 score · 05:07 ambience · 05:45 SFX · 07:24 mixing + reverb · 08:05 creative SD · 10:16 consistency + dramatic hits · 12:08 balancing intensity · 13:53 final mix · 15:30 conclusion.
- **v2:** 0:00 intro · 0:16 graphic match · 0:58 movement match · 2:00 audio match · 3:10 outro.
- **v3:** 00:00 why · 01:21 what is stylized SD · 01:39 promo music-only · 03:22 shape of sound · 03:52 whooshes · 04:30 hits · 05:11 suckbacks · 05:40 rises · 06:06 drones · 06:50 combos · 07:29 choosing sounds · 08:31 pitch · 09:35 drones in key · 11:52 edit without SD · 12:20 full SD pass · 13:12 SD alone · 13:45 everyday edits.
- **v4:** 0:00 timeline of my sound design · 1:09 struggle · 1:35 pads · 2:44 risers · 3:15 hits · 3:52 whooshes · 4:23 ambience · 4:45 silence · 5:10 Foley · 5:27 music · 5:55 finding music · 7:10 keys · 9:17 blending scores and pace · 22:09 full edit · 23:44 Kilimanjaro · 26:37 Peru intro · 27:46 end.

## Evidence marks
**said** (narration) · **shown** (on screen) · **heard** (Earshot / ffmpeg measurement on decoded YouTube audio) · ***derived*** (computed or summarised by the note-takers/KB, not stated by a presenter). Earshot tags are hints; times, levels, LUFS, true peak, clipping, gaps and sync are measurements. Said "dB" and measured "LUFS" are different scales. Limits: `kb/13`.

## Fast agent recipe (distilled from all four)
1. **Decide style and key moments.** Stylised (whooshes/hits allowed) or naturalistic; one style throughout. List the moments: one climax, a few key moments, subtle ones found by movement and lighting changes. (ACC-02, ACC-03, ACC-06, SFX-22)
2. **Music first.** Temp score in; cut the cue to the picture (start before its tone changes, end-section hit on the key action); or build from pieces of same-key songs cut on bar lines and joined on a hit, faded in, overlapped, never butt-joined; own riser from a same-key song into the climax. No lyrical cue under dialogue — drone lead-in. Structure before levels. (WF-01, MUS-01…MUS-17, KEY-04, WF-05)
3. **Ambience.** Mute everything, give every location a bed (room hum, wind), keep it low (≈12 dB under voice measured). (AMB-01…AMB-05)
4. **Foley.** Every visible action; no repeated samples; apex on the contact frame; substitute or record what is missing; all Foley to one bus with one room reverb. (FOL-01…FOL-06, SPC-01…SPC-03)
5. **Stylized layer by shape.** Landings (hit, boom, bass drop, chord hit) start on the moment; builds (suckback ≈0.4–2 s, rise ≈4–12 s, swell, ticking build) end on it; whooshes sweep moves and movement cuts; drones/pads run under sections in the score's key (booms any key). Titles get chimes + drone. Character must fit picture and music. (SFX-01…SFX-21, LAY-01, KEY-01, KEY-06)
6. **Combos where it matters.** Rise + whoosh + suckback ending on the point, hit starting on it, drone under (measured: rise −4.2 s, whoosh −3.4 s); riser → stacked booms; reverse cymbal into a cut + bass drop on it. One sound per track. (LAY-01…LAY-09, `formats/combo_presets.json`)
7. **Transitions.** Keep sound continuous across hard cuts; incoming shot's sound on the cut (≤1 frame); swell into soft cuts; whoosh on movement cuts; boom on reveals; riser + downbeat hit or a tonal hit on score changes; stop-downs (0.3–2 s) before big entrances; score silence with diegetic sound kept to let a scene breathe. (TRN-01…TRN-10, SIL-01…SIL-06)
8. **Balance.** Strip non-climax accents to the subtle version (cymbal only); full stack only at the climax. Solo the SD: it should play like a complementary music layer. (ACC-03…ACC-08, WF-08)
9. **Mix.** Dialogue loudest; compare the said presets side by side (v1: dialogue ≈−12/−10 dB, SFX −10…−30, score −20…−30; v4: pads −20…−15) and name your meter; ambience/Foley well under voice; check true peak after the final hits (several source mixes clip; keep ≲−1 dBTP, *derived*); level-match any A/B. (MIX-01…MIX-10)
10. **Iterate and play it through.** Re-run the v1 six-problem critique, fix, then play the whole piece once more. (WF-03, WF-04, WF-10)
