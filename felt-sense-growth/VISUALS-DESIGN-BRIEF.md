# Brief: new visuals for Felt Sense (for a new session)

Written 19 Dec 2026. Paste everything below the line into a new Claude Code session that starts in `D:\cluade-animations`.

---

## The owner's request, in their own words (lightly cleaned)

> "We will start a new session and generate new visuals. The old ones are repetitive and weird. Create 2–3 designers who make new visuals in our style only, but new graphics. Until now everything is a side face. We need front faces too. They get open hands, but they must not use a different style or a realistic style. Only the paper-cut style we use. But allow free hand."

## Your job

Set up **2–3 designer agents** (subagents) and lead them. Each designer works freely, but strictly inside our paper-cut style, and makes **new graphics** for our reels. You are the art director:
- give each designer a different area
- keep them inside the style
- compare their work
- bring the owner a small, clear set of options to choose from

Decide for yourself how to split the work and how many rounds to run.

## What Felt Sense is

An Instagram page of calm animated reels (40–55 s, 9:16) for sensitive people: empaths, people-pleasers, over-thinkers, "the strong one". Most viewers are women aged 25–44, watching in the evening, often alone. Every reel should make them feel *"someone finally sees me"*. The pace is slow and calming: long holds, a soft drift, no fast cuts.

**Wren** is the main character, and every reel is told through her:
- a girl with long dark hair and a **brand-red scarf**
- a **small star of light in her chest**
- the star is the page's signature: it dims (drained), tightens (anxious) and glows (safe)

For the next 45 days (24 Dec 2026 – 3 Feb 2027) the page is in a growth push with new series. They are in `felt-sense-growth/SERIES.md`:
- **Name It:** reels that end on a "FELT SENSE #NN · NAME" tag.
- **The Door:** short value reels with a paper card holding a question or line.
- **Sort:** 4 paper-object types: Lantern, Envelope, Sponge, Curtain.
- **Question-card carousels.**

Locked decisions are in `felt-sense-growth/decisions.md`.

## What's wrong now

The owner finds the current visuals **repetitive and weird**:
- **Almost everything is a side profile.** Wren faces right, with one dot eye, as in `felt-sense-growth/star-states-compare.jpg`.
- **The same few scenes keep coming back:** portrait by a window with leaves, the cafe, the circle, the room.

Start by looking at what we've made, so you can name the repetition precisely:
- `insta-animation/review/`
- `insta-animation/projects/*/review/`
- `insta-animation/engine-lab/examples/`
- the catalog of scenes and beats in `insta-animation/engine-lab/catalog.json`

## What we want

New graphics that make the reels feel fresh, while still clearly ours. In particular:
- **Front faces:** Wren and the other people seen from the front, and from three-quarter view. Real eye contact with the viewer, simple expressions that read on a phone (tired, holding back tears, relief, a small real smile), and hands that do things.
- **New framings and compositions:** over the shoulder, top-down onto a table, a close-up on the chest and star, hands holding a phone or a cup, two people face to face, Wren small in a big space. Anything that breaks the "girl in profile by a window" habit.
- **New places and props** that fit the new series:
  - the Door card moment
  - the sorting table with the 4 objects (Lantern, Envelope, Sponge, Curtain)
  - everyday spaces where these feelings happen: the kitchen at 2 AM, the bed with the phone glowing, the family dinner table, the office desk, the bus window
- **Fresh metaphors** for feelings, drawn as paper objects.

The designers have **open hands**: invent poses, scenes, compositions and props freely.

## The one hard rule: our style only

**No other style and no realism.** Everything must look like our **Soft Paper Cut** style. "Free hand" means freedom in *what* is drawn, never in *how* it looks. The style is defined in the engine (read `insta-animation/engine-lab/engine/core/paper.js`, `people.js` and `MAKE-A-VIDEO.md`):

- **Material:**
  - every shape is a sheet of matte felt or cardstock with grain, a soft rim and a soft drop shadow
  - no flat fills, no outlines, no gradients that look digital
  - shadows are a deep shade of the wall colour, never black
- **Layers:** the scene is built from stacked paper planes with visible depth. Far layers are paler.
- **Colour:**
  - one hue family per palette (the palettes are in `paper.js`), plus earthy neutrals
  - **brand red is saved for Wren's scarf and the caption's key word**
  - coats are a value step darker than the wall, so figures separate
  - the warm turn near the end moves the frame towards dusty rose or amber
- **People:**
  - simple, rounded paper shapes, cream skin, soft blush on the cheeks
  - dot eyes, very small or no mouth
  - no noses with detail, no realistic anatomy, no textures of skin or fabric beyond the felt grain
  - a front face must keep this same simplicity: two dot eyes, blush, a tiny mouth line; emotion comes from the eyes, brows, head tilt and posture
  - Wren must stay instantly recognisable: same hair, same red scarf, same star
- **Mood:** calm, soft, a little melancholic, warm. Never cute-cartoon, never anime, never a 3D render, never a photo.

If something looks great but breaks these rules, it's out.

## Where and how to work

- **Our reels are drawn in code** by the engine in `insta-animation/engine-lab/`: JavaScript on canvas, rendered with `tools/capture.mjs`. New graphics only count if they can live in that engine.
- **Concept sketches are optional.** The `codex-bridge` skill can make concept images with ChatGPT. Use them for reference only, judge them against the style rules, and don't put them in reels.
- **Work in a copy, never the live engine.** Another session is editing `engine-lab` right now (end tag, star moment, Door card), and reels PK01–08 are being built with it. Make a copy, for example `insta-animation/design-lab/`, and put each designer in its own subfolder.
- **Back up** anything you change, using the existing `*.backup-<date>` pattern. Merging into the real engine happens later, only after the owner picks.
- **No commits, no posting.** The repo is public, so never touch secrets.

## What to bring back to the owner

1. **A short note on the repetition:** what keeps coming back now, and why it feels weird.
2. **Each designer's best work** as still frames (1080×1920) in a contact sheet, plus a short draft clip of the 2–3 strongest pieces. Front faces must be included.
3. **A side-by-side** of old vs new for the same moment: Wren at the window in profile vs her new front-facing version.
4. **A simple pick list:** what's ready to merge into the engine, what needs another round, and what to drop.

The owner likes to see options and decide; talk it through with them before anything is merged into the real engine. Use plain English, short sentences, and no jargon without a one-line explanation.
