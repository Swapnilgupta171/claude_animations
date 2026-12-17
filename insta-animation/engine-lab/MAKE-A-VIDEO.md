# Make a Soft Paper Cut short (for any model: Opus, Sonnet, Gemini)

You write **two JSON files**. Tools do everything else: voice, timing, animation, sound, QA, render, publish.
**Never edit files in `engine/` or `tools/`.** If something you want isn't in the menu, use the closest scene/beat and
note it in `projects/<name>/WISHLIST.md` for a stronger model to add later.

Paths below are relative to `studio/skills/soft-papercut-engine/`. Run commands from there.

## The steps

0. **Pick a topic** from `studio/research-skills/scrapling-agent-reach/topics.md`. It is grouped by **series**. Pick a series the last reel did
   not use (the last reel = the newest folder in `studio/videos/new/`; its `script.json` has `"series"`), then a row marked **not made**. The row gives you the facts and the **core picture** (step A of the picture plan).
   Re-telling a made topic (same facts, same arc) makes the channel repetitive; lint warns when your sources or scene recipe match a finished video.
   Optional but good: search real experiences for the hook with Agent-Reach (see the top of `topics.md`), and paraphrase them into lines 2–4.
1. **Start:** `python tools/new.py <short-name>` creates `studio/projects/<YYYY-MM-DD>_<short-name>/` with a placeholder `script.json` and
   `scenes.json` (one dummy shot: **replace both completely**, they are only there to show the format) and an empty `WISHLIST.md`.
   Easiest: start from an example with `--from-example why-everyone-tells-you` and change it.
2. **Write `script.json`** (rules below), then `python tools/lint.py <project> --script` until it says `LINT OK`. It also counts the words.
3. **Voice:** `python tools/make.py <project> --draft` runs the voice and word timing (about 1 minute). It then lints the placeholder
   `scenes.json` and fails: that is expected, you have not written your scenes yet.
   **Slow commands:** steps 3, 5 and 6 take 1–10 minutes each and print a lot. Give them a 10-minute timeout or run them in the background.
4. **Make the picture plan, then write `scenes.json`** (both below), then `python tools/lint.py <project>` until `LINT OK`. It checks every beat word against what the voice actually says.
5. **Draft:** `python tools/make.py <project> --from lint2 --draft`. Read the output:
   - `QA OK` → step 6. If you can view images, also look at `review/all.jpg` (a frame every second) and fix anything that looks wrong; if you can't, QA is enough.
   - `QA: … problem(s)` → each line says the shot and the fix. Change only that shot in `scenes.json` and run again. **Maximum 2 fix rounds**, then go on and list the leftover problem in `WISHLIST.md`.
6. **Fill `WISHLIST.md` now** (step 7 says what goes in it): the render copies it into the video folder. If you change it later, copy it again.
   **Final:** `python tools/make.py <project> --from render`. The finished video, cover (title on a paper banner), caption and
   `WISHLIST.md` land in `studio/videos/new/<YYYY-MM-DD>_<short-name>/`. Then mark the topic in `topics.md`: change its State to `made: <short-name>` (the short name, in backticks like the other rows).
7. **Always fill `WISHLIST.md`** (write "none" if nothing): anything you wanted but the menu lacked, and QA problems left after 2 rounds.

**Treat lint *warnings* as fix-me, not noise.** They catch things that render fine but look wrong: a start value or beat a scene
does not draw (e.g. `halo` in `room`/`cafe`, only `portrait` and `circle` draw it), more than 4 beats in a shot, a repeated topic.


### New on 2026-11-26: the fundamentals rules (owner approved)
Source: `D:\cluade-animations\research\motion-fundamentals\FUNDAMENTALS.md` (nine design and animation courses, distilled).

**Plan (before scenes.json), add to the picture plan:**
1. **Feeling pass, one line per scene chunk:** what should she feel, and which **one gesture or pose** shows it (a reach, a slump, turning away). Wren has no rich face acting, so the pose *is* the emotion.
2. **3-panel test per chunk:** can the chunk be told in 3 pictures with no words (hook → escalation → payoff)? If not, it is not visual enough yet.
3. **Reveal order:** every cut or camera stop has one job, landing on the word that names it.
4. **One shape language per world:** home is round and soft, office is straight lines. Don't mix them in one place.
5. **Animatic gate (Opus/owner):** before a big build, look at stills over the voice (`capture.mjs frames`) and fix the story there, where it's cheap.

