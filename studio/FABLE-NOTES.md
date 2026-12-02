# FABLE-NOTES: kit 3 ("direction")

Written by Fable on 2026-11-13 in answer to `FABLE-BRIEF.md`. This file is the single hand-over document:
a later session or a cheaper model should be able to continue from here without re-reading the engine.

**Status line (keep current):** see §6 "What is done / what is left".

---

## 1. What the real problems are

More menu items (kit 2) did not help because the sameness is not in the menu. It is in five structural things:

1. **The camera is flat.** One rigid transform moves the whole picture (`main.js renderShot`). Every sheet has a depth
   `z`, but it only changes the shadow. A paper-cut world should slide in layers; ours zooms like a photo.
2. **Every shot restarts ("sawtooth").** Each camera preset starts from its own fixed keyframe, runs one even ease for
   the whole shot, and stops. Shot N+1 knows nothing about where shot N ended, so the subject jumps at every cut and
   the rhythm is push → reset → push → reset. This is the "continuous placing" the owner is missing.
3. **The camera never listens.** Beats are pinned to spoken words; the camera is not. All motion has the same slow
   speed, so nothing is ever emphasised.
4. **Everything is the same size.** Presets live between zoom 1.0 and 1.14, so every shot is the same "medium wide".
   `portrait` was used 20 times with one identical composition.
5. **Cheap models choose by habit, and nothing stops them.** The guide names `push_in`, `pull_out`, `settle` as the
   normal choices, the default transition is always `leaves`, and neither lint nor QA measures variety. 69 of 78
   shots used 4 cameras; 62 of 78 used the default transition.

A sixth, smaller one: **the series do not look different.** A series only sets a palette pair today.

## 2. The design in one paragraph

Cheap models stop choosing cameras. For each shot they say what the line is **doing** (`role`: hook, feel, cost,
fact, help, warm) and, optionally, how the camera should behave (`move`: 12 intent words such as `lean`, `withdraw`,
`punch`, `follow`). A new **director** (`engine/direct.js`) turns that into real framings: it finds where the people
are, picks a shot size (wide / mid / close / detail) that differs from the last one, starts each shot where the last
one ended (carry), times the move to the spoken word, never repeats a move twice in a row, and picks transitions.
The picture itself is drawn on **depth planes** that slide against each other (multiplane parallax). The script's
`series` biases all of this, so each series moves differently. Lint enforces variety with plain-language errors.

Everything new is switched on by `"kit": 3` in `scenes.json`. Files without it render exactly as before, so the 8
published videos and the 3 examples are untouched.

## 3. The four areas

