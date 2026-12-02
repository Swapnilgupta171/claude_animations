# Horror Format (`horror_format`): Digital Horror & CCTV Found-Footage, 9:16

> Source: Derived from *Digital Horror: Video Style Sheet*, R.E.D. Systems, v1.1  
> Style identifier: `horror_format`  
> Visual reference: `style-sheet.png` / `refrence_style_horror.jpg`  
> Audience: AI agents and creators authoring, storyboarding, choreographing, or QA-ing episodes in this style.

---

## 1. Core Identity & Creative Philosophy

| Trait | Specification |
|---|---|
| **Genre** | Digital / found-footage horror, told through CCTV, surveillance screens, system logs, and recovered files |
| **Mood** | Quiet dread. Slow, controlled, wrong-feeling, atmospheric tension |
| **Look** | Flat 2D layered silhouettes, stark cast shadows, **emergency red on near-black** |
| **Hero** | **Subject 7**: A stick figure with an oversized red round head and **reactive acting eyes** |
| **Tension Tool** | CCTV layout, HUD overlays, real-time ticking timestamps, system error alerts, blinking REC |
| **Scare Philosophy** | The horror is an **anomaly**, not a startle. **Strictly no traditional jump scares** |
| **Physics Philosophy** | The world obeys real, grounded physics. **The anomaly is the only thing that breaks the rules.** |
| **Story Arc** | Incident → Recovered evidence → Investigation → Contradiction → Unresolved implication |

---

## 2. Frame, Camera, & HUD Layout

- **Aspect Ratio:** Vertical 9:16 (**1080 × 1920 px**).
- **Frame Rate:** **30 fps**.
- **Safe Margins:** 8% margin on all edges (86 px horizontal, 154 px vertical) for captions and CCTV overlay.
- **Camera Kinematics:** Locked-off security feeds with micro CCTV jitter (≤ 1 px), steady lateral tracking for hallways, or slow push-ins (≤ 2%/s). No snap zooms or whip pans.

### 2.1 HUD / CCTV Security Overlay (Always Active)

```
┌──[ HERO_ID: SUBJECT_7 ]────────────────────────[ 01:10:00 ]──┐
│   STATUS: CRITICAL                                            │
│                                                               │
│                     [ SYSTEM MONITOR 01 ]                     │
│                                                               │
│                                                               │
│                                                               │
│                                                               │
│                                                               │
│   ANOMALY DETECTED                                            │
│                                              ● REC   01:10:00 │
└──[ CRITICAL FAILURE ]─────────────────────────────────────────┘
```

| Element | Specification |
|---|---|
| **Corner Brackets** | Thin angled red-outlined brackets framing all four viewport corners |
| **Hero Tag (Top-Left)** | `HERO_ID: SUBJECT_7` with status subline `STATUS: CRITICAL` in monospace font |
| **Timestamp (Top/Bottom-Right)** | `HH:MM:SS` format (e.g. `01:10:00`). **Ticks in real time** (+1s every 30 frames) |
| **REC Indicator** | Emergency red circle + `REC` label, bottom-right, blinking at 1 Hz |
| **Ambient Status Text** | `SYSTEM ERROR`, `CRITICAL FAILURE`, `ANOMALY DETECTED`, `UNAUTHORIZED ACCESS` at 15–25% opacity |
| **Scanlines & Vignette** | Horizontal scanlines (3–4 px pitch, 6–10% opacity) + dark perimeter vignette |
| **Static & Glitch** | Low ambient noise floor; heavy screen glitch and tearing triggers **only at the moment of the anomaly** |

---

## 3. Color Palette — "Stark Shadows + Emergency Red"

Strict two-color domain: **Red & Black only**. Greys are functional UI and eye sclera. No green, blue, yellow, or white scenery.

| Token | Name | Hex | Role |
|---|---|---|---|
| `--ink` | INK | `#070405` | Darkest black. Hero body, deepest shadows, caption boxes |
| `--stark` | STARK | `#2B0B0F` | Main shadow tone, room base, floor boundaries |
| `--dark` | DARK | `#3D1015` | Secondary shadow tone, back walls, panel borders |
| `--blood` | BLOOD | `#6E0E1A` | Mid-dark red, floorboards, furniture structures |
| `--deep` | DEEP | `#8A1A22` | Mid red, lit furniture surfaces |
| `--crimson` | CRIMSON | `#8F2F35` | Lighter muted red, prop highlights, secondary icons |
| `--emergency` | EMERGENCY RED | `#F23B3B` | Hero head, key lamp, active alerts, moon (**loud focal color**) |
| `--glow` | LAMP GLOW | `#FF5A5A` | Key lamp bloom, rim lights on characters |
| `--caption` | CAPTION TEXT | `#F07070` | Subtitle text on ink background plates |
| `--ash` | ASH | `#8C8C8C` | Neutral UI grey for secondary HUD metadata |
| `--harsh` | HARSH | `#5C5C5C` | Dark grey for gridlines and bracket shadows |
| `--eye` | EYE WHITE | `#F5E9E9` | Eye sclera only |

