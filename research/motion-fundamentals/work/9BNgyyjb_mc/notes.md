# Notes: "Turn Canva Into a Vox-Level Editing Machine" (Lilly's Tech Tips, 36:01)

Legend: [SAID] = narrator states it, [SHOWN] = visible in frames/bursts, [INFER] = my inference.
Bursts used (6 to 8 fps, 320px tiles): 0:00 title build, 0:07 lines/globe, 0:10-0:20 vertical "road" slide, 0:30 timeline, 1:31 Model T, 1:41 truck/trees/sign, 1:44 truck, 2:00 bar chart, 2:14 article, 2:24 title magnify. Frame timings are approximate (+/- 1 frame at 6 fps = 0.17 s).

## 1. How the video is presented
- 0:00-2:40 shows the FINISHED sample video (a Vox-style "How do cars shape our world?" explainer, ~2.5 min, with narration). Then 2:44-35:20 is a Canva screen recording with narrator voiceover, cursor highlighted by a magenta ring, keyboard shortcuts shown as on-screen key labels. 11:00-12:04 is a sponsor read (Brilliant), 17:46-18:54 an ElevenLabs voiceover segment. The sample is built so the voiceover leads: every visual is placed after the sound is made. Ends with "sound design is the next tutorial" (so no SFX/music are covered here). Template sold on Patreon.
- Structure of the sample [SHOWN]: title card -> vertical "time travel" slide -> repeating timeline scenes (year + marker + title + cut-out) alternated with wood-table photo collages -> vehicle scenes (cars drive, trees/signs/houses pass) -> animated bar chart -> blueprint sketch -> newspaper with highlighter -> magnifier iris to "How much of the world are we willing to reshape?" -> credits over archive footage.

