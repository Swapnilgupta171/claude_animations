# Notes, look stage (2026-12-22)

## Weak spots
1. The code-drawn people are simpler than the ghost, whose lines come from finished art. The gap shows most in 06 and 08, where bodies are plain blocks and legs are stiff.
2. The ghost's gripping hand (05) has ragged finger edges at full size. It comes from the rig and needs new art.
3. In 05 the hands with scissors are partly cropped by the frame edge. They read as a detail, not at first glance.
4. In 06 the smoke is a cartoon liberty: she posted the car the day after the fire. She also lifts the cup, but it was reported in the cupholder. Redraw if the script leans on either point.
5. 07 is the plainest frame. The blank pinned note is filler.
6. The streamer repeats a lot on purpose. Topics that are not about clipping need their own lead character.
7. These are stills. The scenes take a time value and have idle movement, but I have not watched them move.
8. The mascot artwork's owner and licence are still unconfirmed. That blocks posting.

## Render time
A look frame takes about 0.4-0.9 s including PNG export. I have not timed a full Short.

## What a storyboard writer must supply, per beat
- Spoken line, start time and length
- Scene family and place, who is in it and their mood, and the single thing to look at
- Main colour, different from the beat before
- Caption words and the key word
- Mascot: absent, small, in the scene or big; pose, costume and where he looks
- Source label text or none; alleged yes or no
- One sound cue

## Rebuild (from this folder)
1. `python src/ghosts.py`
2. `D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe src/look.py` (add frame numbers to render only those)
3. `python src/sheet.py`

`draw.js` = drawing parts, `scenes.js` = scenes, `look.js` = the frame list. `tmp/` holds only scratch files and can be emptied.
