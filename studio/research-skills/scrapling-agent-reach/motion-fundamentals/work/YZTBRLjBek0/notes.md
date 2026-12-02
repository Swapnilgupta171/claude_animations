# Collage Animation in Canva, Stop Motion Tutorial (Lilly's Tech Tips, 13:07)

Legend: [SAID] = presenter said it, [SHOWN] = seen in frames, [MEASURED] = my ffmpeg frame-diff measurement on the 1280x720, 30 fps source (hold = frames between visible changes), [INFERENCE] = mine.

## 1. What defines the look

The finished piece plays at 0:00-0:14 (teaser) and again 10:48-12:45. It is a 16:9 sci-fi "robot origin story" collage. Ingredients:

1. **Stop-motion by page-stepping, very low frame rate.** [SAID] The film took over 600 Canva pages (0:00). Each page is a pose with a tiny duration: 0.1 s for hand-sweep steps (3:18), 0.2 s for the planet growth steps (4:42). [MEASURED] holds:
   - Planet grows (0:05-0:07, 10:55): exactly 6 frames per pose = 0.2 s = 5 fps. Very regular, no easing, the planet jumps in size each step.
   - Hand sweep / paper-tear reveal (0:07, 10:56): 6-frame holds early, then a repeating 1-1-1-3 frame pattern in the middle (roughly 10 fps, cuts at 3-frame cadence), i.e. it speeds up as the move accelerates.
   - Robot walking through locations (11:49-12:05): mostly 9 frames per pose = 0.3 s = about 3.3 fps. Some stretches 6 frames (0.2 s, 5 fps), and a few 2-3 frame holds when changing location.
   - Speech-bubble scene (12:15): 6-frame holds (5 fps) once the stepping starts.
   - Spaceship/hangar approach (11:12): 5-7 frames per pose, about 5 fps, pose-to-pose changes small.
   - Title-letter entrance (0:00, Canva "scrapbook" animation, not hand-stepped): changes every 2-3 frames, roughly 10-15 fps, jerky on purpose.
   So: one regime of about 3-5 fps for hand-stepped movement, about 10-15 fps for the built-in "scrapbook" pop. [MEASURED]
2. **Mixed media, flat cut-outs on photo backgrounds.** [SHOWN] Real stock photos (cityscapes, Great Wall, pyramid, Tokyo street) as full-frame backgrounds; a single cut-out character (robot, seen from behind) placed on top; AI-generated "scrapbook style" planet and spaceship as cut-outs. Scrapbook ransom-note letters (each letter a different torn-paper/magazine cut, different colour and size, slightly rotated) make the title. Speech bubbles are a crumpled-paper texture with a dark torn edge. [SHOWN]
3. **Unifying colour treatment.** [SAID] Duotone/sepia on the hand (2:40) and on photos (6:47, 7:00: peppermint duotone at 45%, sepia at 80%); retro filter on the space background (2:03). Sepia/tan robot against saturated photos; people in the final bubble scenes are partly duotoned yellow or greyscale. [SHOWN] Colour consistency is what holds mismatched photos together.
4. **Torn-paper edges as transitions.** [SAID/SHOWN] A "paper tear" element (8:06-9:06) is stacked twice on a split image so two halves peel apart and reveal the next scene (also at 10:57 in the finished film). The tear is a white ragged strip, about 1-3% of frame width.
5. **Film-dust and light-leak overlay.** [SHOWN] The intro uses an "old TV" video as background (1:00) with orange/red light leak, scratches and speckle. [MEASURED] The overlay is animated at about 10 fps (diff pattern 0 / 0.8 / 1.5 repeating), independent of the foreground hold.
6. **Scale as depth.** [SAID] Enlarge an object per page to bring it toward the viewer, shrink to move away, lower opacity for extra distance (9:29). Walking uses the same trick: enlarge the background each page and bob the subject (10:12).
7. **Drop shadow:** no real cast shadow on cut-outs in the cityscape scenes; the robot just sits on the photo. A soft dark shadow appears only under the spaceship line-up on the hangar floor (11:10). [SHOWN] Depth is carried by scale and layering, not shadows.
8. **Jitter.** [MEASURED] I found no random per-frame wobble ("boil") on the cut-outs: when a pose holds, the pixel difference is 0.0 between frames, so each pose is perfectly still. Movement comes only from deliberate position/scale steps. The robot bob (see workflow) is the only positional jitter: a few pixels up/down between two guides. The only continuously live things are the dust/grain overlay and slow fades.
9. **Hard cuts and slow fades.** Scene changes are hard cuts (single-frame diffs of 40-90 on a 0-255 scale). The ending fades to black slowly (12:36, diff about 0.2 per frame). [MEASURED]

## 2. Presenter workflow (tool-neutral)

