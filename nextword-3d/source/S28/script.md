# S28-dashcam-dont-slow-down: script (30-45 s)
> Batch `2026-11-22-outdoor-1` (memory: `videos/shorts/_batches/2026-11-22-outdoor-1/memory.md`). Plan: concept A in
> `docs/plans/2026-11-22-outdoor-batch-1.md` (storyboard + retention additions). Persona P2 outdoorsman.
> Pattern (rules.md W5): hook 0-3 s → proof (the fact) → RULE 1/2/3 stamps → a rule broken / the threat closer →
> one 0.5 s scare cut at ~80 % → a calm, quotable twist line → end question.
> Narrator: **calm ranger voice** (the user, 2026-11-22). Plain, short sentences, simple English. No AI-assistant sign-off.

**Headline (top of screen):** IF YOUR *DASH CAM RECORDS SOMEONE RUNNING BESIDE THE TRUCK… *DON'T SLOW DOWN
**Anchor (text only, 0-2 s, 0 spoken words):** LOGGING ROAD · OREGON · 2:47 AM
**Points to (related video):** none
**Kokoro am_onyx x0.95 · 118 words · estimated ~43 s** (2.74 words/s incl. pauses, S10's measured pace)
**Device:** dash cam (fisheye, timestamp, GPS speed, REC dot, LOCK icon). Needs the new device-screen scene (batch memory, open 1).

## The fact (rules.md S7)
- **A dash cam records in a loop and only locks (saves) a clip when its G-sensor feels an impact.** Nexar: when the G-sensor
  triggers, the current file is "immediately locked", flagged as an event file and kept out of the loop overwrite. Nextbase: the
  file "would become protected automatically" so auto-delete won't overwrite it. Sources:
  https://www.getnexar.com/blog/g-sensor-dash-cam-impact-detection-explained and https://nextbase.co.uk/g-sensor-feature/
  (search results 2026-11-22; open and confirm before upload). Vendor pages; the behaviour is the same across brands, details vary.
- Spoken as "a dash cam only saves a clip when something hits the truck" (simplified: some cams also lock by hand).

## Why it can work
- P2 drives logging roads at night; a dash cam is normal in his truck. The device's real limit (it saves only on impact) is the scare.
- The fact is planted at line 3 and paid off at lines 13-14: one beep heard, **eleven** clips locked = it touched the truck eleven
  times and you never felt it. Rewatch detail: a faint handprint is already on the passenger glass in the first frame.
- Signature sound: the "clip locked" beep. You hear it once (line 11); the menu says eleven.
- Someone you love: your brother, asleep (S2). Threat closes in 3 steps (S3): edge of the headlights → rear wheel in the
  side mirror → hand flat on the passenger glass. False relief at line 10. Clock: dash cam timestamp 02:47 → 02:51 (S4).

## Script
| # | Line | Picture | Note |
|---|---|---|---|
| 0 | If your dash cam records someone running beside the truck, don't slow down. | dash cam view: empty logging road in the headlights, 52 MPH, 02:47:13; a pale running shape at the right edge of the frame. Faint handprint on the passenger glass (rewatch plant) | hook (the title, word for word) · anchor 0-2 s |
| 1 | Fifty-five miles an hour. It's still keeping up. | speed overlay 52 → 55 MPH; the shape stays level, legs a blur | threat step 1 |
| 2 | Your brother is asleep in the passenger seat. | cab interior pictogram: brother asleep against the window, label **BROTHER** | S2 |
| 3 | A dash cam only saves a clip when something hits the truck. | dash cam menu: LOOP REC · G-SENSOR: HIGH · LOCKED CLIPS: 0 | the fact (proof) · plant |
| 4 | Rule one. Don't slow down. | stamp **RULE 1 · DON'T SLOW DOWN** over the speed overlay | |
| 5 | Under fifty, it reaches the doors. | top-down pictogram: truck + the figure, a dashed line from it to the doors at "50" | |
| 6 | Rule two. Don't look at the passenger window. | stamp **RULE 2 · DON'T LOOK RIGHT** | |
| 7 | Every time you look, it gets closer. | side mirror: the figure now level with the rear wheel | threat step 2 · clock 02:49 |
| 8 | Rule three. Don't wake him. | stamp **RULE 3 · DON'T WAKE HIM**; brother stirs | |
| 9 | If he sees it, it knows which door to open. | close on the passenger door handle, red outline | |
| 10 | The mirror is empty. The road is empty. | mirror empty; road empty; speed back to 55 | **false relief** · hush |
| 11 | Then the dash cam beeps. | REC dot turns into a LOCK icon, one beep (signature sound) | |
| 12 | You turn your head. Your foot comes off the gas. | speed 55 → 40 (red); you look right; a hand flat on the passenger glass. **SCARE CUT 0.5 s** on "gas": the face at the window, lit red by the brake lights | threat step 3 · scare at ~83 % (word 98/118) · clock 02:51 |
| 13 | Locked clips. Eleven. | dash cam menu: LOCKED CLIPS: **11** (red), eleven thumbnails, each one a hand on the truck | twist |
| 14 | You only heard one beep. | back to the first frame: the handprint on the glass, highlighted | calm, quotable last line (callback) |
| 15 | Would you have slowed down? | still frame, text on screen | end question (comments) |

## Narration only (for the voice)

If your dash cam records someone running beside the truck, don't slow down.
Fifty-five miles an hour. It's still keeping up.
Your brother is asleep in the passenger seat.
A dash cam only saves a clip when something hits the truck.
Rule one. Don't slow down.
Under fifty, it reaches the doors.
Rule two. Don't look at the passenger window.
Every time you look, it gets closer.
Rule three. Don't wake him.
If he sees it, it knows which door to open.
The mirror is empty. The road is empty.
Then the dash cam beeps.
You turn your head. Your foot comes off the gas.
Locked clips. Eleven.
You only heard one beep.
Would you have slowed down?

Words: 118

## Tracks
- threat (blue → red): shape (line 0), keeping up (1), doors (5), closer (7), beeps (11), gas (12), eleven (13)
- clock: 02:47 (line 0), 02:49 (line 7), 02:51 danger (line 12); the dash cam timestamp is the clock, always on screen
- speed (device HUD): 52 → 55 (line 1) → 55 (line 10) → 40 red (line 12)
- beds + sfx: see **Sound plan** below
- sfx: one "clip locked" beep (line 11), a soft palm thump on glass at the scare
- one scare cut (line 12, "gas"); a face only in the scare cut

## Sound plan (checked against every kit on 2026-11-22)
Kits: **L** = `assets/sound-library` (mix.py cue names) · **K** = Wyzowl CC0 kit, cue `kit:<id>` · **NA** = `night-atlas/sounds/` (Pixabay downloads, not wired into Next Word's mix.py yet).
| When | Sound | Kit / file | Note |
|---|---|---|---|
| whole Short | music bed | L `music2` (02-tension-beat), 1.05 | ducks under the voice |
| whole Short | truck cabin / road hum | **gap**: L `engine` is a sports-car rev (wrong). Try it at rate 0.6 + low-pass, or the synth `drone` only | best fix: one download, "truck interior driving ambience" |
| line 0-1 | feet running on gravel, low, panned right | L `steps_run` (13-running-footsteps) | concrete steps: keep quiet so it reads as "outside the truck" |
| line 3 | dash cam menu blips | K `kit:digital-blip-subtle` | one per menu line |
| line 4/6/8 | rule stamps | engine `rule` / `rule_red` (as S23) | |
| line 10 | false relief | hush (beds drop) | silence does the work |
| line 11 | **signature: "clip locked" beep** | K `kit:notification-alert-soft` (warm double note) | the only beep the viewer hears |
| line 12 | palm thump on the glass | K `kit:impact-heavy-soft` | right before the scare |
| line 12 scare | scare hit | L `boom` (20-cinematic-boom-hit) | |
| line 13 | eleven thumbnails pop in | K `kit:digital-blip-clear` ×11, fast | each one a "lock" |
| line 14-15 | heartbeat under the end | L `heart` (19-heartbeat), low | |

## Open / check at the draft
- Length: estimated ~43 s. If over 45 s, cut "miles an hour" (line 1) and "in the passenger seat" → "beside you" (line 2).
- Kokoro: check "fifty-five" and "dash cam" sound natural; "Locked clips. Eleven." needs a real pause between the two.
- Ranger sign-off: not chosen yet; if the user picks one, it goes after line 15 (see batch memory). Watch the 45 s cap.
