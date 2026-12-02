# S28-dashcam-dont-slow-down: visual direction (stage 4)
> Script: `script.md` (approved 2026-11-22, 118 words, ~43 s). Batch: `videos/shorts/_batches/2026-11-22-outdoor-1/`.
> Rules: a new literal symbol every 2-2.5 s on the spoken word · still camera, hard cuts at sentence ends · empty stage ·
> red = threat · labels on people · callback at the end · one 0.5 s scare cut · content in y 500-1240 (V9).
> **ENGINE NEEDED** rows use the proposed `device` (preset `dashcam`) and `outdoor` (set `cab`) scenes: `_batches/2026-11-22-outdoor-1/engine-needed.md`.

## Look
- Scenes: `device:dashcam` (ENGINE NEEDED), `outdoor:cab` (ENGINE NEEDED), existing `symbol`, rule `tag` stamps, `scare`, `flashback`.
- The dash cam is the frame of the video: 9 of 18 shots are through it. The cab shots are the only "outside the device" view.
- Threat track (6 steps): shape 0 · keeping up 1 · doors 5 · closer 7 · beep 11 · gas 12 (max). Never falls (S3); the false relief is in the picture, not the track.
- Clock (dash cam timestamp = the clock chip): 02:47 line 0 · 02:49 line 7 · 02:51 danger line 12.

## Shot list
| # | Line | Spoken words (on) | Picture (the symbol) | Scene + key params | Faces | Camera | Look | Sound |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | "If your dash cam…" | night road in the headlights, 52 MPH, REC, 02:47:13; faint handprint on the passenger glass (plant) | `device` dashcam `speed:52` `ts:"02:47:13"` `handprint:true` · anchor text LOGGING ROAD · OREGON · 2:47 AM | — | still (fisheye) | none | bed music2 in, engine hum |
| 2 | 0 | "…running" | a pale running figure at the right edge, level with the truck | dashcam `figure:{appear:{on:"running"}, x:"edge"}` | — | still | — | steps_run low, panned R |
| 3 | 1 | "Fifty-five" | speed 52 → 55, the figure stays level | dashcam `speed:[{on:"Fifty-five",v:55}]` | — | still | — | |
| 4 | 2 | "brother" | cab: brother asleep against the window, label BROTHER; you driving | `outdoor` cab `labels:[BROTHER]` | brother: calm (asleep) · you: worry | still | — | |
| 5 | 3 | "saves a clip" | dash cam menu page: LOOP REC · G-SENSOR: HIGH · LOCKED CLIPS: 0 | dashcam `page:"menu"` `locked:0` | — | still | — | kit:digital-blip-subtle per row |
| 6 | 4 | "Rule one" | stamp RULE 1 · DON'T SLOW DOWN over the speed number | dashcam + `tag:{s:"RULE 1", sub:"DON'T SLOW DOWN", on:"Rule"}` | — | still | — | rule |
| 7 | 5 | "Under fifty" | top-down truck pictogram; dashed red line from the figure to the doors at "50" | `outdoor` cab `view:"top"` `line:{on:"fifty"}` | — | still | — | |
| 8 | 6 | "Rule two" | stamp RULE 2 · DON'T LOOK RIGHT; your eyes forward | `outdoor` cab + `tag` | you: fear | still | — | rule |
| 9 | 7 | "closer" | side mirror close: the figure now level with the rear wheel | `outdoor` cab `view:"mirror"` `figure:{x:"wheel"}` | — | still | — | heart in, low |
| 10 | 8 | "Rule three" | stamp RULE 3 · DON'T WAKE HIM; the brother stirs | `outdoor` cab + `tag`; brother `moods:[{on:"wake",mood:"calm"}]` stir pose | brother: calm → stirs | still | — | rule |
| 11 | 9 | "which door" | close on the passenger door handle, red outline | `outdoor` cab `view:"door"` `red:{on:"door"}` | — | still | threat_red (amount: threat) | |
| 12 | 10 | "The mirror is empty" | mirror: empty | cab mirror `figure:false` · `hush:true` | — | still | — | hush |
| 13 | 10 | "The road is empty" | dash cam: empty road, 55 MPH | dashcam `figure:false` | — | still | — | hush |
| 14 | 11 | "beeps" | REC dot turns into a LOCK icon | dashcam `lock:{on:"beeps"}` | — | still | — | kit:notification-alert-soft (signature) |
| 15 | 12 | "turn your head" → "gas" | speed 55 → 40 red; a hand flat on the passenger glass; **SCARE 0.5 s on "gas"**: the face at the window, lit red | dashcam `speed:[{on:"gas",v:40,red:true}]` `hand:{on:"head"}` + `scare:{on:"gas", who:"it", mood:"grin", light:"red"}` | you: terror (in the cab beat) | still | — | kit:impact-heavy-soft on "head"; scare boom |
| 16 | 13 | "Eleven" | menu: LOCKED CLIPS: 11 (red); eleven thumbnails pop in, each a hand on the truck | dashcam `page:"menu"` `locked:{on:"Eleven",to:11}` `thumbs:11` | — | still | — | kit:digital-blip-clear ×11 |
| 17 | 14 | "one beep" | callback: shot 1 again, the handprint highlighted red | `flashback` `refs:[1]` + hud `label` "02:47" on the print | — | still | memory (it already happened) | heart low |
| 18 | 15 | "slowed down?" | still frame of the empty road, the question as text | dashcam `figure:false` · `noHud` off | — | still | memory out | hush, end |

## Look plan (`docs/foundation/07-looks.md`)
- Base look: none (the dash cam preset draws its own fisheye/grain). Per-shot: `threat_red` (shot 11, threat amount), `memory` (shots 17-18: the callback). 2 looks (V17 ok).

## Sound plan
- Full cue list in `script.md` "Sound plan". Silence on purpose: shots 12-13 (false relief) and 18.

## Open
- ENGINE NEEDED: `device` dashcam preset (shots 1-3, 5-6, 13-16, 18), `outdoor` cab set incl. top view, mirror and door close (4, 7-12).
- Until then nothing here can be built. With the engine done, shot 1's handprint must be faint enough that first-time viewers miss it.
