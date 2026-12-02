# Notes: "The #1 Animation Principle (How To In-Between)" (NobleFrugal Studio, 12:40)

Sources: full transcript, all 8 contact sheets, and ffmpeg bursts at the constant/easing demos (5:33-5:50), halves/thirds/favors (7:10-8:00), the 24 fps ruler (2:15). Marked [INFERENCE] where it is my own reading, not the video.

The video is mostly definitions plus one 17-frame worked example. Its core claim: timing (when) and spacing (where) are the one truly fundamental animation principle. It is traditional hand-drawn 2D teaching, but everything maps to keyframes + easing.

## 1. Concepts taught

### Timing vs spacing (1:37-2:50)
- Motion needs two ingredients: time and space (the video says so directly).
- Timing = WHEN a drawing occurs (which frame number). Spacing = WHERE it sits on the canvas.
- Standard film/animation rate used throughout: 24 fps, so at most 24 distinct pictures per second.
- Example shown (2:09-2:45, ruler 1..24 with a small bird-like character): object at left on frame 1, right on frame 24. "Frames 1 and 24 are the timing, left and right is the spacing." Playing it gives left-to-right motion.
- Together they say when, where, and especially HOW it moves (title card 3:01: "Timing & Spacing = When & Where").
- The video's own summary at the end (12:00): if an animation "worked hard but turned out wrong", the cause is almost always timing/spacing. Motion = change of location/orientation over time.

### FPS vs DPS; ones, twos, threes (3:14-5:01)
- FPS = images the viewer sees per second. DPS = drawings you actually make per second.
- On ones: 24 fps, 24 dps (a new drawing every frame). On twos: 24 fps, 12 dps (each drawing held 2 frames). Threes: 8 dps. FPS is just the ceiling on DPS.
- Guidance given:
  - Ones for fast actions. Example (4:13-4:50): a run cycle in only 5 frames. On twos you only get drawings on frames 1, 3, 5 = 3 poses; on ones you get 5 poses, enough for the run poses. The sheet at 4:37 shows a 6-frame ruler with red arcs over 1-6 for the run.
  - Twos halve the workload and still look smooth. The presenter animates on twos by default.
  - Threes are "economic", can still look smooth "as long as you space your drawings wisely".
- Key statement (4:56): more drawings per second does NOT automatically mean smoother or better; good spacing is what makes it appealing.

### Two kinds of motion (4:56-6:06)
- Physics ("mechanics", 5:25 card shows a pendulum, a block, and a ramp) says an object either moves at constant speed or accelerates.
- Constant/uniform motion: gap between consecutive frames is equal. Burst at 5:33 shows a circle gliding across a ruler with evenly spaced ticks and a red dot marking the current position, looping left-right-left in about 2 s per sweep (ping-pong).
- Acceleration/easing motion: gap between frames increases (speeding up) or decreases (slowing down), or the object turns. Burst at 5:47: ticks are bunched tightly at both ends of the ruler and widest in the middle, i.e. slow in, fast middle, slow out. The circle visibly lingers at each end and zips through the centre.
- Four types of movement (card at 6:01): speed up, slow down, constant, speed up + slow down. Combining them "lets you animate any motion". He points to another video for details; not covered here.

### Dividing the space between drawings: halves, thirds, favors (6:25-8:00)
Worked set-up (6:25-7:10): a square moves from A to B with a breakdown C as midpoint. Animating on twos with 17 frames total: A on frame 1, C on frame 9, B on frame 17 (odd frames only, since twos).
- Ease-in (slow start) A to C built by halving:
  1. Draw frame 7: halfway between A and C.
  2. Draw frame 5: halfway between A and frame 7.
  3. Draw frame 3: halfway between A and frame 5.
  Result: frames 3, 5, 7 crowd close to A, growing gaps toward C. That is an ease-in. Note the order: you draw the in-between nearest the middle first and then work toward the key.
- Ease-out (slow end) is the mirror: frames 11, 13, 15 bunched toward B. Together, ease in + ease out = frames 1, 3, 5, 7, 9, 11, 13, 15, 17 (the 7:01 sheet shows the final chart with 13 5 7 | 9 | 11 13 15 17).
- Three ways to place an in-between:
  - Halves: take half of the remaining gap each time. Good when you have lots of frames to fill, because it is easy to eyeball and gives an even, gradual ramp. (7:13-7:30: red brackets on the vertical chart show the gap halving toward the key.)
  - Thirds: take a third of the gap. Builds or kills momentum faster, "snappiness". (Sheet label at 7:30-7:37 is THIRDS; the chart shows 3/5/7 and 11/13/15 labels tightly bunched.)
  - Favors: no measured fraction, you just nudge the drawing a little toward one key (it "favors" it). Snappiest of the three, best for fast acceleration/deceleration. Burst at 7:49-8:00: in-betweens (3,5,7 and 11,13,15 labels) sit almost on top of the keys, only a hair away, with a big jump left in the middle. Tip: with only four frames to fill an ease in/out, just favor both keys.
- Takeaway (my restatement): halves = gentle ease, thirds = punchier, favors = hard snap. Fewer, bigger steps in the middle and tiny steps near the key.

## 2. Workflow the presenter uses (8:00-12:00, in Clip Studio Paint)
Tools: Clip Studio Paint, pen tablet, a stopwatch app. Example: a character (the hammer-slam from an animated short) hits something with a hammer; set against grey storyboard-style key poses labelled A, A extreme, B, B extreme.