### 3.1 Animation style: new directions
| Idea | Where | State |
|---|---|---|
| Depth planes (parallax): back wall, far landscape, subject, front leaves move at different rates | `core/lib.js plane()`, used in `paper.js`, `kit.js`, `intuition.js` | built |
| Framing camera: "put this point at this place on screen at this size", not "zoom about x,y" | `direct.js frame() / toCam()` | built |
| Shot sizes wide / mid / close / detail computed from the real face size in each scene | `direct.js` | built |
| Carry: the next shot starts with its subject where the last subject ended | `direct.js` | built |
| Word-timed moves (`punch`, `follow`, `reveal` hit the key beat's word) | `direct.js MOVE` | built |
| `sheet` transition: the next scene slides in as a cut sheet with a shadowed edge, from 4 directions | `main.js` | built |
| Slow breathing sway so layers keep drifting even in a still shot | `main.js renderShot` | built |
| Bodies that move (lean in, turn away, step back, enter) | see task T6 | not built |
| Extra named points per scene (phone, window, door…) for `at` / `from` | `points:` on a template, task T3 | pattern built for 3 scenes |

### 3.2 Series → topic → subtopic, and what it puts on screen
- **Series** (5, from `BRAND.md` §5) = a visual grammar, now data in `engine/series.js`: cool and warm palettes,
  allowed opening scenes, a **motif** (signature scenes and beats, at least one must appear), and preferred moves.
  `script.json` gets `"series": "<key>"`.
- **Topic** = one row of `topics.md` (a pain point).
- **Subtopic** = one angle on that topic = one reel. Each subtopic names one **core picture**: the scene that carries
  the metaphor. It appears 2 or 3 times in the reel in changing states (cold → turning → warm). Supporting scenes fill
  the rest. This replaces "the last shot mirrors the first" with a stronger rule: the core picture *evolves*.
- `topics.md` should be regrouped as series → topic → subtopics with a "core picture" column (task T4).

### 3.3 Pipeline: script → pictures
Old: script → pick scene + beats + camera per shot → lint → QA.
New: script → **picture plan** (role, the one change, where the eye goes) → scenes → lint (variety) → director
resolves camera and transitions → `check` prints the director's choices → QA → render.
The creative decision the model makes is now "what does this line do and what changes", which weak models are good
at. The cinematography is computed.

### 3.4 A thinking process cheap models can follow
It is `MAKE-A-VIDEO.md` §"The picture plan" (rewritten for kit 3): three fixed questions per line, a meaning → scene
table, then hard lint rules. No raw numbers anywhere.

## 4. Contract for kit 3 (what cheap models write)

`script.json`: add `"series": "why_you" | "boundaries" | "two_hearts" | "intuition" | "body_knows"`.

`scenes.json`:
```json
{ "kit": 3, "palette": "teal", "warm_turn": { "from_line": 9, "to": "amber", "over_lines": 3 },
  "shots": [
    { "lines": [0], "role": "hook", "scene": "doorway", "cast": { "me": "girl", "other": "man" },
      "beats": [ { "on": "door", "do": "door_try", "key": true } ] },
    { "lines": [1, 2], "role": "feel", "scene": "cafe", "move": "follow", "from": "other", "at": "me", "...": "..." }
  ] }
```
- `role` (required): `hook`, `feel`, `cost`, `fact`, `help`, `warm`. First shot `hook`, last shot `warm`.
- `move` (optional): `lean`, `withdraw`, `arrive`, `follow`, `punch`, `sink`, `lift`, `drift`, `rest`, `open`,
  `reveal`, `tilt`. Left out = the director picks one for the role.
- `at` / `from` (optional): a cast slot (`me`, `other`, `f1`…) or a scene point (`catalog.json` → `scenes.<name>.points`).
- `"key": true` on one beat = the word the camera reacts to.
- `transition` (optional): `cut`, `leaves`, `iris`, `soft`, `sheet`. Left out = the director picks.
- `camera` (old presets) still works as an escape hatch; lint warns.

## 5. Code map (kit 3)

| File | What is there |
|---|---|
| `engine/core/lib.js` | `CAM` (live camera state), `plane(p, fn)` (draw `fn` on depth plane `p`: <1 far, 1 subject, >1 near), `pOf(z)`, `WHO` (symbol that tags a cast slot on a person spec), `QA.probe` |
| `engine/core/people.js` | `person()` reports face / chest / eye / face height when `QA.probe` is set |
| `engine/core/paper.js` | `wall()` on the back plane; `sheet()` scales shadows with the camera zoom |
| `engine/core/kit.js`, `intuition.js` | sets, window, lamp, books on the back plane; `branch`, `foliageBand`, `disc`, `birds` by their `z`; falling leaves and dust in front |
| `engine/direct.js` | `ROLES`, `MOVES`, `makeDirector()` → `.shot()` returns `{ camera, transition, dir, note }` |
| `engine/series.js` | `SERIES` data |
| `engine/spec.js` | `buildFromSpec` kit-3 branch: probes anchors, calls the director |
| `engine/main.js` | `renderShot` kit-3 path (pan / zoom / planes / sway); `sheet` transition |
| `tools/lint.py` | kit-3 rules (role, move, variety, series, opening vs last video) |
| `tools/catalog.mjs` | adds `moves`, `roles`, `series`, scene `points` |

How anchors work: at build time each kit-3 shot is drawn twice with an identity camera (`spec.js probe()`); every
`person()` whose spec came from `S.look(slot)` reports where its face is. No template had to be ported.

## 6. What is done / what is left

### Done in session 2 (Opus, 2026-11-13): T1–T7 completed

T1–T7 below are finished. They stay listed for reference.

- **First kit-3 reel:** `social-hangover` (videos/2026-11-13_social-hangover), QA 0 problems.
- **T1 (tuning):** I sampled dense frame strips from the real render (transitions, `sink`, `punch`) and tested the untested moves (`arrive`, `follow`, `drift`, `reveal`, `lift`, `tilt`) on a scratch copy. Depth, sway and `sheet` speed looked right and are unchanged. Fixes:
  - `details` focus moved to [520, 820], and the zoom cap for whole-scene framings went from 1.30 to 1.24 (`direct.js`). Before, a punch-in pushed the clue windows off the left edge.
  - The `clock` item in `details` had invisible hands: a bare line path fills nothing. It's now drawn with ribbons and tick marks.
  - The director never picks `rest` for shots longer than 4.5 s, because those fail QA as "barely moves".
  - In AREA scenes, `watch` no longer dives onto the small people inside windows (it held a still close-up and failed QA).
  - A left-facing `portrait` draws only the small right front branch; the big left one covered the face in close-ups.
- **T6 (bodies that move):** I used a different design from the one proposed below; the proposed `S.at` would have meant porting every coordinate by hand.
  - `S.body(slot, feetX, feetY, facing, fn)` (`spec.js makeState`) wraps everything that belongs to a person in one canvas transform about their feet: body, light, scar, patch and clouds. `S.pt(...)` moves a thread end with them.
  - The probe reads the canvas transform, so the director follows moved people for free.
  - State values: `fwd`, `lean`, `dy`, `grow`, `turn` (a paper-card flip via scaleX = cos(πk)), `slide` (walk in or out, with a bob).
  - 12 beats in `beats.js`: lean_in/away, step_back/in, slump, straighten, turn_away/back, enter_left/right, exit_left/right.
  - `enter_*` makes the person start off-screen (the `enters` map in makeState).
  - Ported 15 scenes. Not ported: `lineup`, `road`. In `umbrella` only `other` moves (my hand holds the umbrella); in `lens` only `me` moves (the other is redrawn inside the lens).
  - `catalog.mjs` adds the body keys to a scene's `reads` when the scene calls `S.body(`, so lint warns automatically.
- **T3:** all 19 scenes have `points`. Checked by aiming `at` at phone, door, clue2 and reflection.
- **T2:** the 3 examples are kit 3. Backups of the old versions were made in the session scratchpad. Changes:
  - `why-everyone-tells-you`: regrouped from 5 portraits to cafe, bench, scales and room.
  - `same-gift-different-rules`: regrouped from 14 shots (7 portraits) to 12 shots, palette plum.
  - All three have a `series`. All lint OK and check OK.
- **T4:** `topics.md` is regrouped as series → topic → subtopics, with a core picture per row, 31 rows, and at least 4 not-made rows per series. Fact 9 (Leikas) and fact 10 (cognitive empathy) were added.
- **T7:**
  - `BRAND.md` §5 has the series keys, `README.md` lists `direct.js`, `series.js` and these notes.
  - `MAKE-A-VIDEO.md` has the topic step, the body beats table and kit-3 examples.
  - The series cover tag in `cover.py` is not done; it waits for an owner decision.
- **T5 (passed):** Sonnet made `pause-before-fine` (intuition, dusk → red) from `MAKE-A-VIDEO.md` alone, using Agent-Reach, a `plan.md` and body beats.
  - Lint OK on the first try for the scenes, QA OK with 0 fix rounds, and the render succeeded. Its contact sheet looks varied and on-brand.
  - Its 14 guide confusions are in `projects/2026-11-13_pause-before-fine/WISHLIST.md`. The real ones are fixed in `MAKE-A-VIDEO.md`:
    - the placeholder scenes.json, and where to find "the last reel"
    - which lines need a source, and the plan.md columns
    - no `who` on scene beats, the meaning of warm_turn, and that slow commands need long timeouts
    - fill WISHLIST before the render, and the "made" format
- **Also:** `make.py` publish now makes `<short-name>_voice-only.mp4` (music none, mixed in `renders/voice-only/`).
- **Ideas from T5, not built:** a "held pause / silence" beat; a phone-message scene ("I'm fine" as a text); a close-up variant of `details` for someone else's forced smile.

### Done in session 1 (Fable, 2026-11-13)
- Depth planes, framing camera, director (13 moves incl. `watch`), `sheet` transition, series data: all built.
- Rule added while testing: **the action must stay in view.** A scene beat (door, thread, card) makes the director
  frame the whole scene; a beat on another person frames both; cloud / halo / pop-in beats keep the camera at `mid`.
  `watch` is how close-ups come back: with 2+ beats on different things the camera travels to each one before its word.
- Lint kit-3 rules, `catalog.json` regenerated (`moves`, `roles`, `role_moves`, `series`, `scene_points`, `area_scenes`),
  `new.py` writes a kit-3 starter, `MAKE-A-VIDEO.md` has the picture plan and kit-3 rules.
- Tested on a scratch copy of `self-sabotaging-empath` converted to kit 3 (roles added, cameras removed):
  `check` OK, `qa` OK (0 problems), lint OK; contact sheet and close frames looked right.
  The unconverted copy still passes `check` and lint. See "Regression" below for the other projects.

### Not verified
- **No full video was rendered and watched.** Only stills, a contact sheet and QA numbers. Motion feel (parallax
  strength, sheet speed, sway) is tuned by reasoning, not by eye. First job of the next session is T1.
- Moves `arrive`, `follow`, `drift`, `reveal`, `lift`, `tilt` on single-person shots were not exercised by the test video
  (it is mostly scene-beat shots). T1 covers them.

### How to test (always in a scratch folder, never in `projects/`)
```
copy a project's script.json, scenes.json, data/lines.json, data/words.json, data/cues.json into <scratch>/
node tools/capture.mjs <scratch> check          boots, prints the director's choice per shot
node tools/capture.mjs <scratch> qa             numeric QA
node tools/capture.mjs <scratch> sheet review/all.jpg 0.8 10
node tools/capture.mjs <scratch> video renders/t.mp4 --draft
```

### Tasks for the next model (numbered, in order)

**T1 (Opus, 1 session): watch a real render and tune.** Convert `examples/why-everyone-tells-you` in a scratch copy
(add `"kit": 3`, a `role` per shot, delete `camera`, add `"series": "why_you"` to the script) and render a draft video.
Watch for: (a) parallax too weak or too strong → `pOf()` slope 0.76 and the `0.8` / `0.88` plane values in
`paper.js` / `intuition.js`; (b) sway → `main.js renderShot` (10 px, 6 px); (c) `sheet` speed → `dur` 0.65 in `spec.js`;
(d) any front branch whose cut end shows at a frame corner → raise the 40 px limit logic in `lib.js plane()` or root the
branch further out; (e) a close-up that cuts a head off → `frame()` `sy` values in `direct.js`. Then add one shot per
untested move with an explicit `"move"` and look at each. Write what you changed here.

**T2 (Sonnet): convert the 3 examples to kit 3** in place (`examples/*/scenes.json`, `script.json`), following the
note at the end of `MAKE-A-VIDEO.md`. Run lint and `check` on each. Do not touch `videos/`.

**T3 (Opus or Sonnet): scene points.** `portrait`, `cafe`, `room` have a `points:` function in `scenes.js` (the pattern).
Add one to the other 16 scenes: read the coordinates already in the template's `draw` (door, mirror, board, sun, lamp,
table, pans…), 2–4 points each, names a weak model would guess. Run `node tools/catalog.mjs`; lint reads the names.