1. Start a 16:9 project. Place a film-leak/old-TV clip as the background, lay the title with individually cut scrapbook letters, add a hand-drawn-font subtitle (0:45-1:40).
2. Give letters a pop-in entrance and the subtitle a typewriter reveal; the next scene's background is placed behind the first as a hidden layer (1:40-2:10).
3. Sweep transition: take a cut-out hand, rotate and flip, give it a duotone. Split the page into tiny time slices (0.1 s), and on each slice nudge the hand forward and re-crop the background and letters so the hand appears to wipe the old scene away (2:10-4:00).
4. Generate an AI planet in a scrapbook style, shrink it to a dot, step it larger page by page at 0.2 s per page until it fills the frame; hold the last full pose for 3.5 s with letters, an animated arrow, slow rotation and a small looped float path (4:00-6:15).
5. Build the next scene: sky photo with a duotone, cut out a warehouse (background remover), edit a sign to read the title via AI, group sign and photo (6:15-7:30).
6. Paste the new scene behind the planet, duplicate the planet, crop one copy left half and one right half, add two stacked tear strips, group each half with a strip. Step the halves apart while raising the factory layer (7:30-9:00).
7. Depth scene: place the character behind the spaceship, grow/shrink it across pages for approach/retreat, optionally reduce opacity (9:00-9:50).
8. Walking scenes: put the character centre; two guidelines a few pixels apart just above it. Each page: enlarge the background a little and move the character between the two guide lines (10:00-10:30).
9. Play the full film (10:48-12:45); music was AI generated (12:43).

## 3. How the video is presented

Screen recording of the editor with a purple click-highlight circle, voiceover, no face. Scene by scene, timeline and zoom shown (500% thumbnails to see tiny slices). Four scenes taught out of many (the film is 2:00, tutorial is 10:45). The final film plays uncommented, then a robot mascot sign-off with a caption. Sound design only mentioned in one line. Not much theory; the exact numbers are 0.1 s and 0.2 s page durations, 500% zoom, 45% / 80% duotone intensity, 3.5 s hold.

## 4. Recipe for code (INFERENCE, not said by the presenter)

**Frame-hold rate.** Render internally at 30 fps but quantise motion to holds:
- Calm stepping (character, camera push-in): hold 6 frames (5 fps, 0.2 s). For slower, heavier motion use 9 (3.3 fps).
- Fast pops (letters, paper pieces, wipes): hold 2-3 frames (10-15 fps).
- Accelerating moves: start at 6, drop to 3 mid-move, as the hand/tear reveal did.
- Never ease inside a hold; step size is constant or slowly changing. Hold the final pose 1-3 s.

**Step sizes.** Scale-in: roughly x1.25-1.5 per step for a dot-to-full growth over about 14 steps (planet goes from 4% to over 100% of frame width in about 3 s). Depth push-in on a background: +2-4% per step. Walking: background +3% per step, subject bob 6-12 px at 1080p, alternating up/down, 1 step per hold.

**Jitter.** The source has none on the poses, so for the user's paper-cut look add only tiny optional "boil": ±1-2 px translate and ±0.5 deg rotation per element, re-rolled each hold (not every frame), seeded so reruns are identical. Keep it off for text so captions stay readable.

**Texture and edge layers.**
- Cut-out edge: 2-3 px lighter paper rim (white or cream) around each shape, slightly irregular (displace the outline with noise); this is what reads as scissors-cut.
- Torn edge: irregular polygon with a white fibrous strip 6-14 px thick, used as a transition strip.
- Paper grain: a multiply overlay at 8-15% opacity, static per scene.
- Shadow (optional): soft offset 4-8 px down, blur 8-14 px, 20-30% black, only for stacked paper layers; skip on photos.
- Dust/leak overlay: 10 fps loop, screen blend, 10-20% opacity, independent of hold timing.
- Colour: one duotone/sepia LUT applied to every photo and cut-out of a scene at 45-80% strength.

**Pop on / off.**
- Pop-in: 3-4 steps over 0.2-0.3 s: scale 0.6 -> 1.1 -> 1.0, rotation -6 deg -> +3 deg -> 0, one step per 2-3 frames.
- Pop-out: reverse, or cut instantly (the source mostly hard-cuts).
- Letter-by-letter titles: stagger 3-5 frames per letter, each with its own tilt (±8 deg) and colour.
- Tear reveal: two halves with torn-strip edges slide apart in steps of 3-5% width per hold while the next layer rises.

**Fit to the paper-cut style, keeping the calm tone.**
- Take the cadence idea (hold 6 or 9, constant steps) but only for one element at a time; keep the rest on a calm eased drift or still. A whole frame stepping at 5 fps reads as jittery/energetic, which the warm calm tone would not want.
- Prefer the 9-frame (3.3 fps) hold for hero motion and soft, tiny step sizes; avoid the 1-1-1-3 frantic pattern.
- Use the torn-edge strip and cream cut rim, in the user's warm palette, as the signature; skip hard colour clashes and heavy light-leaks, or drop them to 5-8%.
- Pop-ins: use only the small overshoot (1.0 -> 1.05 -> 1.0), no big tilts.
- Fades instead of hard cuts for the closing line, as the source ends with a slow fade.