1. Draw keys, extremes and breakdowns (core poses; "the keys, extremes, and breakdowns"). Shown labelled A, "A extreme", B, "B extreme" (8:13 onward).
2. Decide how long the action takes: act it out in real life and time it with a stopwatch (8:25-9:00). He got just under 1 s.
3. Convert to frames: seconds x fps = frames. 1 s x 24 fps = 24 frames; because it was just under a second, he chose 17 frames (9:00).
4. Space the core drawings along the timeline according to the feel wanted (9:00-9:50). The slam should be quick; the wind-up slower. He animates on twos, so one in-between between 1 and 1a, two frames to fill between 1a and 2, and one in-between on the wind-up. "Maybe turn off colours, just look at the linework."
5. Plan each transition with a timing (and spacing) chart (10:05-11:15). For every pair of core drawings decide: ease in? ease out? both? constant? or no in-betweens? He notes it should really be called a timing and spacing chart. His decisions:
   - A to A-extreme: one frame to fill (frame 3 since on twos). Simple ease out, just one in-between.
   - A-extreme to B: two frames to fill. Put a couple of "favors" toward A (starts slow, then hits), to make the hammer slam impactful.
   - B-extreme to B: the in-between favors B (settles, as the drawing is interrupted).
6. Name each in-between by the frame number it lands on (11:14): in-betweens named 3, 7, 9, 13 (in that order on the chart, 7 before 9). Naming by frame makes the chart directly usable on the timeline.
7. Then draw the in-betweens following the chart (the video ends at the start of this step; the final animated clip is not shown inside the video).

Always the order: acting reference/timing, then keys, then spacing decisions, then in-betweens.

## 3. How the video is presented
- Intro (0:00-1:30): a title card, the list of the 12 principles with "9. Timing" highlighted (0:12), and sponsor-style talk about Clip Studio Paint (0:34-1:30, about 1 minute of the video).
- Two alternating visual modes: (a) overhead camera on his tablet, hand drawing, with timeline numbers overlaid in chalk-like lettering; (b) clean paper-textured explainer cards with bold stencil/outline lettering, pink-to-blue gradient titles, and hand-drawn pencil circles and rulers.
- Motion demos are tiny and loopable: a circle sliding over a ruler with a red dot marking position, ruler ticks drawn to show spacing. Frame-numbered rulers (1..24 or 1..17) are the main device.
- Charts are vertical lines marked A, C, B with numbered ticks and red bracket arcs to show the half/third/favor steps.
- Pacing: slow, one idea per card; few actual motion samples. The only full animated results are logos/clips at the start and end.
- It is abstract: no numeric easing curves or graph editor are shown; spacing is conveyed through tick marks.

## 4. What matters most for code-driven animation [INFERENCE: not stated in the video]

1. A spacing chart IS an easing function. Ticks on a ruler are f(t) sampled at each frame. Even ticks = linear (`f(t)=t`, "constant motion"). Ticks bunched at the start = ease-in (e.g. `t^2`, `t^3`). Bunched at the end = ease-out (`1-(1-t)^2`). Bunched at both ends = ease-in-out (smoothstep `3t^2-2t^3`, or cubic-bezier). Burst at 5:47 is a textbook ease-in-out ruler.
2. Halves, thirds, favors ~ steepness of the curve. Halving the remaining gap each frame (distance-to-target x 0.5 per step) is an exponential/"critically damped" approach; favoring is a much steeper (x^4, quint, or expo) curve; thirds sit in between. Roughly: halves ~ cubic, thirds ~ quartic, favors ~ quint/expo ease. That gives a mapping for choosing among power eases. Real code can use `ease = 1 - (1-t)^n` with n of 2, 3, 5.
3. Frame counts from seconds: frames = seconds x fps. At 24 fps 1 s = 24 frames; at 30 fps 1 s = 30 frames. Quick Shorts moves of 8-12 frames are about 0.33-0.5 s at 24 fps (0.27-0.4 s at 30 fps). Sampling a curve with fewer frames needs steeper easing to be noticeable: with ~4 frames, only extreme (favor-style) spacing reads.
4. Timing vs drawing rate: "twos" = hold each value for 2 frames. In code, quantise time (`t = floor(frame/2)*2`) to get a hand-drawn, stepped, paper-cut look; useful for the Soft Paper Cut style so it looks animated "on twos" rather than too smooth. Use ones for fast moves (whip pans, hits), twos/threes for ambient motion. The video says smoother is not the goal; appealing spacing is.
5. Keys, extremes, breakdowns map to keyframes. Keys = start/end poses; extremes = peak pose (wind-up, impact); breakdowns = mid pose that shapes the path (could be a midpoint keyframe that adds an arc or overshoot). The easing between each pair is chosen per segment, not one global curve, as in his A to A-extreme (ease out), A-extreme to B (favour A, i.e. slow start/snap) and B-extreme to B (favour B, settle). In a spec: each keyframe segment should carry its own ease name/curve.
6. Choosing the in-between by feel: slow wind-up (long hold, gentle ease), quick impact (short, hard ease-in). For cut-out rigs and camera moves: anticipation = ease-out into a short back-move, impact = very fast ease-in with minimal in-betweens, settle = a fast ease-out. Camera pushes usually want ease-in-out; a hard snap-in uses a strong ease-out.
7. Duration discipline: act out/time it, convert to frames, set segment durations before choosing curves. For Shorts, record target seconds per beat, then the frame budget per segment at the project's fps (30 fps for most video).
8. Naming/charting: store per-segment charts as data (from-key, to-key, frames, ease) so a spec-driven engine can generate every frame deterministically. The "name each in-between by frame number" idea corresponds to evaluating the curve at integer frame indices.
9. What the video does NOT cover (so don't expect it): arcs (listed among the 12 principles but not taught here), overshoot/follow-through, squash and stretch, secondary action, and numeric bezier curves. Arcs for rigs would need a separate source.