**Frame rules (QA checks most of them):**
- **At most 2 pieces of text per frame:** the caption plus one label (bubble, tag or card). The hook card counts, so a bubble that pops in during the hook card is a third piece. Keep `hook_card_t` short (about 1.2–1.5 s) when line 0 has a bubble. QA: `N pieces of text on screen (max 2)`.
- **Chapter notes are no longer drawn.** `"chapter"` stays as a planning label. `"chapter_tags": true` brings them back (lint warns).
- **Never stop the camera with a face cut by the frame edge.** Frame the person fully or leave them out. A close-up on her in a two-person scene often cuts the other face, so use `mid` (both) or `detail` (her eye only). QA: `a face is cut by the frame edge`.
- **The caption never sits on a face.** If the scene puts her low (pinboard), raise the band with `"capY": 1265` on that shot. QA: `the caption sits on a face`.
- **Squint test (advisory):** QA prints `squint spread` per shot, the share of the frame that differs from its main value. Under 55 means look at the frame in greyscale: does Wren separate from the wall? A calm empty wall at the ending may score low on purpose.

**Colour (the engine does this by itself):**
- **One accent: brand red.** In every cool palette (dusk, teal, ink, plum, olive), Wren's scarf and the caption's key word are brand red from the first frame (the 10 % of 60-30-10). Put story props in the wall's own colours, and save red for her and the key word.
- **Coats are a value step darker,** so figures separate from the wall.
- **Far layers are paler** (atmospheric depth haze on far planes).
- **The warm turn now warms the accent fully and the environment 75 %** (the end reads dusty rose instead of red-on-red). `warm_turn.env` (0–1) changes the share. `"mode": "flood"` gives the old whole-frame turn (lint warns).

**Motion:**
- **Each camera stop has its own ease.** A path stop may say `"ease"`: `snap` (arrives fast and lands, the default for hooks), `soft` (sine, the default for cost), `settle` (long slow landing, the default for warm, 30 % longer) or `e40` (the human operator, the default elsewhere).
- **Symbols pop with a small overshoot** (about 4 %, was about 10 %).
- **Optional hand-made look:** `"hand_hold": 9` (calm) or `6` (lively) builds symbols in held stop-motion steps. Use it on at most one reel in three, not everywhere.
- **Classic (sheet) direction:** the paper sheet is the only "next point" transition the director picks now. Leaves and iris only appear if a shot asks for them.
- **`"direction": "take"` is retired** (lint warns). Use `"direction": "world"` with a path.

### New on 2026-11-20 (owner feedback)
- **`lens` is over-used** (8 reels). For "the child / the pain inside them" use `shadow` or `unfold`; use `lens` at most once in five reels.
- **Children are drawn at child size.** Cast `"preset": "child"` (or `boy`) in any slot and it stands about 60 % as tall as an adult on the same ground. `"childK": 0.74` makes it a little taller (use it when the caption would cover the face).
- **Hook card:** `"hook_card": "YOU'RE NOT | STAYING FOR *THEM"` in script.json puts the claim on a big paper card from frame 0 for `hook_card_t` seconds (default 2.2). Use it on every reel: 3-5 words, the claim, never a filler like "THERE'S A".
- **Per-shot caption height:** `"capY": 1560` on a shot moves the caption band (1250-1560) off a low face.
- **Voice per line:** each line may carry `"speed"` (0.85-1.1) and `"vol"` (0.3-1.0); slow and soft on tender lines, pauses 0.6-0.8 s before the re-hook and the payoff (SCRIPT-PLAYBOOK §9).
- **Sound:** the Earshot pack (sfx/earshot: code-rendered sounds, free for commercial use, 3 variants per cue, real heartbeat) is the default since 2026-12-04; `"sfx": "wyzowl"` in script.json uses the old CC0 kit, `"sfx": "synth"` the synthesized set. The bell is a soft piano note, and cues are thinned to about one per second. If a beat's sound is wrong for the moment, add `"sound": false` to that beat.
- **Music (2026-11-22, owner feedback: "music too quiet, use sad/emotional music"):** `"music": "sad"` is a minor-key felt piano + soft strings bed; `"music": "file:<track.mp3>"` plays a downloaded track from `studio/music/` (looped, faded; optional `"music_start"` seconds). `"music_db"` sets the bed level under the voice (default -23; Felt Sense now uses **-17**) and `"music_duck"` how far it dips under the voice (default 0.65; Felt Sense uses **0.45**). The `*_voice-only.mp4` cut always drops the music.
- **Retention arc (2026-12-05, default on):** with `"reveal"` set, the mixer lifts the music toward the reveal, cuts it to silence for `"reveal_drop"` seconds (0.8) right before the reveal line, plays a soft Earshot riser into that silence and brings the music back softer for the ending. Options: `"riser_variant"` 1-3, `"riser_db"` (-12), `"riser": false`, `"music_arc": false`. Rules: SCRIPT-RULES.md "Retention editing".
- **Render** is chunked (tools/render_chunks.py): a Chrome crash costs one 6 s chunk, which is retried; rerunning `--from render` resumes from the finished chunks.