**T4 (Sonnet): regroup `topics.md`** as series → topic → subtopics. Columns: subtopic hook, angle (pain → warm), facts,
**core picture** (one scene + its cold and warm beats), made / not made. Keep every existing fact and source.
Give each of the 5 series at least 4 unmade subtopics.

**T5 (Sonnet or Gemini Flash): make one new reel with kit 3** from an unmade topic, following `MAKE-A-VIDEO.md` only.
This is the real test of the guide. Record every place the guide was unclear in the project's `WISHLIST.md`.

**T6 (Opus): bodies that move.** Today a beat only changes a face or a value. Design: in `spec.js makeState` add
`S.at(who, x, y, s)` returning a moved `[x, y, s]` from new state values `dx`, `dy`, `grow`; templates call
`person(...S.at('me', 610, 830, 1.15), …)` and use the same offsets for that slot's light, scar and clouds. New actor
beats: `lean_in`, `lean_away`, `step_back`, `sink` (shoulders drop), `rise`, `turn_away` (flip `facing`), `enter_left`,
`enter_right`. Port `cafe`, `bench`, `doorway`, `room` first. The probe in `spec.js` already follows moved people.

**T7 (Sonnet): small leftovers.** `BRAND.md` §5: add the series keys. `README.md`: mention `direct.js`, `series.js`,
`FABLE-NOTES.md`. `tools/cover.py`: series cover tag (`SERIES[key].tag`) if the owner wants it.

