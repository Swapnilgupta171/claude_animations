# 14 · Visual analysis of the tutorial video (measured from every frame + keyframes viewed)

**Method.** All **243,786 frames** (23.976 fps) were decoded at 192×108. For each frame: a colour-histogram jump and a pixel-difference score (cut detection), phase correlation (pan/tilt in px), log-polar phase correlation (zoom/scale), brightness and saturation. Cuts are frames whose jump stands far above the ±12 neighbouring frames, with a 0.25 s minimum shot. Then the middle frame of every shot was saved (`analysis/frames/`) and laid out in 81 labelled contact sheets (`analysis/sheets/`, index in `sheets/INDEX.md`).
Raw data: `analysis/frame_metrics.csv` (one row per frame), `analysis/shots.csv` (one row per shot).
**Limits.** Movement labels are reliable for live-action shots. Long screen recordings of Premiere (playback inside a window) often get a false "push-in/zoom" label. Animated paper-cut graphics can count as several short shots. Treat the numbers as ±10%.

## Headline numbers
| Metric | Value |
|---|---|
| Shots | **2,709** in 2 h 49 min |
| Shot length | median **1.67 s**, mean 3.75 s, 10th percentile 0.54 s, 90th percentile 8.0 s |
| Shot-length histogram | <0.5 s: 232 · 0.5–1 s: 523 · 1–2 s: 769 · 2–3 s: 376 · 3–5 s: 321 · 5–8 s: 216 · 8–15 s: 159 · 15–30 s: 80 · 30 s+: 33 |
| Long takes (≥ 8 s) | 272 shots = 85 of 170 min, mostly talking head and Premiere screen walkthroughs |
| Movement tags (a shot can have several) | static/locked-off 1,391 · handheld 620 · static-handheld 359 · zoom-out 325 · push-in 286 · tilt up 115 · tilt down 106 · pan right 85 · pan left 78 |

## Pacing per chapter (measured)
| Chapter | Shots | Cuts/min | Median shot | Handheld % | Mean brightness (0–255) | Mean saturation |
|---|---|---|---|---|---|---|
| Intro | 72 | 22.9 | 1.1 s | 39 | 138 | 114 |
| The Idea | 124 | 28.2 | 1.0 s | 29 | 122 | 69 |
| The Whiteboard | 140 | 15.2 | 2.5 s | 24 | 107 | 67 |
| The Story | 128 | 19.6 | 1.4 s | 37 | 98 | 79 |
| Planning Your Shoot | 161 | **34.6** | 1.0 s | 34 | 106 | 83 |
| Making the Music | 192 | 19.3 | 1.3 s | 38 | 98 | 80 |
| The Shoot | 799 | 24.9 | 1.5 s | **44** | 109 | 80 |
| The Edit | 492 | **10.6** | 3.4 s | 23 | 92 | 67 |
| Reviewing the Edit | 525 | 11.6 | 1.6 s | 40 | 104 | 64 |
| Grade, Mix, Packaging | 75 | 14.1 | 2.0 s | 39 | 89 | 62 |
| The Upload | 1 | — | one 139 s take | 0 | 53 | 62 |
Pattern: B-roll-heavy chapters (Planning, Shoot) cut fastest. Screen-tutorial chapters (Edit, Review) slow to 10–12 cuts/min. The ending is one continuous take.

## Pacing of specific sequences (measured)
| Sequence | Timestamp | Shots | Median shot | Handheld |
|---|---|---|---|---|
| Intro "credentials" montage | 00:00:13–00:01:00 | 33 in 47 s | **0.71 s** | 64% |
| Final film: construction montage | 02:21:34–02:21:50 | 16 in 16 s | **0.75 s** | 69% |
| Final film: last-day climax build | 02:34:31–02:34:53 | 22 in 22 s | **0.92 s** | 77% |
| Final film: fire → torch → animation | 02:01:49–02:02:08 | 12 in 19 s | 0.79 s | 58% |
| Interview / eyeline explainer | 00:46:47–00:47:40 | 17 in 53 s | 1.84 s | 6% |
→ Montages and climaxes run at about **1 cut per second**, mostly handheld. Explanations sit at 2–4 s, mostly locked off.

## What the frames show (from viewing keyframes)
### Presenter / talking head (Dan)
- **Medium close-up, centred, eye level**, slightly wide lens. He sits close to the camera and gestures into the lens. Hands often enter the frame (00:20:40–00:22:30, 00:47:15).
- **Backgrounds have depth and practical lights:** orange/red LED strips, a green shelf light, film posters, a big white asterisk logo, and a mixing desk with a monitor. Warm–cool colour contrast (orange set against a teal/green glow). (00:09:30, 00:20:40, 01:11:10)
- **Two camera angles on the talking head**: frontal and three-quarter. He cuts between them and uses **punch-ins** (same angle, tighter) as jump cuts (01:17:30 vs 01:18:30; test clip at 00:20:00).
- **Locations change by chapter** (studio, whiteboard room, hotel rooms in Mexico/India/LA, plane, Airbnb), so each chapter looks different.
- Whiteboard scenes: a **wide shot of him writing, back to camera**, plus **close-ups of the board** (00:12:44, 00:15:35, 00:16:10).