## script.json rules

```json
{ "title": "Why Does Everyone Tell YOU Their Problems?", "voice": "af_heart", "speed": 0.95, "series": "why_you", "lead": 0.45, "outro": 1.8, "gap": 0.35, "music": "felt",
  "lines": [ { "text": "Why does everyone tell you their problems?", "caps": "WHY DOES | *EVERYONE | TELL YOU | THEIR PROBLEMS?", "gap": 0.4 } ],
  "cover": "Boundaries Aren't *Walls", "cover_t": 1.5,
  "sources": ["https://… one per fact"],
  "post": { "caption": "One warm sentence.", "hashtags": ["empath", "boundaries"] } }
```

- **Shape (channel arc, updated 2026-11-20 from our own retention graphs; reasoning and timings in `studio/SCRIPT-PLAYBOOK.md`):**
  1. **Seen (line 0):** who she is or a moment she lives, said to "you", at most 12 words / 3 s, with the cost or contrast inside it if it fits
  2. **Cost or belief (lines 1–2, spoken by about 5 s):** the pain, or what the world calls it. Half the viewers are gone by 5 s, so a flattering trait ("they notice everything") is not enough: say what it costs her
  3. **Snapback (by about 8–10 s):** "it isn't X, it's Y", the first moment she feels seen
  4. **Concrete example (by about 12 s):** three named, visible tells ("his story changed, her smile stayed too long"), a new picture every 2.5 s at most
  5. **Deeper fact / reframe** ("psychologists think…", "research found…") and what helps
  6. **Re-hook** at about 60 % ("but here's what nobody tells you…"), then the **payoff**
  7. a warm last line that loops to line 0 (echo a word from it), your own sign-off, and one share line ("send this to the empath who…")
- **The hook decides everything (real data, 2026-11-14: see `studio/videos/HOOK-AUDIT.md` and `studio/REFERENCE-REELS.md` set 2).**
  Viewers are ~99% strangers who decide in 1–3 s. Line 0 is a verdict or an identity said straight to the viewer, with the whole claim
  in that first sentence: "Explaining how badly they hurt you will never make them value you more." / "There's a rare kind of person: the
  self-sabotaging empath." Not a topic ("there's a theory that…"), not scenery, not a soft advice question. Set `"lead": 0.15` so the voice
  starts at once. The first shot shows a person (not a wide landscape), and something visible happens inside 2–4 s (a tear, a tag, a crossed bubble).
- **First 5 seconds, from our retention graphs (2026-11-20):** about half of viewers are gone by 5 s. (a) The first on-screen text is the claim as a 3–5 word hook card at frame 0, never a filler caption chunk like "THERE'S A". (b) Say the first cost or contrast by 5 s (line 1–2), not line 3. (c) Do not open with "There's a rare kind of person…" more than once in any three reels; vary it (a scene opener, a body moment, a myth snapback). (d) Hook lines are short and staccato; check the spoken time with `speed` 1.0–1.05 and `lead` 0.15.
- **10–17 lines, 95–125 words total** (test, from the graphs: 9–12 lines, 80–100 words, 30–36 s, payoff by about 24 s, so more viewers reach it; see SCRIPT-PLAYBOOK §3b). One line = one picture moment (2–4 s). Max 16 words a line; split at commas.
- Talk to "you", like a friend. Full flowing sentences, no list-speak. Numbers in words ("one in five").
- `caps` = the same words as `text`, uppercase, split into chunks of 1–4 words with `|`, exactly one `*word` per line (the highlight). Captions play karaoke-style: words light up as the voice reaches them, and the `*word` gets its underline when it is spoken, so put the `*` on the word that carries the meaning.
- `cover` (optional) = 3–6 words for the cover banner, one `*word` underlined; defaults to `title`. `cover_t` = second of the frame behind it.
- `"series"`: which of the five series this reel belongs to (`why_you`, `boundaries`, `two_hearts`, `intuition`, `body_knows`; see `studio/BRAND.md` §5). It sets the colours and the signature picture.
- `"gap": 0.4–0.6` on a line ending a sentence or idea (a breath). Voices: `af_heart` (channel default), `bf_emma`, `bm_fable`, `am_michael`.
- **Facts only from `studio/research-skills/scrapling-agent-reach/topics.md`** (or a source you checked), each in `sources`. A *fact* is a number,
  a study, or "psychologists / research say". Gentle advice in the `help` lines ("ask softly", "rest after people") needs no source;
  real experiences you paraphrased from Reddit go in `sources` as "Lived experience: <url>".
