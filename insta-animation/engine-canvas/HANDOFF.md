# Canvas trial · handoff (updated 20 December 2026, Claude)

Run from `D:\cluade-animations\insta-animation\engine-canvas`. Read MAKE-A-VIDEO.md and canvas-catalog.json. The player routes `style: canvas` through engine/spec.js to engine/canvas/bridge.js. The shared player still draws the timed captions and the hook. tools/make.py runs Kokoro, Whisper, lint, cues, mix, QA, the contact sheet, chunk rendering and local delivery to `../videos/`. tools/mix.py ends the owner's WAV on the final frame.

~~~powershell
$py='C:\Users\Lenovo\AppData\Local\Python\pythoncore-3.14-64\python.exe'
$env:TEMP='D:\cluade-animations\insta-animation\engine-canvas\.runtime'; $env:TMP=$env:TEMP
& $py -B tools/make.py <project>                 # full build
& $py -B tools/make.py <project> --draft         # stop after QA and the sheet
& $py -B tools/make.py <project> --from lint2    # after a scenes.json-only change
~~~

## Delivered and verified (20 Dec 2026)

| Reel | Folder in ../videos | Frames | Length | Notes |
|---|---|---|---|---|
| Door sample | 2026-12-20_door-last-spoon-trial | 696 | 23.20 s | card hold 4.6 s, identical frames through the hold |
| Name It sample (#02 is a demo number) | 2026-12-20_name-it-heavy-day-trial | 1224 | 40.80 s | stitched tag with OUR NAME FOR IT chip |
| **Fresh reel test:** approved script CV05 "It Can Wait" (dt) | 2026-12-20_cv05-it-can-wait | 752 | 25.07 s | made with new.py and one make command; project in ../projects/2026-12-20_cv05-it-can-wait |

Each folder has the main MP4, the voice-only MP4, cover.jpg, caption.txt, script.json and scenes.json. The CV05 folder also has WISHLIST.md.

- `.runtime/verify.py --final` passes for both samples. It checks 1080×1920 at 30/1, video and audio length against data/lines.json, the main audio against data/mix.wav (0.9996), and the owner piano at its expected place (Name It 0.81, Door 0.30). Both files decode without errors.
- The mix logs show voice, the sad bed, the retention arc (0.8 s silence and an es-softriser before the reveal) and Earshot cues in every main mix. The voice-only cuts drop the music, as designed.
- Watched as frames at the cuts, hand contacts, card open and hold, star states and the tag. Joints connect through the ladle reach, the rail grip, the cloth to the cheek, hand to heart and the phone hold. The star is tight or dim in the hurt part and glows at the turn. Captions stay off faces. Motion was checked from frames and the sheet, not by watching at normal speed with sound. **The owner should still watch and listen once.**

## Fixed in this pass (backups end in `.backup-2026-12-20-claude`)

1. **Dropped frames.** `-shortest` cut 1–2 frames from every reel: in the last chunk (tools/capture.mjs), in the join (tools/render_chunks.py) and in the voice-only cut (tools/make.py). The audio is now padded and cut at the exact last frame. Name It had failed verify.py (1222 of 1224 frames); it passes now. Because capture.mjs changed, both samples re-rendered.
2. **Tag dot.** The stitched tag printed "FELT SENSE #02 ·" with a dangling dot when the name drops to line two (engine/canvas/studio.js). Line one now reads "FELT SENSE #02".
3. **Door lint.** lint.py ran the Name It verdict-flip check on Door scripts. It now skips that check for `pillar: door`.
4. **CV05 scenes**, fixed through the normal QA loop and not in the engine. The final 9.7 s shot was too still, so it is now split (H44 push-in, then C16 pull-back). A two-line hook card covered Wren's eyes; the hook now sits on one line.

## Known gaps (not fixed)

- **Card and caption overlap.** While a Door card is opening, the caption band repeats the card's words over its lower edge for about a second. That briefly puts three pieces of text on screen (card, caption, Door mark). The hold itself is clean. Possible fix: hide the caption while D-* shots open.
- **Drawings restart their expression.** A catalogue drawing always plays its own expression arc from the start. C16 starts sad, so a reel that cuts to it after a smile shows a frown again. There is no `startAt` offset option yet.
- **Tight star size.** In C17 and H43 the TIGHT star is a large paper rosette that covers part of the chest and the prop. This matches the library design; the owner may want it smaller.
- **Door piano.** The full 9.1 s piano on a ~23 s Door reel starts under the last spoken lines (the sample opts in). Door reels default to `end_sound: false`.
- **File naming.** In a project made with new.py, the main MP4 is named with the date prefix (`2026-12-20_cv05-it-can-wait.mp4`) and the voice-only file without it. The samples have no prefix on either.
- **No WISHLIST.md in the samples.** make.py warns about this; it is harmless.
- **Week 1 remaining.** CV01–CV04 and CV06–CV08 (in ../projects) still use the earlier field names (`tag`, `door`, `sort`). They need converting to this engine's format (`canvasTag`, scenes.json shots with cardText/holdSeconds) before building, as was done for CV05. CV08 is a carousel; this engine makes reels only.

Engine-lab, the design library, content-os and the approved CV scripts were not edited. Nothing was committed or posted.

## Hands (20 Dec, after owner review: "feels like a spider")

The old hand outline had four long, thin fingers spread apart with deep gaps, longer than the palm. Three copies of it were used across the scenes (arms.js `palm`, name/scene.js `hand`, studio.js `palm`), plus a spiky colleague hand in table/second.js. All four now draw one shared outline, `handPath()` in engine/canvas/arms.js: a compact palm, a short thumb and four fingers held together with rounded tips. The wrist joints are unchanged, so every hand still meets its cuff. Backups end in `.backup-2026-12-20-hands`. Tested in frames: bus rail, mirror cloth, hand to heart, phone in bed, two people, pen, desk push, colleague, card holders and bowl. Nothing has been re-rendered.

The owner rejected the CV01–CV07 scripts on 20 Dec; the series scripts are to be redone. Their canvas projects in ../projects stay only as engine test material.
