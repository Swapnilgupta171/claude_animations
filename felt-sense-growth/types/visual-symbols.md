# Sorting series: the object as a picture and as motion

Angle: does each object read at phone size in paper cut, does it have a hurting and a healed state the engine can animate, and do four of them look different on one table.

## What the engine already has (read from catalog.json, symbols.js, core/intuition.js, scenes.js)
Drawn already, reusable as table props: `lamp` (on/off, glow), `mug` (steam on/off), `phone` (face up/down), `plant`, `books`, `table`, `clock`, `hourglass`, `battery` (drains/refills), `jar` (glass lowers over), `heart` (cracks, gold-stitch mend, `scar`/`crackedHeart`), `thread` (draw, tangle, calm), `umbrella`, `balance` (weigh_theirs/mine, level), `magnifier`, the paper boat/note (fold, flip, tear, creases, stain, dawn glow), the door (open/shut/half-shut in `doorway`), `boundaryRing` (gold stitched ring), `moth`. Scenes `home`, `office`, `cafe` already stand a small table with a mug and phone in the lower third, so "objects on a table" is a native framing.
Gold stitching (heart mend) is the engine's signature "healed" language. Any object that can crack or tear and get gold stitches inherits it for free.

Build effort key: reuse = already drawn, only re-pose; small = a new shape from rectangles/arcs plus one or two states (about the size of `phone` or `mug`); new = multi-state drawing with its own motion.

## 1. Twenty candidate objects

| # | Object | Pattern it stands for | Hurting motion | Healed motion | Read (1-5) | Silhouette | Build |
|---|---|---|---|---|---|---|---|
| 1 | Table lamp / lantern | Lights everyone's way, nobody checks on her | Glow thins, flickers, shade goes grey, others' small shadows sit in her light | Warm even glow; a second tiny light switches on beside her | 5 | Tall, wide shade on narrow stem. Unique | reuse (`lamp`, `on` 0-1) |
| 2 | Envelope (sealed) | Over-explains, 2 AM paragraphs | Bulges, flap won't close, pages poke out, creases multiply | Slim, flap lies flat, one short line visible | 4 | Flat rectangle with a V. Close cousin of phone/card/note | small (rect + flap; note fold code exists) |
| 3 | Teacup (cup + saucer) | Soaks up moods until she spills | Tea rises, slops over rim, saucer floods; stain spreads | Level cup, steady steam, saucer dry | 5 | Small round bowl + handle. Near `mug` | reuse (`mug`) + small (spill) |
| 4 | Padlock | Went cold after giving too much | Shackle snaps shut, body greys, frost edge | Shackle lifts open, gold stitch seam appears, warms | 4 | Chunky body + arch. Distinct | small |
| 5 | Closed door (as a doll-sized door) | Same as 4 | Swings shut | Opens a crack, light spills | 3 as a table object | Tall rectangle; fights the lamp | reuse (`doorway`) but wrong scale |
| 6 | Kettle | Holds it in, then boils over | Steam jets, lid rattles, whistle | Lid settles, thin calm steam | 4 | Round belly + spout + handle. Distinct | small (pairs with `kettle_on` beat) |
| 7 | Candle | Burns herself down for others | Short stub, wax drips, flame shrinks | Tall new candle lit from the old one (flame passes on) | 5 | Thin vertical. Competes with lamp | small |
| 8 | Closed umbrella (leaning on table edge) | Shelters others, gets rained on | Tilts toward someone else, her side drips | Opens over both, or rests dry | 4 | Long diagonal. Very distinct | reuse (`umbrella`) |
| 9 | Spool of thread | Over-thinker, mind in knots | Thread unspools into a tangle | Winds back to a neat spool, one clean stitch | 4 | Squat hourglass shape | reuse (`thread`) + small (spool) |
| 10 | Alarm clock | Awake at 3 AM replaying it | Hands race, small shake, bells | Hands slow, rests, goes quiet | 5 | Round with two bells. Reads as "disc" | reuse (`clock`) + small (bells) |
| 11 | Paper boat | Sends it, never sent: waits, never texts first | Stays folded, beached, soaked stain | Floats off, dawn glow | 4 | Triangle on a base. Distinct | reuse (boat code in scenes.js) |
| 12 | Potted plant | Looks after everyone else's growth, forgets own water | Wilts, leans, soil dry | Straightens, new leaf, flower | 5 | Tall organic. Reads as "leaves" | reuse (`plant`, `flower`) |
| 13 | Balance scale | Weighs her needs below theirs | Her pan sits high and empty | Levels | 4 | Wide T. Distinct but busy | reuse (`balance`) |
| 14 | Cracked bowl (gold seam) | Held it together; kind of "strong one" | Hairline cracks spread | Gold seam mend (kintsugi) | 4 | Wide shallow dish | small (reuse `crackedHeart` stitch logic) |
| 15 | Phone, face down | Left on read; waits | Buzzes, ignored, lights flicker under | Turns face up, one calm reply | 5 | Flat rectangle. Same family as envelope | reuse (`phone`) |
| 16 | Hand mirror | Smiles for others, mask | Reflection forced smile | Reflection soft | 3 | Round + handle | new |
| 17 | Open book, bookmark | Rereads, rehearses conversations | Pages flutter, same page again | Closes, bookmark moves on | 3 | Flat | small (`books`) |
| 18 | Jar (lid on) | Bottles it up, detached | Fill rises, lid presses | Lid off, settles | 4 | Tall glass cylinder | reuse (`jar`) |
| 19 | Pair of mugs, one empty | Gives and gives; other never refills | One drained, one full | Pouring both ways | 3 | Two shapes. Breaks the one-object rule | reuse |
| 20 | Matchbox with one match | Burns out for others, nothing left | Match flares and chars | Fresh match, small steady flame | 4 | Tiny box | small |