- Never claim psychic powers as proven fact; no medical advice. Frame as lived experience or "psychologists think…".

## The picture plan (do this before you write scenes.json)

You do not choose cameras. You decide **what each line does** and **what changes in the picture**. The engine's director
then works out the framing, the shot size, the camera move and the transition, and makes sure they vary.

Work through these steps in order. Write the answers in `projects/<name>/plan.md` so you can check them: first the core picture
(cold / turning / warm), then one table row per shot with the columns **Shot · Lines · Role · Scene · The one change (on which word) · Symbols**.
`studio/projects/2026-11-13_social-hangover/plan.md` is a full example.

**Step A. Pick the core picture.** One scene that carries this reel's whole idea as a metaphor (use the "pick a scene by
meaning" table below). It appears **2 or 3 times**: once cold (the problem), once turning, once warm (the answer). Example:
the reel is about a boundary that never holds → core picture `doorway`: the door tries to close (`door_try`), later it
closes (`door_close`) and a `halo` appears.

**Step B. For every line, answer three questions.**

| Question | You write | Rule |
|---|---|---|
| 1. What is this line doing? | the `role` | `hook` (opening), `feel` (what it feels like), `cost` (the pain), `fact` (the psychology), `help` (what helps), `warm` (the ending) |
| 2. What ONE thing changes in the picture on this line, and on which word? | a beat | Say it as "when she says *word*, *thing* happens": "when she says *heavy*, the clouds stack". No change = no picture, so find one. |
| 3. Who or what must the viewer look at? | usually nothing | The director follows your beats. Only write `"at"` if it picks the wrong thing. |

**Step C. Group lines into shots.** Lines that share one picture become one shot (1–3 lines). Aim for **8–11 shots**.
A shot with two beats on two different things (the door, then her face) is the best kind: the camera travels from one
to the other by itself.

**Step D. Give each shot a scene.** Use the core picture for 2–3 shots. For the others pick by meaning. Then check:
no scene in more than 3 shots, at least 5 different scenes, never the same scene 3 times in a row, and the first scene
is not the one the last published reel opened on. Lint enforces all of this and tells you which scenes are still unused.

**Step D2. Add symbols: a new idea every ~2 seconds.** Viral explainer reels hold attention because the *meaning* changes
every couple of seconds while the camera stays calm (`studio/REFERENCE-REELS.md`). Beats change the scene; **symbols** put
a new felt prop on top of any scene, built on a word: a battery that drains, a tag with what people call you, list cards.
For each shot, ask: *is there a word here that names a thing?* ("drained", "lazy", "time", "what helps"). If yes, add the
symbol for it (table below). Aim for **4–8 symbol entries in the reel**, at most 3 in one shot.
- **Callback rule:** the hook's symbol comes back, changed, in one of the last two shots (the empty battery is full, the
  tag is torn off, the cracked heart is mended). Lint reminds you.
- **Rhythm:** put one or two shots on the bare `stage` scene, next to richer scenes (rich, bare, rich). Stage has lots
  of empty space, so it is the best place for cards, tags and a big hanging sign.
- **Chapter notes:** give shots a `"chapter"` when the argument moves on: "what they see", "what's really happening",
  "what helps". Shots in a row with the same text share one note.

**Step E. Write scenes.json, run lint, fix exactly what it names.**

### Pick a scene by meaning

| The line is about… | Scene | The change (beats) |
|---|---|---|
| everyone leaning on you, a crowd of feelings | `circle` | `pop_in` each friend, `thread_draw`, `clouds_stack` on me |
| one person's feeling reaching you | `cafe`, `bench` | `thread_draw`, `thread_tangle`, `cloud_in` on other, `sad` on me |
| being alone with it afterwards, rest | `room` | `clouds_stack`, `eyes_close`, `phone_down`, `clouds_away` |
| your own inner state, a quiet truth | `portrait` (max 3 shots) | `light_on`, `cover`, `tear`, `thread_in`, `halo` |
| seeing their past, connecting the dots | `pinboard` | `pin`…`pin4`, `connect`, `thread_tangle` |
| what is behind someone's behaviour | `peel`, `lens` | `peel`, `lens_in` |
| losing yourself, meeting yourself | `mirror` | `fog`, `unfog`, `reflect_glow` |
| protecting them at your own cost | `umbrella` | `shelter_other` → `shelter_both` |
| a boundary, access to your life | `doorway` | `door_try` → `door_close`, `halo` |
| whose needs weigh more | `scales` | `weigh_theirs` → `level` |
| research, what happens inside | `inner_window`, `details` | `open`, `transfer`, `bubbles`, `hearts` |
| a number, "one in five", "you are not the only one" | `lineup` | `glow`, `signals` |
| two kinds of people, then and now | `split` | `divider`, `cover` on one side |
| childhood, where it started | `memory` | `thread_draw`, `cover` on the child |
| time passing, calm, letting go | `wide`, `road` | `wind`, `walk`, `sunrise`, `clear` |