## 2. Palette and look (scene-setting, 2:44-5:50, 7:32-8:12)
Palette: near-black text, dark grey, one green accent, cream background (#EEEBDB-ish) [SHOWN 3:02]. Font: classic serif (Georgia Pro), uppercase title, tight line spacing [SAID]. A second hand-drawn/blueprint font (Louisville) for the sketch scene [SAID 15:18]. Yellow only for highlighter/sign. Cream background + 1 accent + serif is the whole identity.

## 3. Technique catalogue

### 3.1 Word-by-word title reveal synced to voice (19:31-20:41; result 0:00-0:07)
- Look: each word hard-appears (no fade) on its spoken syllable; wrapped over 3 lines; the green scribble underline under WORLD appears with the word. Burst: words land on ~2-3 frame steps at 6 fps (about 0.3-0.5 s per word, matching speech).
- Job: forces the eye to read at the speed of the narration, so text becomes a second voice rather than a static slide.
- Ingredients [SAID]: duplicate text layer, one layer per word, each placed in its final position, element-timing start = word onset in the audio waveform; delete the base layer.
- Timing: starts exactly at voice onset; no easing, pure on/off.

### 3.2 Building a title frame (3:17-5:13; result 0:05-0:09)
- Hand-drawn scribble underline under the key word (green), dashed box built from four line segments (weight 9, dashed), small cut-out car on top and globe on bottom, with the top and bottom dashed lines cropped to leave a gap for them [SAID]. Corner decorations: green organic grid and a small blueprint-floorplan snippet in the other corners.
- Job: frames the question, signals "documentary", gives the dead area around text some life; corner marks anchor the frame so the layout looks designed on every page.
- Reveal order [SHOWN burst 0:00]: words -> underline -> car pops (about 1 frame, hard pop) -> dashed lines wipe outward from the car in both directions (about 12 frames at 6 fps = ~2 s total across the box, drawing clockwise). [SAID 20:41-21:16]: top line wipes right-to-left, bottom line opposite, "highest speed", both start just after the car appears; each side line starts as the previous one nears the end (chained draw-on).

### 3.3 Paper/dust texture on only the elements (5:13-5:48, 35:22)
- A dust texture element set to the SAME colour as the background and laid over everything: the paper stays flat but the ink/images look printed/worn. Tile it in a grid to cover the canvas, group it, keep non-textured layers above the group. Texture is added last so layers stay editable [SAID 7:32, 35:22]. The "NOT TEXTURED / TEXTURED" comparison at 35:34 shows the difference [SHOWN].
- Job: stops flat vector look, glues photos and type into one material.

### 3.3b Image matching (7:00, 8:02, 10:24, 13:57)
- Desaturate or tint mismatched photos so they share a palette (train yellow removed; antique wood desaturated for "faded"; X-Pro filter on the driver for retro). Soft circular blur shadow placed under every vehicle cut-out, behind it [SAID 10:24]. Cut-outs made with background remover; transparency lowered to ~partial to put the driver "behind the window" [SAID 13:16].
- Job: cut-out collage reads as one scene; the contact shadow makes flat PNGs sit on the ground.

### 3.4 Vertical "time travel" slide through stacked pages (21:16-22:38; result 0:09-0:22)
- Look: a long dashed vertical line; scene pages are stacked 0.5 s each with slide-up (then slide-down) transitions at maximum duration, so the content (cars from different eras, a top-down motorway) drifts continuously like one long scroll, while the dashed line stays fixed [SHOWN burst 0:07-0:20]. Cars of successive eras rise past; motorway strip moves downward at about 100-170 px per 8 fps frame in a 320 px tile (crosses the frame in roughly 1.5-2 s).
- Job: "going back in time" feel and a bridge to the first timeline marker; also a seamless way to move elements across pages.
- Ingredients [SAID]: ~10 duplicated pages x 0.5 s, slide transition direction up/down, each transition set to max duration so pages never rest; place era-specific cut-outs on the page that matches the spoken word ("Way back, before cars...").
- Timeline stop: marker pops on ("pop, on enter") just as the voice says "here"; date uses typewriter; image uses sketch animation; title uses ascend by words; pen stroke and arrow use wipe; all staggered in sequence (22:38-23:12). Result [SHOWN burst 0:30]: marker appears first, digits type in 4 characters over ~0.5 s, image grows up from the bottom ~0.8 s.

### 3.5 Timeline scene template (5:48-7:32, 8:54-9:48; result 0:32, 1:07-1:39)
- Look: central dashed vertical line, green ring marker, year in big serif on one side, title on the other with a scribble underline, cut-out photo, hand-drawn arrow; the next entry mirrors to the opposite side. Entries alternate left/right.
- Job: orients the viewer in time; consistent template makes each new era instantly legible; the layout does the "when" so the narrator only has to say "what".
- Exit [SAID 26:15, 26:52]: timeline elements get wipe on exit, set to leave just before the page transition.

### 3.6 Photo collage on wooden table (7:32-9:48; result 0:22-0:59, 1:33-1:50 area)
- Wood photo (desaturated) as full background; polaroid frames with period photos rotated slightly; a notebook-paper strip as the title with the text typewriter-ing on (burst 0:24: "CHANGED THE WORLD" types in over ~10 frames at 6 fps, ~1.7 s); film-frame video overlay with old train footage; photos enter with the "tumble" animation, each timed to a narration cue (23:46-24:22).
- Job: the "archive/found evidence" beat; contrasts with the clean cream timeline, so the video rhythm alternates diagram / evidence.

### 3.7 Vehicle driving scene (9:48-13:57, 24:57-30:03; result 1:19-1:51)
- Look [SHOWN]: a single vehicle cut-out stays centered; trees, road signs, row houses and a city skyline fly past right-to-left at constant speed; wheels spin; the driver bobs. A match-cut between eras: Model T slides out left, truck slides in (burst 1:41: ~1 s slide, then truck rests).
- Ingredients [SAID]: (a) wheels separated with Magic Grab (brush sized to wheel diameter; flipped images must be exported to PNG first), each wheel given a rotate animation at max speed; (b) guideline along the wheel base so every vehicle scene shares one ground line; (c) trees/signs start off-screen "with a few pixels showing" and are dragged right-to-left with a custom path, held straight with Shift, movement style "Steady" (linear, no ease), speed raised; (d) driver gets a custom path nudged up/down for a bumpy road; (e) duplicate passing props and offset start times for repetition; (f) page transitions: slide with left-to-right and 1.5 s (Model T -> truck), none between truck and SUV for a match cut [SAID 28:44].
- Measured [SHOWN burst 1:44]: a tree crosses the full frame in ~5-6 frames at 8 fps = ~0.7-0.9 s; sign about the same; a new prop every ~1-1.5 s. Tree/sign are on different layers behind the vehicle (tree behind the truck, passing the cab).
- Job: gives a static still picture constant motion, parallax (props behind and in front), and tells "speed" literally; the era change (Model T -> truck -> SUV, "bigger, faster, louder") is shown by swapping the car on the same ground line.

### 3.8 Stacked scene build on spoken lines (28:44-30:03)
- Row houses (duplicated, grouped) slide past on "It shaped how we lived", second copy starts right after the first, then a city skyline photo covers the full height "where we worked", then a hard cut to a one-word card ("BUT") with slide transition 1.5 s into the chart [SAID]. One element per spoken clause; each starts when the clause starts.

### 3.9 Animated bar chart by "Match & Move" (13:57-14:57, 30:44-31:56; result 1:55-2:12)
- Build: grid lines (weight 1), 3 bars in alternating colours, labels on top, a title, year under the axis. Duplicate the page per time step and change bar heights and the year. Transition between pages: "Match & Move", 1.5 s, each page 2 s, years use typewriter (both in and out) with timing placed outside the transition [SAID].
- Result [SHOWN burst 2:00]: the bars glide smoothly to new heights over ~1-1.5 s (e.g. the orange bar falls in ~6 frames at 8 fps, then holds) while the label tracks the bar top and the year retypes letter by letter (~0.1 s per letter).
- Job: makes data feel live without a chart engine; the bar chart tells the trend in 2 s per step.

### 3.10 Blueprint sketch with callouts (15:18-15:54; result 2:05)
- AI-generated pencil/blueprint car on grid paper, title in a hand font, hand-drawn arrows pointing at features with one-word labels ("cleaner", "quieter"). Car gets a "sketch" (draw-on) animation, labels appear when spoken [SAID 31:18].
- Job: the "explainer diagram" look.

### 3.11 Newspaper highlighter and zoom (15:54-16:32, 31:56-33:12; result 2:17)
- Newspaper rebuilt as text (grouped), baseline animation at slow speed; highlighter marker element stretched by overlaying two copies (rather than enlarging, to keep thin) with a left-to-right wipe; page duplicated, text group moved to expose the next passage, "Match & Move" 1.5 s between the pages to scroll the text, second highlighter wipes in outside of the transition [SAID].
- Result [SHOWN burst 2:14]: the article slowly scrolls up while the yellow highlight wipes across the line in ~0.5-0.8 s; second highlight is then drawn.
- Job: directs the eye to the exact claim being said; scroll plus highlight = "reading along".

### 3.12 Magnifier iris transition (16:32-17:10, 33:12-34:26; result 2:24-2:30)
- Build [SAID]: black rectangle larger than the canvas with a radial gradient (black stops, first with 0 opacity) leaving a clear circle in the centre; magnifier-glass element over the hole; grouped; later the gradient flipped to white. The magnifier gets a slow "Steady" swirly custom path as if searching the page, then is enlarged until its rim exceeds the canvas, linked to the next page with Match & Move at 2 s; the group fades out at the slowest speed on exit, and the title fades out as the transition ends [SAID 34:26]. The final title is the first scene reused with a new line of words (burst 2:24: 'HOW MUCH OF THE WORLD ARE WE WILLING TO RESHAPE?' typed ~2 words per 3 frames at 6 fps, then a small green subtitle appears).
- Job: a "search/investigation" metaphor and a bookend: the title card from the start returns, so the video closes the loop.

### 3.13 Credits (17:10-17:46, 35:00)
Archive footage cropped to 2/3 width, credits on the left over darker palette tone, text with a "merge" animation; thin line in the accent colour.

### 3.14 Voiceover and sync workflow (17:46-20:41)
- Voiceover generated first (ElevenLabs, "Ryan Wells"; speed slider lowered because the default was too quick; three attempts for the key opening line). All animation is built to audio; page durations are set so the next scene lands on a specific word (e.g. "butt", "It got bigger"). Rough timing first, fine timing "when we add sound design later" [SAID 34:44]. Words aligned by dragging element timing bars against the waveform at high timeline zoom (500%).

## 4. General principles shown (partly INFER)
1. Layering: background colour -> texture -> content -> small accents; props behind vs in front of the vehicle create depth [SHOWN]. Keep textures on top of a group only for what should look printed.
2. Palette discipline: 1 accent + cream; photos desaturated/tinted to match [SAID].
3. One new thing per spoken clause; text reveals at the pace of speech; "narration leads, visuals follow" [SAID/SHOWN].
4. Motion directs attention: wipe/draw-on lines point; highlighter wipes; pop only for markers; everything else slides on straight lines. Linear/"steady" motion for passing objects (no ease) [SAID], hard pops/cuts for text (no fade) [SHOWN].
5. Staggered chains: next element begins as the previous nears its end (lines, timeline items) [SAID].
6. Reuse a template (timeline page, chart page) so the viewer learns the grammar once [INFER].
7. Match-cuts and "match & move" keep a shared element continuous across scenes (ground line, bar, title) [SAID].
8. Contact shadows and ground line make flat cut-outs feel physical [SHOWN].
9. Rhythm alternates clean diagram scenes and dense texture-collage scenes [INFER].
10. Bookending: first title returns at end [SHOWN].
11. Sound was deliberately left to another video, so no SFX/music info here.

## 5. Transfer to 9:16 narrated shorts (ALL INFERENCE)

Best transfers (ranked):
1. **Word-synced kinetic text** (3.1, 3.12 end). Use per-word timestamps from the TTS/whisper, show each word with a 0-2 frame pop (scale 0.9->1.0, 4-6 frames out-quad, tiny 1.04 overshoot for the paper-cut style; hard cut for horror), 3-4 words max per line at 9:16. Keep the underline wipe (SVG path, stroke-dashoffset, 8-10 frames) under the key word.
2. **Draw-on dashed frame/line chain** (3.2, 3.5). SVG dashed rect: animate clip/mask or dashoffset from the centre outward, 10-14 frames at 30 fps (0.35-0.45 s); chain segments with a 3-4 frame overlap. A vertical dashed "timeline spine" in 9:16 is natural: marker pops (0.2 s, overshoot 1.15), year types in (3 frames/char), title wipes.
3. **Passing props / parallax drive** (3.7). Layers: sky/bg, far props (slow), vehicle (fixed), near props (fast, linear, no ease), shadow ellipse. Props translate x from +W+margin to -W-margin in 0.8-1.2 s, linear; wheels rotate at a speed matched to prop speed (px per frame / radius); add 2-4 px sine bob on the body at ~2-3 Hz. Suits the one-take "3D world" and the calm paper cut style; in tech-horror use a night road, fog, and a headlight cone.
4. **Highlighter wipe** (3.11): yellow rect (mix-blend multiply, slight rotation 0.5 deg, rough-edge mask) revealed by a left-to-right clip over 12-18 frames; put it in front of text only. Works in all styles (red marker in horror).
5. **Soft contact shadow + desaturated cut-outs** (3.3b): radial-gradient ellipse (opacity 0.3, blur) under every object; grade cut-outs to one palette. Free win in all styles.
6. **Same-colour paper texture overlay** (3.3): a multiply or soft-light dust texture with ~0.15-0.3 opacity over the whole frame in the paper-cut style; in horror use film grain plus scratches animated at 8-12 fps.
7. **Slide-stack / vertical "scroll" transition** (3.4): one tall composition translating on y with easeInOut (cubic) over 0.8-1.2 s, instead of ten pages; keeps a fixed dashed spine. Good for time jumps in 9:16 because vertical is its native scroll axis.
8. **Match-and-move** (3.9, 3.11): tween an element's transform/size between two keyframes (e.g. bar height, text block position) with easeInOut over 1.0-1.5 s; for charts, keep bar labels attached to the top. Short-form chart: only 2-3 steps, 1.2 s each.
9. **Magnifier / iris reveal** (3.12): radial mask (circle expanding via mask-image radial-gradient or canvas clip) with an overlay lens PNG; 1.5-2 s ease-in zoom to cover the frame; reverses as a closing bookend. Strong in horror (dark vignette with a flashlight circle that searches with a smooth noisy path, slow).
10. **Polaroid wood collage with tumble entries** (3.6): each photo drops with rotation (+/- 6 deg to 0, y -40 px, 6-8 frames easeOutBack) on its cue; fits paper-cut very well.

Less transferable: Canva-specific tools (magic grab, background remover) - in code you prepare cut-outs/wheels as separate PNG layers beforehand; widescreen layouts (timeline left/right alternation needs a single-column rework: year above, image below).

Style fit:
- Calm paper cut: items 1, 2, 3, 4, 5, 6, 10; easing out-cubic/out-back, warm cream + one accent, typewriter for dates.
- Tech-horror: items 1 (hard cut, glitch/flicker instead of pop), 3 (night road), 6 (grain), 9 (flashlight), 7 (slow descent through darkness), with typewriter text in monospace and red highlighter; avoid bouncy overshoot and cute scribbles.
- Stick figures / one-take 3D: 3, 5, 8 (charts), 1.

Notes on cadence: the sample changes picture roughly every 1.5-3 s and gives every spoken clause an element. This matches the user's own rule "a new picture per line / max 5 s shot" [INFER; consistent with their memory].
