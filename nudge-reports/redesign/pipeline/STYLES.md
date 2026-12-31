# Styles

Approved looks: two for Shorts, one for long videos. Shorts and the long video do not share a palette.

## Default for new Shorts since 2026-12-26: Archive Wall with Nudge (9:16)

The owner locked it and made it the default on 2026-12-26. Real archive photos and documents pinned to one evidence wall, joined by red string, with Nudge on screen as the lip-synced narrator and one camera travelling between scenes.

- **Full rules, sizes, timings and build steps:** `D:\cluade-animations\nudge-reports\research\animated-doc-style\doc-nudge\STYLE-GUIDE.md`. Sample: `PREVIEW.html` in the same folder. It has its own palette, zones and motion, so use that guide, not sections below.
- **Needs 5 to 8 real, free-to-use photos or documents.** If a story doesn't have them, use Comic Collage.
- **Sideways moves:** the "never slide scenes sideways" rule still stands. The locked sample has three quick sideways travels; use down or diagonal first, three sideways at most.
- Shorts already made in Comic Collage stay as they are.

## Alternative for Shorts: Comic Collage (9:16), the default 2026-12-23 to 2026-12-26

The owner chose it ("we will keep the new style default"). The comic cartoon of section A, printed and cut out: our own drawings and freely licensed photos as paper cut-outs with a white edge, on torn printed sheets, on a cream desk with window-blind light and grain. Words come in with the voice.

**Motion rule (owner, 2026-12-23): few moving parts, smooth.** "Due to too many effects and moving parts, things are way more distracting." So:
- One thing moves at a time. What belongs to a scene is already on the page when it arrives.
- Words and later story beats fade up about 28 px in 0.45 s with a soft stop (GSAP power3.out). No slam, bounce, spin or shake.
- **Never slide scenes sideways.** Owner, 2026-12-23: everything moving right to left looked "like a ppt" and was "killing the mood". Scenes change with a clean cut on the spoken word.
- The camera slowly pushes in, pulls back or tilts about 5% per scene, and the choice changes from scene to scene. The main picture lands softly after the cut (0.6 s).
- Two or three story turns per Short get a push through into the next scene (`REEL.turns`).
- No popping stickers, drawn rings, loose scraps, dust flashes or fast jitter. Drawings move at 30 a second, not 12.
- Reference: the GSAP presets in the ui-ux-pro-max skill (domain `gsap`).

- Kit and how to run it: `shorts/collage/README.md`. It reads an approved Short from `shorts/format/<name>/` (drawings, words, timing) and never changes it.
- Section A still rules the drawing, colours, sound, truth marks and shape. Collage replaces its captions, background and cuts.
- Source and photo credits are paper slips at the top. ALLEGED tape and NOT PROVEN stay on every alleged thing.
- Long videos keep style B for now (owner: "for now create shorts only").

## A. Shorts: comic cartoon (9:16), the drawing base

Flat cartoon printed like a comic: thick ink lines, flat colours, halftone dots. Each spoken line gets its own drawn place. The owner chose it ("Yes, this look").

**Colours** (from `kit/shorts-look/src/draw.js`)

| Ink | Paper | Cream | Red | Yellow | Sky | Brown | Orange (the trick only) |
|---|---|---|---|---|---|---|---|
| `#050505` | `#FEF2E1` | `#FEECD5` | `#F40414` | `#FCDC04` | `#4CBCFC` | `#945434` | `#FF4007` |

Neighbouring scenes don't share a main colour. Darker shades of the same hues are fine; no new hues.

**Frame zones (1080x1920):** source label at x 56, y 226. Main picture y 270 to 1060, x 60 to 930. Captions centred at y 1150. Mascot y 1210 to 1700. Nothing important below y 1700 or right of x 930.

**Captions:** one to three words, Archivo at its heaviest, 104 px, cream with ink outline; one key word in yellow capitals on a tilted ink slab.

**Motion:** new picture every 2 to 4 s, never past 5 s; something moves in every shot; hard cuts on the first word; at most one whip or wipe; one big camera push, on the mascot's "why?" moment.

**Sound:** Wyzowl kit, at most one cue per cut, music drops about half a second before the turn, -15 LUFS.

**Truth marks:** paper "SRC" slip with outlet and date while a fact is on screen. Alleged things are dashed pencil with no scene colour, under yellow ALLEGED tape, and the voice says "alleges". Real photos only if freely licensed and credited (`shorts/photos/CREDITS.md`). Our drawings are labelled as ours when they stand in for real people.

**Shape:** hook (0 to 3 s), story, turn, proof, kicker; about 130 to 150 words for 40 s; end on the big-detective joke, no moral.

Full detail: `shorts/format/FORMAT-SPEC.md`, `shorts/STYLE-GUIDE.md`, frames in `shorts/format/look/`.

**Two engines, same look**

| Engine | Used by | Renders mp4 | Copy |
|---|---|---|---|
| frame renderer | Shorts 1 to 5 | yes | `kit/shorts-render/` |
| browser preview kit | Shorts 6 to 8 | not yet | `kit/shorts-look/` |

The AI-women Short has its own engine in `shorts/format/short-aiwomen/src/` (it plays the source reel inside the frame).

## B. Long videos: investigator edit (16:9, 8 to 10 minutes)

Approved in `newcut/long/preview-2min-v3.html`, carried into `newcut/full/preview-full.html`. The owner: "video is good".

**Colours:** ink `#141414` / near-black `#0f0f11`, cream `#f2eadb`, yellow `#ffd43b`, red `#e8382e`, blue `#3d7bff` as the second colour, muted brown `#6b5f4d`, green `#2fbf71`.

**Type:** Archivo, condensed uppercase for big words; monospace for source tags.

**Direction:** real clips, photos and article pages carry the facts, with source tags. Camera moves, whips, flashes on words. Free hand, but don't animate everything every second and don't let it sit (a calmer cut was "kinda static"). Clip sound off once narration starts. No bare black backgrounds. No dollar figures on screen.

**Script pattern "Hunch Chain":** cold open, title confirmed by about 0:45, how it got to you, why it keeps landing, the turn, three-round test ("Organic, or marketing?", 3 s timer), back to your feed, ending question. No next-video tease. See `script/SCRIPT-PATTERN.md`.

Engine copy: `kit/long-look/`.

## Voice

Young American adult, light rasp, close to the mic, dry and amused, like a friend letting you in on something.

## Profile

Name field, bios, channel description, captions and warm-up hashtags: `profile/PROFILE.md`. Picture: `kit/brand/avatar-red.png` (recommended) or `avatar-yellow.png`.

## Retired

The old rulebook and looks are in `nudge-reports/discarded/`. Don't build from them.