## scenes.json rules (kit 3)

```json
{ "kit": 3, "palette": "teal",
  "warm_turn": { "from_line": 9, "to": "amber", "over_lines": 3 },
  "shots": [
    { "lines": [0], "role": "hook", "scene": "doorway",
      "cast": { "me": "girl", "other": { "preset": "man", "mood": "sad" } },
      "beats": [ { "on": "boundary", "do": "door_try", "key": true }, { "on": "hurt", "do": "sad", "who": "other" } ] },
    { "lines": [1, 2], "role": "feel", "scene": "cafe",
      "cast": { "me": "girl", "other": { "preset": "woman", "mood": "sad" } },
      "beats": [ { "on": "listen", "do": "thread_draw" }, { "on": "heavy", "do": "cloud_in" } ] }
  ] }
```

- **`"look": "kinetic"`** (optional, added 14 Nov 2026) changes how the camera moves, for a reel that should feel different: the hook opens on an extreme close-up of the eye and **snaps** back with an overshoot on the key word, some shots **swing** (the angle tilts and travels, as if walking around her), and scene changes **whip** (a fast blurred slide) instead of the paper sheet. Leave it out for the calm house style.
- **`"format": "short"`** in `script.json` (optional): a 15–25 s one-idea reel, 5–9 lines, 40–70 words, 4–6 shots. Use it for one sharp line that doesn't need a whole arc.
- **`"kit": 3` must be there.** It switches on the director, depth layers and the new transitions.
- **Every line in exactly one shot, in order.** A shot has 1–3 lines (1.5–8 s).
- **`role` on every shot** (table in step B). First shot `hook`, last shot `warm`.
- **Every shot needs 1–3 beats** (4 at most). A beat = `{ "on": "<a word spoken in this shot's lines>", "do": "<beat>", "who": "<slot>" }`.
  `who` (a cast slot) is only for **actor beats** and defaults to `"me"`. **Scene beats** (the last column of the scene table: `open`, `thread_draw`,
  `door_close`, `transfer` …) change the whole picture: leave `who` out. Optional on any beat: `"nth": 2`, `"delay": 0.3`, `"sound": false`.
  Put `"key": true` on the one beat that matters most; the camera reacts on that word.
- **Do not write `camera`.** Leave `move` out too unless you have a reason. If you set it, pick by meaning:

  | `move` | use it when the line… |
  |---|---|
  | `lean` | draws you in: attention, closeness |
  | `withdraw` | leaves her alone: distance, the cost |
  | `arrive` | enters a new place or meets someone |
  | `follow` | goes from a cause to its effect; add `"from": "other", "at": "me"` |
  | `punch` | lands a hard truth on one word (the key beat) |
  | `sink` | gets heavy |
  | `lift` | gets lighter: relief, hope |
  | `drift` | observes, time passes |
  | `rest` | must be read calmly (windows, numbers) |
  | `reveal` | opens on a tiny detail and shows where we are (hooks) |
  | `tilt` | feels wrong, off balance |
  | `watch` | has two beats on two different things (the director already does this by itself) |
  | `open` | ends the reel (the director always uses it on the last shot) |

  Never the same `move` on two shots in a row (lint error).
- `at` / `from` (optional) = a cast slot of this shot (`me`, `other`, `f1`…), `scene` (the whole picture), or a scene point
  listed in `catalog.json` → `scene_points` (for example `phone`, `window`, `thread` in `cafe`).
- `transition` (optional). Leave it out: the director uses `cut` inside a scene, `iris` into window scenes, a paper
  `sheet` that slides in from a side that fits the role, and `leaves` at most twice. To force one: `cut`, `sheet`
  (with optional `"transition_from": "left" | "right" | "top" | "bottom"`), `iris`, `leaves`, `soft` (same scene only).
