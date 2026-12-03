# Moonlit Papercut Diorama — our demo

One example among many. Don't reuse its story, arc, shots, props or timings.

Demo: *The Wanderer's Moon* 《月下行者》 (42.0 s, 1080×1920, 30 fps) · `papercut-diorama.mp4` · source in [`demo/`](demo/) · engine: Canvas2D multi-layer diorama compositor, 12 fps stepped stop-motion kinematics, procedural fiber grain, physical drop shadow ladder.

A lone wanderer carrying an amber paper lantern journeys through a moonlit mountain landscape built from 7 sheets of cut cardstock. Entering through an ancient filigree arch, the wanderer crosses a tiered mountain bridge over a cascading paper waterfall, ascends through misty pine ridges, and rests beneath the arches of a ruined tower as an amber full moon rises above scalloped cloud banks. English narration with bilingual Chinese and English subtitles.

## Story & structure

Hook: A pitch-dark frame where a single warm amber lantern clicks on, revealing the intricate silhouettes of a foreground vine aperture.
Escalation: The wanderer crosses into the mountain pass; each step updates at 12 fps stop-motion while the background ridges drift with smooth camera parallax.
Climax: As the wanderer reaches the high ruined tower, the amber moon emerges from behind scalloped clouds, bathing the seven cardstock layers in a warm glow.
Ending: The camera gently pulls back through the filigree aperture frame as the lantern settles into a calm hold.

| Section | Palette | Camera Move |
|---|---|---|
| The Threshold Arch | Ember Teal | Slow push-in through foreground aperture (L6) into valley |
| The Stepped Ridge Pass | Ember Teal | Lateral travel following the wanderer across L4 bridge |
| The Ruined Tower | Cobalt Violet | Vertical crane-up from valley floor to moonlit tower (L3) |
| The Starlight Rest | Slate Dusk | Gentle dolly-out hold as starlight cutouts twinkle |

Native moves spent: *Aperture Iris* (the entrance arch), *Moon/Lantern Handoff* (lantern light transitioning to rising moon), *Staggered Sheet Assembly* (intro title card), and *Locked Hold with Flame Flicker*.

## Shots

Film time; shot transitions use Carry elements and aperture scalings.

| # | Time | Shot | Camera / Transition |
|---|---|---|---|
| S1 | 0.0–7.5 | THE GATE: Pitch dark frame; wanderer's amber lantern sparks on at 0.8 s; reveals ornate cardstock arch and foreground leaves. | Push-in through arch opening (4% zoom) |
| S2 | 7.5–18.2 | THE RIDGE BRIDGE: Wanderer trudges across a stepped paper ridge bridge above a ribbon waterfall; faceted mountain planes drift behind. | Lateral tracking pan with 7-layer parallax |
| S3 | 18.2–28.6 | THE MISTY PINES: Tiered pine canopies (L5) sway gently; warm backlight bleeds through small punched cottage windows in the far distance. | Slow forward drift with 12 fps hero step |
| S4 | 28.6–37.0 | THE CITADEL TOWER: Ancient arched ruins silhouette against an amber full moon; scalloped cloud banks glide horizontally. | Tilt-up to center the celestial disc (L1) |
| S5 | 37.0–42.0 | THE RESTING LANTERN: Wanderer pauses on the summit ledge; lantern rests on stone; camera pulls back as foreground filigree frames the scene. | Dolly-out (6% zoom), hold still on final frame |

## Score structure

- Felt piano motif in E minor with subtle celesta arpeggios on moon reveals.
- Percussive accents are strictly tactile: cardstock taps on footfalls, soft paper swishes on layer translations, and a resonant brass bell stroke at the moon's peak (28.6 s).
- Foley: dry room tone, gentle wind whisper (`air`), low amber hearth hum ducked 8 dB beneath narration.
- Mastered to -14 LUFS, true peak -1.1 dBFS.

## Palette & props

- Preset: Ember Teal (`#081A2B` void, `#1B4B68` sky, `#2C5F80` far ridges, `#0C2036` front occluders, `#F4DDA6` moon, `#FFC45E` lantern flame).
- The Wanderer: 85 px tall jointed silhouette rig with brass pin rivets, cloaked body, walking staff, and an amber lantern aperture.
- The 7-Sheet Stack: L0 Sky plate, L1 Moon cutout, L2 Far ridge, L3 Ruined tower, L4 Waterfall & bridge, L5 Near pine slopes, L6 Filigree arch frame.

## Titles, subtitles & end card

- Subtitles: Noto Serif SC 500 (38 px) over Cormorant Garamond 600 (40 px) on a cut cardstrip at the bottom of the frame.
- End Card: A small deckled cardstock seal drops onto the foreground plane with a soft `thud`, inscribed with the film title and sign-off.

## Build notes

- Run `sh demo/build.sh` to generate the demo assets, run the ASR verification pass, and render the master film.
- Entry points: `demo/src/main.js` (render loop), `demo/src/kit.js` (layer primitives and diorama compositor), `demo/src/shots.js` (scene timeline).
