# Mascot asset check (2026-12-22)

Checked: all 37 PNGs in `gen/` (master 1, poses 9, hands 8, wardrobe 16, plates 3) plus the four contact sheets in `gen/previews/`, the README and `prompts.md` existence.

## What is good
- **Files are clean.** Every character/prop file is a 1254 x 1254 transparent PNG (real alpha, 0 to 255). The three plates are opaque 1536 x 1024, with the left 40 % left empty for the mascot.
- **The nine poses are one character.** Hood, body and tail are identical across all nine (the README says the master's body was reused, and the contact sheet confirms it). Only the eyes, brows, mouth and hands change. You can swap poses at the same origin with no jump.
- **Poses read at a glance.** Neutral / curious / confused / skeptical / surprised / thinking / whispering / aha / reveal are all clearly different, even small.
- **Wardrobe is on-model.** Same thick outline and flat colours as the ghost. Props use red, yellow, brown and one blue (the glass). Hands are in 8 usable states, including a grip-on-a-stick one for the wand/megaphone/umbrella.
- **Plates match the look** (cream background, black outline, halftone orange for the split).

## Problems to know about (none are blockers)
1. **No talking mouth.** The face is a black void with one small mouth per pose. A voiced mascot needs about 6 to 8 mouth shapes (closed, small, wide, O, smile, frown, teeth). These have to be drawn in code over the black face. This is the main missing piece.
2. **The "neutral" is not neutral.** `master.png` and pose 01 already have a side glance and a small smile baked in. Fine as a default, but we have no centred, straight-at-camera face for direct address ("you").
3. **Hands are pure black.** They vanish on dark backgrounds. Keep scenes light/mid-tone, or add a thin cream rim in code.
4. **Pose hands are baked in** and float away from the body. Fine for the style, but the separate hand pack (D-hands) will not align with them automatically; each needs an anchor point.
5. **Wardrobe needs placement data.** Each item is centred on its own canvas at arbitrary scale. Hats need a head anchor, the scarf, lei and swim ring need a back layer and a front layer (the README says so). Hats on a hood may sit oddly; needs a test.
6. **"Magnifying glass" reads like a hand mirror** (round blue lens, short thick handle). Acceptable, but a detective scene may want a longer handle.
7. **Size.** The character is about 800 px tall inside the 1254 canvas. That is enough for the mascot at about 40 % of a 1080p frame and for the occasional close-up. Not enough for a full-screen hero shot.
8. **Plates are simple.** The feed wall is a deliberately blurry phone grid; the split frame is only two flat halves with halftone. Good as backdrops, not as finished scenes.
9. **Provenance is still open.** The README repeats it: the original sheet's artist and licence are unknown. Please confirm where the sheet came from before anything built on it is published.

## Verdict
Usable as the base for the series. The next step is the rig: layer the face, add a mouth set, anchor hands and wardrobe, and write a pose table. The 20 s preview agent will test exactly that.
