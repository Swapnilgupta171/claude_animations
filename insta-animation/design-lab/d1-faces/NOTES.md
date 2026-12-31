# d1-faces: front and three-quarter people (Designer 1, 19 Dec 2026)

Contact sheet: `review/sheet.jpg`. Draft clip: `review/best.mp4` (hand over the star, 8 s, 24 fps).

## The rig (`parts/front.js`, plus `parts/star.js`, `parts/props.js`)
```js
import { front, faceMix, poseMix, FACES, POSES, CAST, mitten, capsule } from '/d1-faces/parts/front.js';
const info = front(x, y, s, t, {
  cast: 'wren' | 'friend' | 'mother' | 'man',   // presets; any look field can be overridden
  face: 'look' | 'tired' | 'tears' | 'relief' | 'smile' | 'worry' | 'calm' | {lid, smileEye, closed, brow, browIn, mouth, press, well, tear, ...},
  turn: -1..1,          // 0 = front, ±0.5 = three-quarter (features slide and narrow, the chin follows, hair widens on the near side)
  gaze: [gx, gy],       // eyes only: how she looks at us while her head is turned away
  tilt, nod,            // head
  pose: 'rest' | 'hug' | 'heart' | 'mug' | 'phone' | 'mouth' | 'reach' | 'table' | 'elbow' | 'cheek' | { L: {e, w, a, th, curl}, R: {...} },
  prop: (t) => {...},   // drawn between the sleeves and the hands (mugFront, phoneHeld)
  under: (t) => {...},  // drawn between the body and the arms, in frame coords (a table the hands rest on)
  starState: { dim, tight, glow },   // Wren's star, same look as growth.js
  view: 'back',         // the back of a person, for over-the-shoulder shots
  muted, mutedTo, z, phase, breathe, flow
});
// info: { at(bx, by), face, eyes, star, hands: { L, R } } in frame pixels, for symbols and glows
```
- Origin = base of the neck. At s = 1 the head is ~300 px tall (same as `people.js`), so old profile and new front people stand together at the same scale.
- Same family as `people.js`: palette tokens (`tok()`), every shape through `sheet()`, `blinkAt()` blinks, the 4.2 s breath, the same hair strands, scarf roll and tail. The old cast keeps working; this is an extra rig, not a replacement.
- Arms are two cut pieces (upper arm, forearm) with a knit cuff, like a paper doll. A pose gives the elbow `e` and wrist `w`; a short forearm reads as coming toward us, so there is no 3D. Without `e`, a two-bone reach solves it.
- Hands are mittens: one sheet, a thumb sheet (in front or tucked behind), two scored creases like the leaf veins. No fingers.
- Faces and poses blend with `faceMix(a, b, k)` / `poseMix(a, b, k)`, which is how every plate moves (slow changes inside a hold).
- Engine plug-in: a cast slot could take `"rig": "front"` plus `turn`, `face`, `pose`; beats map directly (`eyes_close` = face relief, `smile` = face smile, `slump` = tired, new beats `hand_to_star`, `hand_to_mouth`, `hug_self`, `look_up` = gaze change). `star.js` is a straight copy of `bigStar`/`foldLayers` from growth.js (not exported there); the engine should export those instead.

## Plates (all in `plates/`, stills in `review/`)
| Plate | What it is / what is new | Rating |
|---|---|---|
| `front_window.js` (REQUIRED) | The old window moment, same set and camera, but Wren is three-quarter toward the window and her eyes come round to the viewer at ~2 s and stay; arms wrapped around herself. New: eye contact, a self-hug, the star visible on the chest. Side by side: `review/front_window_t3.50.jpg` vs `../review/old/old_window_profile_t2.50.jpg`. | ready (one small round on the coat, see below) |
| `hand_on_star.js` | Close-up, warm turn dusk to amber: her hand rises to the star, eyes close, the star glows through her fingers. Plugs into the growth "star" scene as a front version. Strongest piece (best.mp4). | ready |
| `are_you_ok.js` | Two people. Over the friend's shoulder (her back fills the near corner) at a cafe table; Wren faces her and almost us, tears standing; the friend's hand arrives on Wren's hand. New: OTS framing, back view, a touch. | needs a round (friend's back is a big plain shape; the touch is small at phone size) |
| `after_call.js` | Plum, at a table, phone face down: her hand goes to her mouth, the eyes well, one tear slides. New: a hand acting on the face. | ready |
| `two_am.js` | Teal night, sitting up in bed, phone in both hands, tired lids, screen light on her face. | ready (lower third is plain blanket) |
| `small_smile.js` | Rose ending: mug in both hands, she looks up from it to us, the smile arrives eyes first, then the mouth. | needs a round (scarf low contrast on rose) |
| `expressions.js` | Reference board: look, tired, holding back tears, relief, small smile, three-quarter. | reference |
| `poses.js` | Reference board: hug self, hand on star, mug, phone, hand over mouth, reaching. | reference |
| `cast.js` | Wren, the friend (bob, cardigan), the mother (grey hair tied back, glasses), a man (short hair, small mustache). | needs a round (see weaknesses) |

## Honest weaknesses
- **Side cast hair:** the man's short hair and, less so, the mother's still read a little like caps at small size (a hard hairline edge with a drop shadow looks like a brim). The friend's bob reads a bit like a helmet. Wren is fine. Needs a round on hairlines (softer, uneven edge; maybe no drop shadow on the forehead edge).
- **Long coat:** below the hands the coat is a long plain column. It sits under the caption, so it matters less, but in a frame without a caption it is the "chess piece" problem again.
- **Hands at rest** (hanging at the sides) are the weakest pose: a small knob at the frame edge. Every plate avoids showing them; close-ups push them out of frame.
- **Rose palette:** the warm scarf on a rose wall loses contrast (same issue the profile rig has on rose).
- **Mustache, glasses, tears:** all fine at full size; the mustache is small and could read as a smudge on a phone.

## Close to a style rule
- **Eyes** are flat ellipse fills (not sheets), exactly like `people.js`. Highlights are a tiny cream dot; I kept them small to stay away from anime. The "tears standing" line is a thin cream sheet under the eye; it stops short of a full white rim on purpose.
- **Mitten creases and sweater ribs** are thin strokes inside a clip, the same technique as the leaf veins. They are texture, not outlines, but they are strokes.
- **Nose:** none in front view; only a faint felt shade in three-quarter (allowed, "at most a faint felt shade").
- **Brand red** is only on Wren's scarf. The amber warm turn turns the scarf amber-orange, which is how `warmTurn` already works for warm palettes.
- **Glow:** the star glow and the 2 AM screen light use additive soft spots (`softSpot` with `lighter`), the same as growth.js; no new gradients.
