# D2 · Framings & places (round 1, 19 Dec 2026)

Six plates, six framings, six palettes. None uses the window-moon / pendant lamp / branch / bench / side-table set,
and none has a standing waist-up centred figure. All drawing goes through `sheet()`; light is drawn as paler cut felt
pieces (stacked, brightest near the source) plus a faint `softSpot` dye, never a glow.

Review: `review/sheet.jpg` (8 labelled frames), stills `review/<plate>_t*.jpg`, draft clip `review/best.mp4`
(kitchen_2am, 8 s at 24 fps: the slow push-in through the hallway door frame, fridge light breathing, clock ticking).

## Parts (`parts/`)
- `felt.js`: `withCam()` (the kit-3 camera from `main.js`, so `plane()` parallax works inside a plate), `cut()` (hand-cut
  polygon, softly rounded corners), `rect`, `lightPiece()` (light = paler felt piece), `shadowPiece()`, `nightWall()`, `motes()`.
- `figures.js`: `backFigure()` (anyone from behind: parted crown, two side locks tucked under the scarf, a centre lock
  over it, ears, scarf roll + tail, optional arms, slippers or legs), `topFigure()` (seated person from directly above:
  crown whorl, shoulders, scarf ring, arms to hands at frame points, bowed head, dim star leak), `hand()` (paper hand,
  back view: wrist, thumb, four slim overlapping fingers, curl), `sleeve()`.
  All take palette tokens, so they re-dye with the palette turn. Engine plug-in: these could live in `core/people2.js`
  next to `people.js`; nothing in the engine changes.

## Plates
| plate | what / what is new | serves | engine hook | rating |
|---|---|---|---|---|
| `kitchen_2am.js` (teal) | Wide from the dark hallway: Wren small, from behind, holding the open fridge door at 2 AM; clock at 2:00, sleeping city in the window, fridge light as three stacked felt cones on the floor, her deep-teal shadow toward us. Slow push-in through the door frame (near plane leads). | "It's 2 AM and you can't switch off", over-thinking, insomnia, R02-type hooks | new scene `kitchen` (slot `me`, options `door_open`, `clock`); camera = push-in path | **ready** (light cones could be softer) |
| `bed_phone_above.js` (dusk) | Top-down from the ceiling: Wren curled under the duvet, the other pillow empty with her scarf dropped on it, phone lit by her face (she types, deletes, types), window moonlight lying across the duvet as a 4-pane felt piece. Slow turn + push to the phone. | "You type it and delete it", loneliness, texting anxiety, 2 AM series | scene `bed_above` (beats `type`, `delete`, `notify`) | **needs a round**: her head on the pillow (crown + fanned hair) still reads as a dark lump at phone size |
| `dinner_above.js` (olive) | Top-down family table: father, mother, brother lean in, felt speech bubbles pass between them across the table; Wren at the left edge, chair pulled back, head bowed, untouched plate, hands round a glass. | People-pleaser / "the quiet one at the table", family series, "nobody asks how you are" | scene `table_above` (slots `me`, `other1-3`; beat `talk` spawns bubbles; `ask` could send ONE bubble to her as the turn) | **ready / small round** (hands slightly big, rug muddy) |
| `desk_ots.js` (plum) | Over the shoulder: Wren's back fills the lower left (near plane), her lit screen with an email half-written (blinking cursor), empty dark rows of desks and the night city behind. Lateral drift for parallax. | Overwork, "still here at 9 PM", the strong one, can't say no at work | scene `desk_ots` (screen content = items like the old `laptop()` modes) | **ready** |
| `hands_cup_warm.js` (dusk -> rose, `palette(t)`) | Hands-only close-up: both hands round a mug, scarf end hanging in. At 3-6 s another hand slides in and rests on hers, the room turns dusk -> rose (`warmTurn`), steam rises, a small star appears in the tea. | The warm ending of any reel ("you don't have to hold it alone"), "someone finally sees me" payoff | scene `hands_cup` (beat `touch` drives `come`, palette turn on the same word) | **needs a round**: hands still a bit mitten-like; the touch hand needs a clearer second sleeve |
| `bus_night.js` (dusk) | Exterior wide: a lit bus slides through rainy blue night; Wren small in one window, head leaning, eyes closed. City, lamps, lane dashes scroll at different speeds; window reflections waver on the wet road and in a foreground puddle. | "On the bus home you replay every word", commute, tired-empath series | scene `bus_night` (slot `me` in window 3; others are passengers) | **ready** (Wren in the window uses the old profile rig at tiny size; not the main read) |

## Where Designer 1's front Wren can go (round 2)
- `bus_night`: replace the tiny profile in window 3 with front Wren looking out at us through the glass (best slot).
- `desk_ots`: reverse shot of the same desk: front Wren lit by the screen, the empty rows behind her.
- `dinner_above`: no; the top-down is the point. A follow-up eye-level shot across the table could use her.
- `kitchen_2am`: a reverse from inside the fridge light: front Wren lit cream, the dark kitchen behind.
- `hands_cup_warm`: pull back from the hands to front Wren at the table (same palette turn).

## Honest weaknesses
- Back and top views of a head are hard in flat felt: from behind she reads, but the crown is still helmet-like at
  large size (`desk_ots`); from above lying down (`bed`) she is the weakest figure.
- Hands are better than none but still simple mittens; good enough at phone size, not in a close-up held for 6 s.
- Night palettes are dark; kitchen/bed/bus rely on the cream light pieces to keep the figure off the wall.
