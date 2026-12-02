# One-take direction for Felt Sense (lab)

Lab folder for testing the Next Word 3D "one camera" direction on Felt Sense reels.
The **Soft Paper Cut look is unchanged**: same scenes, people, palettes, symbols and captions.
Only the **direction** changes: how the camera moves and how one picture becomes the next.
`studio/` is never edited. Files were copied from there and every experiment runs here.

## What the new short taught us (nextword-3d, S28 + reference reels)
- The reference reels have about **1 hard cut per video**. The other edits are 3-6 frame dissolves, used only when the place or time changes.
- One camera **travels from subject to subject** and **lands on the spoken word**. Push-in is the default move (53 %).
- The camera moves **77 %** of the time and is almost never fully still. Its speed peaks at **40 %** of each move, then settles slowly.
- The camera gives a small hit on the sound accents.

## What Felt Sense does today (studio kit 3)
- One picture per line, which is good and stays.
- Every scene change is a visible **edit**: a paper `sheet` slides in, or `leaves` or an `iris` covers the switch.
  The result reads as nine separate cards, one after another.
- Moves are eased in and out (cubic), so the camera often rests at each end of a move. `rest` moves hold almost still.

## What the lab engine adds (`engine-lab/`, switched on with `"direction": "take"` in scenes.json)
| Piece | What it does | Where |
|---|---|---|
| `through` | The camera rushes into the old subject's screen spot. A dissolve of about 4 frames hides the switch, and the camera comes out of the new subject. It reads as one push. This is the default when the place changes. | main.js, spec.js |
| `travel` | The two places sit as neighbouring cards on one long paper strip. The camera slides along the strip past a cut-paper gutter. It is used when the chapter changes (a new place or time). | main.js |
| `dissolve` | A 0.2 s blend. It breaks up a run of three `through` transitions so they don't become a tic. | main.js |
| same place twice | No cut: the next shot's camera starts exactly where the last one ended. | direct.js |
| ease `e40` | Speed peaks at 40 % of the move and settles slowly, like a human operator. | direct.js |
| creep | +1.4 %/s of zoom, so even a "hold" keeps sliding in (never frozen). | direct.js |
| kicks | A 3 % breath-in of the lens on every `key` beat word. | main.js |
| role moves | `rest` is banned. Each role prefers push-ins that land on the word (`snap`/`reveal` for the hook, `watch`/`follow` for feel, and so on). | direct.js |

A cheaper model writes nothing new: the scenes.json is the same as before plus `"direction": "take"`.

## How to use both modes (proposal)
| Reel type | Mode | Why |
|---|---|---|
| **Story reels**: one person and one moment ("You rewrote the email four times…"), Two Hearts, You Just Know | **take** | The viewer follows *her* through connected places, like the Next Word reference. That builds retention through continuity. |
| **List or idea reels**: "3 signs…", fact-heavy, symbol-heavy (cards, scales, pinboard) | **classic (sheet)** | Each item is its own card, and the paper sheet works as a "next point" punctuation. |
| **Hybrid** (recommended default to test next) | `take` for hook → feel → cost, then one `travel` into the fact chapter, then `take` again for help → warm | The chapter change is the one visible edit, just as the reference saves its rare edit for a mood switch. |

Rules carried over:
- **Cut every 3-5 s** still holds, but in take mode a "new picture" is a new *framing reached by the camera*, not a cut. Every line still gets its own subject.
- Keep the calm ending: the last shot is still `open` into the warm palette, entered with a soft dissolve, never a rush.

## Test 1 (2026-11-24): "Four Rewrites, Then Sorry" (fs-004c3), same audio, re-directed
- `projects/A_baseline`: the published studio version (8 visible paper edits: 6 sheets, 2 leaves).
- `projects/B_oneshot`: the take version. It has **0 sheet or leaf edits**: 5 push-throughs, 2 strip travels and 1 short dissolve. QA OK.
  One change was needed: shot 7 got `"move": "withdraw"`, because the creep pushed the card list onto her face.
- `review/compare_A_vs_B.mp4`: side by side.

## Test 2 (2026-11-24): C_world, a built ENVIRONMENT instead of cards
The user's feedback on B: the effects felt unnecessary and uneven. What they liked was the zoom-in at about 5 s, where the camera travels inside one place to land on her on "ask".
The real gap is the environment around the subject. So C drops the push-throughs, kicks and creep, and builds a place instead.
- **`office` world** (scenes.js, 2900 px wide, three bays), left to right:
  - A pinboard wall, where the raise / project / help cards pin up.
  - Her desk, with a window onto a night city.
  - The manager behind a glass wall with blinds, with an open door gap.