- **Palette and series.** `script.json` has `"series"`; the series decides the colours and the signature picture:

  | `series` | opens in (`palette`) | turns to (`warm_turn.to`) | signature: at least one of these must appear |
  |---|---|---|---|
  | `why_you` | rose, dusk | amber, red | scenes circle, pinboard, lens, peel · beats thread_draw, thread_in, clouds_stack, transfer |
  | `boundaries` | teal, ink | amber, rose | scenes doorway, scales, mirror, umbrella · beats halo, door_close, level, wall, phone_down |
  | `two_hearts` | plum | red | scenes split, lineup, inner_window · beats divider, equal, hearts, bubbles |
  | `intuition` | dusk | red | scenes details, inner_window, lens · beats thread_in, light_on, light_bright, open |
  | `body_knows` | olive, amber | red | scenes inner_window, wide, details · beats blush, hearts, wind, scar |

  `warm_turn.from_line` = the line where the hope begins: usually the first `help` line, or a line or two after it if that line is still heavy.
- Starting values: a cast entry may have `"start": { "light": 1, "halo": 1, "stack": 3, "cover": 1, "cloud": 0 }`. A shot may
  have `"start": { "thread": 1 }` (already drawn). Use these to show the core picture in its later state.
- **See what the director chose:** `node tools/capture.mjs <project> check` prints one line per shot, for example
  `S5 … doorway · door_try@boundary sad@hurt [cost · watch (zoom 1.12→1.78) · in: sheet from left]`.
  If a choice hides something, set `"at"` or a `"move"` on that shot only.

*Old projects without `"kit": 3` still use the old `camera` presets (`push_in`, `pull_out`, `hold`, …) and render as before.*

### Scenes (full text in `catalog.json`)

| scene | what it shows | slots | scene beats |
|---|---|---|---|
| `portrait` | one person close-up (signature frame); `"facing": -1` faces left | me | thread_in, thread_out, wall |
| `cafe` | me at left table, other at right table | me, other | thread_draw, thread_tangle, thread_calm, phone_down, ease_all |
| `circle` | me in the middle, up to 4 people around | me, f1, f2, f3, f4 | thread_draw, thread_tangle, thread_calm, ease_all |
| `room` | me at home at night, lamp, table with phone | me | phone_down |
| `inner_window` | round window: two small people + a thread (research, "what happens inside") | me, other | open, thread_tangle, thread_calm, transfer, bubbles, equal, hearts |
| `details` | other close-up + 2 small clue windows; `options.items` from grip_cup, phone_down, phone_up, mug, heart, light, cloud, clock | other | open, open2 |
| `split` | left half me, right half other | me, other | divider |
| `lineup` | rows of people, the lit ones glow (stats); `options.set: "library"` = one row with me in the middle | (me) | glow, signals |
| `memory` | childhood classroom (plum): me = `boy`/`child`, other = grown-up | me, other | thread_draw |
| `wide` | outdoor hills, sun/moon, me small; `options.frost`, `options.leaves` | me | – |
| `pinboard` | felt board, up to 4 pinned cards + red threads, me looking up; `options.cards` (icons below) | me | pin, pin2, pin3, pin4, connect, thread_tangle, thread_calm |
| `mirror` | me at a tall oval mirror, the reflection looks back (self-respect, losing yourself) | me | fog, unfog, reflect_glow |
| `umbrella` | rainy street, me holds an umbrella over the other (defending them, getting wet) | me, other | shelter_other, shelter_me, shelter_both, ease_all |
| `doorway` | me inside, other in an open doorway with a storm outside; `options.open` | me, other | door_close, door_open, door_try |
| `scales` | big balance: mine (left pan) vs theirs (right pan); `options.left/right` icons | (me), (other) | weigh_theirs, weigh_mine, level |
| `peel` | other close-up, or a row of 3 (other, other2, other3); chest patches peel open to show what hides behind; `options.inside` | other, other2, other3 | peel, peel2, peel3 |
| `lens` | me lifts a big magnifier to the other; inside: the child / cloud / crack under their surface; `options.inside` | me, other | lens_in, lens_out |
| `bench` | evening park bench under a street lamp, me and other at the two ends | me, other | thread_draw, thread_tangle, thread_calm, ease_all |
| `road` | path into the hills at dawn with mist; me walks away into the distance; `options.mist`, `options.sun` | me, (other) | walk, sunrise, clear |

| `shadow` | a lamp's circle of light on the wall; OTHER stands in front, their shadow behind; `shadow_child` turns the grown-up shadow into a small child, `shadow_hold` adds ME's shadow bending to it (2026-11-20, replaces `lens` for "the child inside them") | other, (me) | shadow_child, shadow_adult, shadow_hold |
| `unfold` | a paper doll: OTHER splits down the middle and opens like two doors, a small child stands in the warm hollow; `child_smile` makes it look up and smile (2026-11-20) | other, (me) | unfold, fold, child_smile |
| `stage` | a bare stage: one person (or me + other) on a plain wall with lots of empty space, made for symbols; `options.crowd` 0-5 faded people behind, `options.crowd_side` around/left/right | me, (other) | thread_out |