Notes on a few:
- Doors read well in a room, poorly on a table (see verdict).
- Sponge, battery and jar are the most literal "soak / drain / cut off" objects but they read clinical or cartoon. Battery is already a symbol the page uses over Wren's head, so reserve it for explaining, not as a type.
- Candle vs lamp: both mean light-giver. Only one of them can be on the table.

## 2. Alternative sets of four (one table)

The table is the existing front-view `table()`: a long surface in the lower third, camera slightly above, four objects in a row about 240 px apart in the 1080 width, each about 250-300 px tall, soft warm lamp light behind, Wren's red scarf peeking from the frame edge at the end. The tallest object is not next to the second tallest.

### Set A: "Cosy kitchen" (the original, with the door swapped)
Lantern (tall shade), Envelope (flat rectangle, leaning on a book), Teacup (small round), Padlock (chunky arch).
- Table shot: left to right tall / flat / small round / chunky arch. Lamp casts light along the table; the envelope leans so its flap makes a diagonal.
- Pro: keeps three of the owner's names, and the names are the best part. Con: Envelope and Padlock are both small and angular.

### Set B: "Nothing new to draw" (buildable this week)
Lamp (tall), Mug (small round), Alarm clock (disc with bells), Closed umbrella leaning on the table edge (long diagonal).
- Table shot: lamp at left, mug and clock in the middle, umbrella at the right as a diagonal that leaves the table. All already drawn except clock bells.
- Patterns: lights others / soaks up / replays at 3 AM / takes the rain for others.
- Pro: strongest silhouettes and zero risk. Con: umbrella and alarm clock are slightly impersonal, and "umbrella" is a weak noun to say about yourself.

### Set C: "Pressure and stillness" (emotionally sharpest)
Candle (thin and vertical), Kettle (round, spout), Spool of thread (squat, with a tangle), Hand-sized jar or Padlock (cold, closed).
- Table shot: dusk, one small flame as the only light, so the candle becomes the table's lamp and the others are lit by it. Kettle at centre-right, spool front-left on a cloth.
- Patterns: burns herself out / holds it in then boils / mind in knots / shuts down.
- Pro: each hurting state is a strong motion (flame shrinking, steam jet, tangle, frost). Con: three of the four are "small", so size contrast is weak; three new builds.

### Set D: "Care and growth" (gentlest, healing-forward)
Plant in a pot (tall, organic), Paper boat (triangle), Gold-seamed bowl (wide, low), Lamp (tall shade).
- Table shot: window light, plant at the left end, boat folded in the middle on a letter, bowl in front, lamp at the far right. Everything is a soft shape; the gold seam matches the engine's healing look.
- Patterns: tends everyone but herself / sends nothing, waits / held it together / lights the way.
- Pro: best "healed" motion, a page-level brand. Con: Plant and Lamp are both tall, and the tone could go soft and sleepy rather than shareable.

## 3. Verdict on the original four

- **Lantern**: keep. Best object in the set. The lamp is already drawn with an on/off glow, "lights everyone's way and nobody checks on her" is instantly a person you know, and "I'm such a Lantern" sounds warm. Caveat: say Lamp or Lantern consistently. A real lantern is a different silhouette from the engine's table lamp, so the name and the drawing should agree.
- **Envelope**: keep, but fix the picture. The pattern (2 AM paragraphs, over-explaining) is very sharable, and "bulging envelope" is a good hurting state. Problem: it is a flat rectangle, so on a table with a phone, book or card it dissolves. Stand it up against something, or give it a wax seal / red string so it is not just a rectangle.
- **Teacup**: keep. Easiest to read, best motion (rises, spills, steadies). The name works for "absorbs everyone's mood". Draw it with a saucer so it is not confused with the existing `mug`.
- **Closed Door**: do not use as a table object. A door is a standing, room-sized thing, so it breaks the "everyday paper object on a table" rule and is the only one that is not on the table. It also names the hurting state, not the person: "I'm such a Closed Door" sounds like an accusation, not like a belonging. A person would not happily say it about themselves or a friend, which is what kills shareability. Replace with Padlock (same meaning, table-sized) or move the idea to a different pattern word. If the owner loves the name, it can be the "result screen" shown in the `doorway` scene instead of a table object.

## My pick
The strongest four for look plus motion: **Lamp, Teacup, Envelope, Padlock** (Set A), with Envelope upgraded to stand up and Padlock drawn chunky. If a fully safe build is wanted, take Set B first, and swap the envelope in for the umbrella when it is ready.