- **Environment does the storytelling.** The laptop shows a readable email:
  - It is typed and deleted four times, then "Sorry!" is added.
  - It goes soft and pale, then becomes "Sorry to bother you, just checking in :)".
  - In the morning a clear email is typed and "Sent".
  - On "ask", she gets up and walks to his door.
- **Depth.** The city behind the window slides slower (0.55). A pillar and big leaves slide faster (1.35). Hanging lamps run along one ceiling.
- **One camera, `"direction": "world"`.** shot.path lists stops, and each stop lands on a word (the e40 ease). Between stops the camera only creeps very gently. There are no kicks.
  The only edits are two slow felt dissolves, into and out of the childhood memory.
- **Structure.** Three shots instead of nine: office (lines 0-5, one 18 s take), the memory, and office again (lines 7-9, one 13 s take).
  QA's "shot too long" warning is expected here: the camera still reaches a new framing on every line.

## Test 3 (2026-11-24): D_home, a second world (re-directs social-hangover-v2)
**`home` world** (scenes.js, 3000 px). The places in it, left to right:
- An entry with the front door, which opens on the night rain. A wet coat hangs on its hook.
- The living room:
  - a big window where days and nights pass, and rooftops that turn into houses by day
  - a sofa with her on it, and a floor lamp
  - a side table with tea and the phone
- A kitchen with a kettle and dishes piling in the sink.

**The phone carries the story:**
- last night's party photo
- the worried messages ("you ok??", "you went so quiet", "did we do something?")
- a search that finds "Overstimulation"
- face down for "nobody to read"
- "I had fun. I just need a day." sent, then the reply "take your time"

**Shots:** home (lines 0-5, one take), then the party as a flashback in two short shots (lines 6 and 7, dissolve in), then home in the morning (lines 8-12, one take that ends in a slow pull back).
**New beats:** front_door, days_pass, msgs, search, dishes_pile, lamp_on, kettle_on, phone_flip, phone_back, reply.
**Compare:** `review/compare_hangover_vs_D.mp4`.

**Hook (v2, the user picked "phone battery"):**
- A hook card ("FUN NIGHT. / SORE BODY.") is on screen from frame 0.
- A big battery on her phone drains from 100 % to 2 % by "aches" while the camera holds. On "aches" the camera pushes in on her as she slumps. The status-bar battery stays red at 2 % through the night scenes.
- **Callback:** in the morning take the phone charges to full on "proof".
- New beats: `battery_drain`, `show_photo`, `charge_full`.
- Renders: `review/D_home_v1.mp4` (no hook) and `D_home_v2.mp4`.

## Known gaps / next tests
0. Worlds are the real next step: one world per series (office, home, café street), reused across reels with different paths.
1. The push-through upscales a flat bitmap. Above about 2.4x it gets soft, which the blur hides for now. A real fix would redraw the scene at that zoom (Opus work in direct.js/main.js).
2. Symbols drawn in screen space (bubbles, cards) ride along in the push. That's fine, but they don't parallax.
3. The real one-take: lay 2-3 scenes as a single wide strip and let `watch` move across scene borders inside one shot. This needs a "strip" scene builder.
4. Try the hybrid on a brand-new script, then post A and B as trial reels (Reel Lab) and compare retention.

## Test 4 (2026-11-26): G_fundamentals, the design/animation fundamentals applied
Source: `D:\cluade-animations\research\motion-fundamentals\FUNDAMENTALS.md`. Same audio as F_overthinker. Engine changes are listed in memory.md (2026-11-26) and MAKE-A-VIDEO.md ("New on 2026-11-26").
Scene-plan changes in G, each applying a rule:
- `hook_card_t` 1.25, so the hook card leaves before the "trust me" bubble (max 2 pieces of text).
- The hook lands on a two-shot (`mid`), so the bubble stays with its speaker and no face is cut.
- The pinboard starts on the card, not on a big empty board, and ends on Wren (`mid`) with the caption raised (`capY` 1265).
- The details shot goes to `detail` on the clues, so the man's face is not half cut.
- The help shot ends on `mid` (both people whole).
- Warm turn: red with the new accent default (environment 75 %).
Compare frames: `projects/G_fundamentals/review/compare_v1.jpg` (top = F as published, bottom = new engine) and `warm_options.jpg`.