**Icons** (pinboard cards, scales pans, peel/lens windows): face, child, alone, cloud, crack, heart, light, stone, house, clock.

### Symbols (felt props that build on a word; they work in every scene)

```json
"symbols": [
  { "show": "battery", "on": "drained", "to": 0.1 },
  { "show": "battery", "on": "rest", "to": 1 },
  { "show": "tag", "on": "sensitive", "label": "too sensitive" },
  { "show": "tag", "on": "never", "cross": true }
]
```
- The **first** entry for a `show` + `at` makes it appear on its word. **Repeat it** (same `show`, same `at`) on a later word to
  change it: a new `to`, a new `label`, or `"cross": true`, `"gone": true`, `"tick": true`, `"cut": true`, `"mend": true`.
- `at`: a cast slot (default `"me"`; the symbol places itself around that person and follows them), a scene point, or an
  area of the screen: `top`, `left`, `right`, `center`, `low`. A `tag` at `top` is a big hanging sign.
- Labels: 1–3 short words. They are written in capitals.
- Symbols are drawn on the screen, so they always stay readable and in the frame, and the director keeps the camera calm while one builds.
- **You don't place them.** Before the shot plays, the engine looks at the scene and puts each symbol on empty wall: above the
  head first (never on the face or the hair), then above and to the side, never on the caption or the chapter note, and never on
  another symbol shown at the same time. In a full scene (a room with a window, a plant and a lamp) it adds a soft backing so the
  symbol still reads. QA reports any symbol that still covers a face, the caption or another symbol, and names the shot.
- Only if QA complains: move it with `"at"` (an area like `"left"`) or `"place"` (`above`, `aboveFront`, `aboveBack`, `front`,
  `back`, `low`, `lowBack`, `speech`), or put that shot on the `stage` scene, which has the most empty wall.

| symbol | what it shows | changes | use it when the line says… |
|---|---|---|---|
| battery | a battery beside the head; `to` 0–1 charge (red when low, gold when full) | `to`, `gone` | drained, exhausted, recharge, energy |
| ring | a gold stitched ring draws itself around them | `gone` | protect your energy, your space, a kind boundary |
| jar | a glass jar lowers over them | `gone` (lifts it) | detached, behind glass, cut off, numb |
| tag | a paper tag pinned on them with `label`; at `top` a big hanging sign | `label`, `cross`, `gone` | what people call you: lazy, too much, the strong one |
| bubble | a speech bubble with `label`, above the speaker | `label`, `cross`, `gone` | what someone says: I'M FINE, YOU OK? |
| heart | a beating felt heart; `to: 0` cracks it, then `mend: true` stitches it with gold | `to`, `mend`, `gone` | hurt, heartbreak, healing |
| flower | a seed drops and grows into a flower | `gone` | healing, growth, survival, a new start |
| hourglass | the sand runs while the shot plays | `gone` | time, waiting, for days, years |
| clock | a clock whose hands race (`to` = speed; `to: 0` stops it) | `to`, `gone` | pressure, deadline, time slipping |
| dots | dots appear and join up, then glow gold | `gone` | noticing, connecting the dots, you just know |
| spotlight | a beam from above, everything else dims | `gone` | being seen, noticed, all eyes on you |
| card | a list card with `label`; several stack into a list. To change one, repeat it with the SAME label + `tick` or `cross` | `tick`, `cross`, `gone` | what helps, the signs, a checklist |
| thread | a thread from the chest out of the frame | `cut` (scissors snip it), `gone` | a tie to someone; cutting off, letting go |

Pick symbols by meaning, not decoration: one symbol = one idea the viewer reads in half a second.

### Actor beats (work in every scene, on any cast slot)

| beat | effect |
|---|---|
| sad / calm | sad brows on / off |
| tear | a tear slides down |
| smile | eyes close into a real smile |
| forced_smile | smile with sad brows |
| eyes_close / eyes_open | eyes close / open |
| look_down | pause, hiding |
| look_up | hope |
| blush | cheeks warm |
| wind | gust: hair, scarf and leaves stream |
| pop_in | the person appears |
| light_on / light_bright / light_dim | the inner light (intuition) |
| cover / uncover | felt patch over the light: hiding / showing a feeling |
| halo | boundary ring |
| cloud_in / cloud_heavy | mood cloud forms / rains |
| clouds_stack | three clouds: carrying everyone's feelings |
| cloud_ease | the cloud turns pale |
| clouds_away | the clouds drift off: letting go, "not mine" |
| scar | a stitched felt scar draws over the heart (a hurt you carry); portrait, room, mirror, doorway, bench |
| scar_heal | the stitches turn golden: mended, not erased |