**Frame Usage Ratio:**  
`~60%` Ink / Stark / Dark · `~25%` Blood / Deep / Crimson · `≤ 10%` Emergency Red · `≤ 5%` UI Greys & Eye White.

---

## 4. The Hero — "Subject 7"

### 4.1 Visual Design
- **Head:** Solid Emergency Red circle (`#F23B3B`). Oversized for expressive clarity (~25–30% of total height, radius `r ≈ 55–65 px` at full standing height 680 px).
- **Body:** Slender Ink-black stick figure (`#070405`). Limb width ~18–22 px. The body intentionally blends into deep shadows so the red head and white eyes command focus.
- **Eyes:** Two off-white sclera circles (`#F5E9E9`) with dark pupils that dynamically track objects, stimuli, and anomalies.
- **Rim Light:** When illuminated by the key lamp, a thin `--glow` (`#FF5A5A`) edge lines the illuminated side of the body.

### 4.2 Expression States (6 Archetypes)
1. **Calm:** Round eyes, centered drifting pupils, neutral horizontal mouth.
2. **Happy:** Closed upward curved arcs (`^ ^`), gentle crescent smile.
3. **Worried:** Enlarged eyes, inner brows raised upward, small tremoring mouth, jittery glances.
4. **Scared:** Widest eyes, brows high, pupils contracted to pinpoint dots locked onto the threat, small open "o" mouth.
5. **Determined:** Narrowed lower lids, downward-inward angled brows, firm straight mouth.
6. **Sleepy:** Drooping half-lidded eyes, downward pupil drift, flat mouth.

### 4.3 Reactive-Eye Timing (Rule 2: Eyes React, Then Act)
The hero's eyes must always signal perception before physical movement occurs:
- **Eyes dart to stimulus:** 3–6 frames (0.10–0.20 s).
- **Head rotates toward stimulus:** +3–6 frames after eyes shift.
- **Torso / limbs commit to motion:** +4–8 frames after head turn.
- **Expression morph:** 3–4 frames.
- **Natural blink:** Every 3–5 seconds (duration 4–6 frames).
- **Fear pupil contraction:** Instantaneous 2 frames.

---

## 5. Props & Iconography (12 Minimal Flat Icons)

All props are rendered in flat 2D silhouette using `--emergency` or `--crimson`, with uniform stroke weight and rounded corners:

| Row | Icons | Semantic Meaning |
|---|---|---|
| **Row 1** | CCTV Camera · Smartphone · Laptop · USB Drive | Surveillance, personal communication, digital records, storage |
| **Row 2** | Monitor · Radio Receiver · Document Folder · Envelope | System displays, broadcast frequencies, recovered files, intercepted mail |
| **Row 3** | Warning Triangle · Antenna Tower · Audio Waveform · Human Eye | System alarm, RF transmission, voice recordings, surveillance / being watched |

---

## 6. The Three Base Scene Templates

Every scene includes the real-time CCTV HUD overlay and the recurring **Emergency Red Moon** outside windows.

### Scene 1: The Living Room (Static Security Shot)
- **Framing:** Static locked-off camera with micro-jitter (≤ 1 px).
- **Set Dressing:** Deep red sofa (`#6E0E1A` / `#8A1A22`), floor lamp on left emitting the primary key light, upper-right window showing the red moon, wall art frame, potted plant.
- **Lighting:** Red lamp serves as the single key light. Shadows cast away from the lamp to the right.

### Scene 2: The Hallway (Side-Profile Walk)
- **Framing:** Lateral tracking camera matching the hero's walking velocity.
- **Set Dressing:** Corridor walls with two apartment doors (one closed, one ajar), overhead red emergency indicator lamps.
- **Lighting:** Hero casts an elongated trailing floor shadow.

### Scene 3: The Bedroom (Character Close-Up)
- **Framing:** Slow cinematic push-in (≤ 1.5% scale per second).
- **Set Dressing:** Bed with pillow and blankets, window draped with curtains framing the red moon and stars.
- **Focus:** Close-up on Subject 7's face and reactive eyes.

---

## 7. Captions & Narration Typography

- **Placement:** Centered horizontally in the lower third (`y ≈ 1520–1620 px`).
- **Structure:** Short, terse clauses. Ideal **2–4 words**, maximum 6 words. Always end with a period.
- **Styling:** Sentence case (e.g. `Lock the door.`, `Then hide.`, `Day three.`).
- **Font & Box:** Bold sans-serif (Inter / Montserrat), `#F07070` text, rendered inside an Ink box (`#070405` at 92% opacity) with a 1 px `#3D1015` border and 12 px rounded corners.
- **Highlight:** Asterisk `*` designates the emergency red highlight keyword.