### Ideas not started (need an owner decision or a strong model)
- Mirror-flip a whole scene (`"flip": true`) to double the compositions; it flips the key light, so check the look.
- A QA variety score in `capture.mjs qa` (distinct sizes, moves, transitions per video) printed next to the motion numbers.
- Re-rendering the 8 published reels with kit 3. Not needed; only if the owner wants the old ones refreshed.

### Regression

After the engine changes, `capture.mjs check` (boots, draws every 0.25 s, reports errors) gave `CHECK OK` for all
5 folders in `projects/` and all 3 `examples/`. These have no `"kit": 3`, so they take the old camera path and no
depth planes. The 3 reels that exist only in `videos/` (no timing data there) were not booted; they use the same
old path. No old video was re-rendered to a file and compared frame by frame.

A second scratch copy with explicit `arrive`, `drift`, `follow`, `reveal`, `lift`, `tilt` also passed lint and `check`,
and its contact sheet showed each move framing what it should. Forcing `"at": "me"` on a scene whose action is elsewhere
(the pinboard) hides that action, as expected: only set `at` when the director's own choice is wrong.

### Done in session 3 (Opus, 2026-11-13): reference-reel features
The owner sent 5 viral animated reels (see `REFERENCE-REELS.md`). The lesson was that the meaning changes every ~2 s while the camera stays calm. Built:
- `engine/symbols.js`: 13 symbols that build on a word, with updates (`to`, `label`, `cross`, `gone`, `tick`, `cut`, `mend`). They are drawn in screen space after the shot, anchored live to the person via `QA.probe`, so body beats and camera moves carry them. The director treats symbol shots as roomy and calm (lean/rest/withdraw/lift).
- The `stage` scene, `"chapter"` notes (`captions.js` drawChapter), and karaoke captions (per-word times).
- lint: symbol validation, a callback warning, and a "no symbols" hint. `same_reel()` lets `-v2` projects re-cut a published reel.
- The test reel `social-hangover-v2` passed QA OK. A gallery of every symbol was checked from frames.
Ideas not built: icons inside list cards, a symbol "swap" (one symbol turning into another, e.g. SINGLE → SELF-RESPECT), and a perspective-corridor scene.
- Follow-up after the owner rewatched v2, which had layers on top of each other (the battery on her head, the hourglass on a plant, dots on the window rim, the flower in the teacups). Fixes:
  - `arrangeSymbols` now renders each shot once without a camera, builds a 54×96 grid of "busy" cells (anything that isn't plain wall, plus the caption band and chapter note), and tries candidate places per symbol (`CANDIDATES`: above first; back last, because long hair falls behind). It avoids other live symbols, and area symbols may shrink to 70%.
  - Card stacks shrink to the room actually above the head.
  - A soft wall-coloured backing goes behind a symbol when no empty spot exists.
  - QA now reports a symbol covering a face, the caption, or another symbol.