### Body beats (people move, not only their faces)

These move the whole person: their light, scar, clouds and threads go with them. They work in every scene except `lineup` and `road`.
In `umbrella`, only the other person moves; in `lens`, only me. Lint warns if a scene can't show the beat.

| beat | effect | use it when the line says… |
|---|---|---|
| lean_in | leans toward the person they face | listening, caring, being drawn in |
| lean_away | leans back, away | too much, pulling back |
| step_back | a step back into the room (smaller) | distance, a boundary |
| step_in | a step forward, closer to us | courage, showing up |
| slump | the shoulders drop, the body sinks | tired, heavy, drained |
| straighten | stands tall again (undoes lean, step and slump) | recovered, steady, the turn |
| turn_away / turn_back | flips to face the other way and back, like a paper card | hurt, ignored, leaving it behind / returning |
| enter_left / enter_right | walks in from that edge (starts off-screen) | someone arrives |
| exit_left / exit_right | walks out that side | leaving, letting go |

A body beat is a great **key beat**: `{ "on": "heavy", "do": "slump", "key": true }`. To start a shot already moved, use `start`, e.g.
`"start": { "dy": 30, "lean": 0.05 }` (slumped), then `straighten` on a hopeful word.

**Cast presets:** `girl` (heroine), `bob`, `woman`, `man`, `boy`, `bearded`, `child`, `elder`, `figure` (background).
**Moods:** `sad` (sad face + cloud), `happy`, `calm`, `tired`.

## Good habits that cheap models forget

- Pick beat words that are **in that shot's lines**. Prefer the key noun or verb ("crying", "listen", "heavy"); avoid "the", "a", "it".
- The first shot is the **hook**: something visible happens on the hook word (a tear, a thread, a cloud, a pop_in).
- The last shot shows the **core picture in its warm state** (`ease_all`, `smile`, `halo`, `sunrise`…). The director ends it by opening out to the whole scene.
- Keep the heroine (`girl`) as "me" unless the topic is about men or children.
- When the lint or QA says something, change only what it names.
- A symbol's `on` word must be in that shot's lines, just like a beat's. Change a symbol on the word that names the change ("refill" → battery `to: 1`).
- Don't stack more than 3 symbols on one shot; the reference reels show ONE idea at a time.

## Examples (copy and adapt)

`examples/you-just-know`, `examples/why-everyone-tells-you`, `examples/same-gift-different-rules`. Each has `script.json` and `scenes.json`, plus `data/` timing to re-render without the voice step.
All three are kit 3 (since 2026-11-13): `role` on every shot, no cameras, a core picture shown cold and warm, and body beats (`lean_in`, `slump`).
`studio/projects/2026-11-13_social-hangover/` is a fourth good model, with its `plan.md` picture plan.
`studio/projects/2026-11-13_social-hangover-v2/` is the same reel re-cut with symbols, chapter notes and the `stage` scene (the battery callback runs through it).

## December 2026 additions (RM_december batch, 2026-12-06)
script.json options, all off by default:
- `"caption_font": "Georgia"`: font for the caption, hook card, banner and cards. Any font on this PC by name. Tested: Fraunces (default), Georgia, Segoe Print, Candara (also fine: Constantia, Bookman Old Style). Change it every 5 reels.
- `"banner": "READ THE CAPTION"`: red pill with a bouncing down arrow at the top for the whole reel (Type B).
- `"cards_at": 9`: from that line on, the scene dims and 4 numbered face-down cards are dealt in (Type B ending). Lint then allows a last shot that is not "warm", and a `"format": "short"` reel may have 10 lines.
- `"sfx_soft": true`: editing sounds become harp, bell, chime and paper (sfx/pixabay), 13-18 dB under the voice.
- `"music_norm": "rms"`: level a downloaded music file by average loudness (use with `"music_db": -5`, `"music_duck": 0.3`).
- `"finish": {"look": "pain", "calm_from": 12}`: used by `tools/finish.py` after render (see below).

After render: `python ../../engine-lab/tools/finish.py .` makes `renders/<name>_final.mp4` = vignette + the hook emotion's look and
ambience (pain, fear, validation, aspiration; owner-approved recipes in projects/RM_december/fx-test) and, from `calm_from`, the
calm close look. Without "finish" it adds only the vignette. It uses the current data/mix.wav, so a remix needs no re-render. Post the _final file.