---

## 8. Non-Negotiable Core Rules

1. **One Anomaly Per Episode:** Exactly one physical or logical law is violated. Everything else remains normal.
2. **Eyes React, Then Act:** The eyes notice and process before the limbs move.
3. **Use CCTV Layout for Tension:** Static framing, timestamps, HUD overlays, and security monitoring structure dread.
4. **Limited Palette:** Only the red-and-black palette tokens. No extraneous colors.
5. **No Traditional Jump Scares:** Dread is built procedurally. No screamers, smash cuts, or loud stingers.
6. **End With an Unresolved Question:** The ending leaves an unsettling implication for the viewer to ponder.

---

## 9. Physics & Weight Kinematic System

- **PPM (Pixels Per Meter):** `400`
- **Gravity Acceleration ($g$):** `9.81 m/s²` ($4.36\text{ px/frame}^2$ at 30 fps)
- **Hero Height / Mass:** `1.7 m` (~680 px) / `70 kg`
- **Fall Spacing Rule:** Free-falling objects follow quadratic acceleration spaced in the ratio `1 : 3 : 5 : 7 : 9`.
- **Gait Mechanics:**
  - *Creep:* `0.6 m/s` (~8 px/frame), 45-frame cycle.
  - *Walk:* `1.4 m/s` (~19 px/frame), 30-frame cycle.
  - *Run:* `3.5 m/s` (~47 px/frame), 21-frame cycle with aerial flight phase.
  - *Foot Plant Rule:* A foot planted on the floor has zero relative velocity. No foot-sliding.
- **Weight Classes:**
  - Light (<0.5 kg): Flutters, skitters, bounces ($e \approx 0.15–0.30$).
  - Small (0.5–5 kg): Hard thud, slight settle ($e \approx 0.05–0.10$).
  - Medium (5–30 kg): Heavy thud, no bounce.
  - Heavy (30–100 kg): Strained movement, braced anticipation.

### The Anomaly as a Physics Break
Because all normal objects obey strict Newtonian kinematics, the anomaly stands out unmistakably:
- A falling object with linear velocity (zero gravity acceleration).
- An object stopping instantaneously with infinite deceleration.
- A shadow detaching from its caster or pointing toward the key light.
- A timestamp skipping or looping backwards.

---

## 10. Engine File Map (`horror_format/example/`)

| File | Purpose |
|---|---|
| `script.json` | Narrative script, lines, captions, voice selection (`am_onyx`), pacing |
| `src/main.js` | 30 fps render loop, camera kinematics, CCTV overlay pipeline, OP capture interface |
| `src/shots.js` | Shot choreography, scene staging, camera pivots, Foley cue timestamps |
| `src/core/kit.js` | Subject 7 stick hero, CCTV HUD components, 3 room templates, 12 icons, phone evidence |
| `src/core/lib.js` | Palette tokens (`C`), canvas primitives, easing functions, physics math helpers |
| `src/core/timing.js` | Audio-alignment bridge (`L(i)`, `Wd('word', i)`) |
| `src/core/captions.js` | Lower-third ink box caption rendering |
| `src/core/board.js` | Style-sheet board renderer |
| `src/sheet.js` | Renders `style-sheet.png` visual reference board |
| `tools/capture.mjs` | Chrome DevTools capture driver (`check`, `sheet`, `cues`, `video`) |
| `tools/mix.py` | Procedural tension drone, sub-bass pulse, static glitch, and SFX mixing |

---

## 11. Machine-Readable Tokens (YAML)

```yaml
style: horror_format
version: 1.1
frame: { width: 1080, height: 1920, fps: 30 }
physics:
  gravity_mps2: 9.81
  ppm: 400
  px_per_frame2: 4.36
  fall_spacing_ratio: [1, 3, 5, 7, 9]
  hero: { height_m: 1.7, mass_kg: 70, com_height_ratio: 0.55 }
  gait:
    creep: { speed_mps: 0.6, step_m: 0.45, cycle_frames: 45 }
    walk:  { speed_mps: 1.4, step_m: 0.70, cycle_frames: 30 }
    run:   { speed_mps: 3.5, step_m: 1.20, cycle_frames: 21 }
palette:
  ink: "#070405"
  stark: "#2B0B0F"
  dark: "#3D1015"
  blood: "#6E0E1A"
  deep: "#8A1A22"
  crimson: "#8F2F35"
  emergency: "#F23B3B"
  glow: "#FF5A5A"
  caption: "#F07070"
  ash: "#8C8C8C"
  harsh: "#5C5C5C"
  eye: "#F5E9E9"
rules:
  - one_anomaly_per_episode
  - eyes_react_then_act
  - cctv_layout_for_tension
  - palette_red_and_black
  - no_jump_scares
  - end_with_unresolved_question
```

