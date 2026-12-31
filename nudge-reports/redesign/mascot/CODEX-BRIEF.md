# Codex / ChatGPT brief: mascot assets (last Plus day, 2026-12-21)

Goal: turn the hooded-ghost mascot sheet into clean, high-resolution, consistent image assets that Claude
then rebuilds into an animatable SVG rig (blink, voice-synced mouth, pose switching, wardrobe layers).
Image generation is the one thing we cannot do without the ChatGPT plan, so today's jobs are ALL image jobs.
Claude does the SVG rebuild and animation afterwards (no deadline).

Reference sheet (attach to every job): `D:\cluade-animations\nudge-reports\redesign\mascot\reference-sheet.png`
Save results into: `D:\cluade-animations\nudge-reports\redesign\mascot\gen\<job-name>\` (create it).

Order and priority: A, then B and E (they need A), then D, then F. If time runs short, stop after E.

## Style lock (paste at the top of every prompt)

Character: a small hooded cream ghost-like spirit. Cream/off-white hood with soft folds and a wispy curled
tail. The face inside the hood is a solid black void with large white oval eyes with black pupils, expressive
black brows and a tiny cream mouth. Thick clean black outline, flat colour, 1930s rubber-hose cartoon look.
The hands are black mitten-style hands that float beside the body (no arms). Flat vector-style illustration:
no gradients, no shading, no texture, no text, no labels, no speech bubbles.

## Job A: master (1 image)

"Attached is a character sheet of a hooded cream ghost mascot with 9 expressions. Redraw ONLY the NEUTRAL cell
as one clean, high-resolution master illustration. [STYLE LOCK]. Keep the same head shape, hood folds, eye
design and slight 3/4 head turn as the NEUTRAL cell. Draw the hood and body WITHOUT hands and WITHOUT the spark
lines. Eyes open and calm, a small smile. Centred, fully in frame with generous margin, TRANSPARENT
background (isolated object, no floor, no shadow). As large as the image tool allows (at least 1024 px)."

Check: real transparent PNG, clean outline, same character as the sheet. Redo until it is right: everything
else is built from this image.

## Job B: the nine poses (9 images, one thread, master attached first)

"Attached: (1) the MASTER image, (2) the original 9-pose sheet. Create 9 SEPARATE images, one per pose:
NEUTRAL, CURIOUS, CONFUSED, SKEPTICAL, SURPRISED, THINKING, WHISPERING, AHA, THE REVEAL. [STYLE LOCK].
Every image must use the IDENTICAL hood, body, tail, scale and position in the frame as the MASTER, so the
images overlay exactly; only the eyes, brows, mouth, slight head tilt and the mitten hands change, as in the
sheet. Leave out the spark lines, question marks and labels (we add them separately). TRANSPARENT background,
same canvas size for all nine, one image per pose."

Check: flip between two poses, the hood must not jump. If it does, ask for that pose again "with the exact
same hood as the master".

## Job E: wardrobe (16 images, master attached)

"Attached: the MASTER mascot (for scale) and the sheet (for line style). Draw these 16 costume items, each as
its own image, flat colours, the same thick black outline and rubber-hose style, front view, centred,
TRANSPARENT background, no mascot in the image, no text. Size each so it would fit the master's head or body
at the same scale. The face is a black void, so keep face items in bright colours that read on black.
1 brown detective fedora with a black band. 2 fake grey-white beard and moustache as one piece.
3 round sunglasses with bright yellow frames. 4 red baseball cap. 5 headphones that fit over a hood.
6 handheld megaphone. 7 handheld magnifying glass. 8 black magician top hat. 9 magic wand with a white tip.
10 small red bow tie. 11 flower garland (lei) in pink, orange and green. 12 yellow and red swim ring.
13 straw sun hat. 14 small beach umbrella. 15 red and white fan scarf. 16 foam finger, red."

## Job D: hands (8 images, master attached)

"Using the black mitten-hand style from the attached MASTER and sheet, draw 8 single RIGHT hands, each its own
image, TRANSPARENT background, same size and line weight: 1 relaxed. 2 open palm up (presenting). 3 pointing
with one finger. 4 fist. 5 cupped beside the mouth (whispering). 6 resting under the chin. 7 shrug, palm up
and tilted. 8 gripping a thin stick (to hold props). No arm, no sleeve."

## Job F (optional): thumbnail and scene plates (3 images, 1536x1024)

Picture only, no text and no logos and no real faces; keep the top and bottom 80 px plain (cropped to 16:9) and
the top-left empty for a headline. Mascot is added later, so leave a clear empty area for it.
1 Feed wall: a smartphone filling the right 55% of the frame, its screen a dense grid of blurry video
thumbnails in red, yellow and teal, nothing readable; left 40% empty cream. 2 Split frame: left half flat
cream, right half saturated red-orange with a halftone dot pattern, empty centre. 3 Detective board: a cork
board with red string between blank photo cards and pins, nothing written on it, empty space on the left.

## After the jobs (Claude does this)

1. Rebuild the mascot as a layered SVG from the master and poses: body, eyes with moving pupils, eyelids,
   brows, 6-8 mouth shapes, mittens, effect marks (sparks, question mark).
2. Pose table (which eyes, brows, mouth and hands each pose uses), wardrobe anchor points.
3. 10-second proof: the mascot lip-synced to one voice line, blinking, two poses and one costume change.

## Notes

- Provenance: tell Claude where the reference sheet came from. If it is not yours, say so before anything
  built on it is published; the new images are redrawn from it, so the origin still matters.
- If you run jobs through Claude's codex-bridge instead of by hand, give the prompts as they are; pass the
  sheet and the master with `--ref`. Do not ask Codex to save images itself (bridge collects them).
- Cost guide from the bridge lessons: about 1% of the 5-hour limit per image, about 1.5 min each with a
  reference; 3 jobs can run in parallel.