### Interviews in the Beast Philanthropy films
- Subject **seated**, framed **medium to medium-wide with the location behind them** (hospital on the hilltop, terraced valley, classroom). Shallow depth of field. **Off-centre** with lead room toward the X (02:32:15–02:32:46, 00:46:51–00:47:39).
- On-screen split-screen comparison: **"LOOKING INTO CAM" vs "LOOKING AT THE X"** (00:47:24).
- Narrators (Jimmy) stand **to camera**, centred, medium shot, in nature with a shallow background (02:00:00, 02:32:17).
- Local-language speakers get **burned-in white subtitles, centred low** (02:32:15, 02:32:46); spontaneous dialogue gets small captions ("Look at that one!", 00:53:38).

### B-roll language
- **Close-ups of hands and details** (drills, gloves, signatures on a solar panel, pens on paper) shot handheld at 0.5–1.2 s each (02:34:35–02:34:51).
- **Low angles against the sky** for effort/heroic moments (lifting panels, raised hands) (02:21:34, 02:34:47).
- **Faces smiling at the camera** inside a montage (02:21:37, 02:21:45).
- **Wide group shot, then a hero wide** of the result to close a montage (02:34:44, 02:34:52).
- **Time-lapse sequence for day → night**: sunset over mountains → dusk → moon and stars → the hospital silhouetted on the hill (02:32:53–02:34:33).
- **Animals / living things in shallow-focus close-ups at eye level** (dog sequence 00:53:20–00:53:47).
- **Behind-the-scenes proof of low angles**: Dan kneeling, lying in water, hiding under hay to get the shot (00:54:35–00:54:46).
- Darkness sequence: fire, a woman by firelight, a doctor with a head torch in blue light. The **match is on the light source** (02:01:49–02:02:07).

### Transitions and graphics
- **White flash/overexposure frames** carry cuts into and out of the animation and fire scenes (02:01:49 and 02:02:01: 0.3–0.5 s bright frames).
- **Paper-cut / torn-paper animation**: cut-out photos with white borders on beige paper, halftone maps, grainy textures, bold condensed white type on dark grunge (00:41:30, 00:42:10, 00:46:47, 01:13:40, 01:15:50).
- **Kinetic typography**: one or two words at a time, huge, white or red with black drop shadow, over the talking head on a blue backdrop ("YOU / ON / NOW / EVER", 00:00:53–00:00:55). Paper-cut title cards ("IDENTIFIABLE CHARACTERS", "SIGNIFICANT MOMENTS", "AUTHENTIC EMOTIONS", "SPECIFIC DETAILS", "THREE SIMPLE ACTS", ~00:20:50).
- **Screenshots and UI shown as physical print-outs** (a paper frame on a textured background) instead of plain screen grabs (01:13:40, 01:15:50). Vertical videos are shown in a white paper frame on a black texture (00:54:20).
- **Hand-drawn red arrow callouts** pointing at a person (00:53:55).
- **Archival texture**: VHS "TRACKING" overlay for old footage (00:00:16), newspaper clippings (00:00:25).
- **Notebook macro shots** for edit logs: handwritten pages, macro, shallow focus (00:46:16–00:46:24).

### Colour / look (measured + seen)
- Overall mean brightness about 105/255 and saturation about 72/255. The intro is the brightest and most saturated (138/114). Grading/editing chapters are darker (89–92).
- B-roll is **contrasty and saturated, with warm skin and cool skies**, in line with his "palette that pops" (12_color_grade.md). Night scenes are kept very dark (fire only), not lifted.

## Rules an AI editor can take from the measurements
1. Montage / climax: target **~1 cut per second** (median 0.75–0.92 s), handheld, details + faces + a wide to close.
2. Explanation / talking head: 2–5 s shots, cut between 2 angles + punch-ins; never sit on one framing more than about 15 s unless it's a screen walkthrough.
3. Open a long video with a **credentials montage at about 0.7 s per shot** for ~45 s.
4. Use a white flash of 0.3–0.5 s to enter or leave animation and overexposed scenes.
5. Present screens, documents and verticals as **physical paper cut-outs** on texture, not flat screenshots.
6. Day-to-night time jumps: time-lapse chain sunset → dusk → night sky → the location at night.
