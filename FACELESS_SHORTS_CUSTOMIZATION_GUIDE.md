# Faceless Shorts: Deep-Dive Technical & Customization Manual

This manual provides an exhaustive breakdown of the **`faceless-shorts`** engine. It details how the engine thinks, how scripts translate into timed visual cues, how scenes are conceptualized and framed, technical limits on video length, strategies for splitting long scripts, and an exact component-by-component file map for customizing styles, framing, typography, and motion.

---

## 1. Architectural Philosophy: Everything is Pure Code

Unlike conventional video pipelines that stitch together pre-rendered stock footage, AI-generated images, or timeline-based NLE video tracks, **`faceless-shorts` treats video as a deterministic mathematical function of time**:

$$\text{Frame}(t) = f(t)$$

```
                           ┌──────────────────────────────┐
                           │         script.json          │
                           └──────────────┬───────────────┘
                                          │
                        ┌─────────────────┴─────────────────┐
                        ▼                                   ▼
             [ scripts/voice.py ]                 [ scripts/words.py ]
          (Kokoro-82M TTS Engine)             (Faster-Whisper Model)
                        │                                   │
                        ▼                                   ▼
                data/lines.json                     data/words.json
         (exact start/end per line)           (millisecond word timings)
                        │                                   │
                        └─────────────────┬─────────────────┘
                                          ▼
                                ┌───────────────────┐
                                │ src/core/timing.js│
                                └─────────┬─────────┘
                                          │
                   ┌──────────────────────┴──────────────────────┐
                   ▼                                             ▼
          [ src/shots.js ]                             [ src/core/captions.js ]
   (Scene staging & animations)                    (Word-synced bouncy typography)
                   │                                             │
                   └──────────────────────┬──────────────────────┘
                                          ▼
                                  [ src/main.js ]
                     (HTML5 Canvas + Three.js + Kinematics)
                                          │
                                          ▼
                               [ tools/capture.mjs ]
                        (Headless Chrome DevTools + FFmpeg)
                                          │
                                          ▼
                                  renders/output.mp4
```

1. **Deterministic Render Loop**: Given any time $t$ in seconds (e.g. $t = 14.28$), the browser renders the exact state of every camera, particle, light, caption, and cut.
2. **Zero Cloud Dependencies**: Narration is local (Kokoro ONNX), word alignment is local (Whisper), rendering is local (Chrome + Canvas/WebGL), sound design is local (procedural NumPy synthesis).
3. **Audio-Driven Clocks**: Visual events are not scheduled on arbitrary frame counts. Every visual event is locked to speech events through `L(lineIndex)` and `Wd('word', lineIndex)`.

---

## 2. Scriptwriting & Audio Generation Mechanics

### 2.1 The Golden Rule: *A Line is a Cut, Not a Sentence*
In traditional scriptwriting, a line corresponds to a full sentence. In `faceless-shorts`, **a line is a camera cut**.

- Human beings naturally pause and shift intonation within complex sentences.
- If you split sentences across lines naively in simple TTS, the voice drops pitch at every line break, resulting in robotic pacing.
- **The Engine's Solution**: [scripts/voice.py](file:///d:/testing_skills_video/.agents/skills/faceless-shorts/scripts/voice.py) detects punctuation groups, synthesizes full grammatical sentences in a single continuous pass for natural human intonation, and then algorithmically detects speech energy valleys (using 10 ms RMS windows) to snap visual cuts to natural mid-sentence pauses.

### 2.2 Anatomical Structure of `script.json`
Located at the root of every project (e.g., [no-nuke-japan/script.json](file:///d:/testing_skills_video/no-nuke-japan/script.json)):

```json
{
  "title": "What If USA Never Dropped Nuclear Bomb on Japan",
  "voice": "bm_george",
  "speed": 1.10,
  "lead": 0.45,
  "outro": 1.10,
  "gap": 0.32,
  "music": "tension",
  "lines": [
    {
      "text": "What if the United States never dropped the atomic bomb on Japan in nineteen forty-five?",
      "caps": "WHAT IF THE *U.S. | NEVER DROPPED THE *BOMB | ON *JAPAN?"
    },
    {
      "text": "Without Hiroshima and Nagasaki, Allied commanders were preparing Operation Downfall,",
      "caps": "WITHOUT THE *BOMB, | ALLIES PLANNED | OPERATION *DOWNFALL,"
    }
  ]
}
```

#### Key Fields:
- **`voice`**: Kokoro voice model (e.g., `am_michael` [US Male explainer], `af_heart` [US Female warm], `bm_george` [UK Male documentary]).
- **`speed`**: Playback rate multiplier ($1.00$ to $1.15$). Shorts perform best at $1.05$–$1.10$.
- **`lead`**: Silence buffer in seconds before the first syllable fires (allows initial camera move to establish).
- **`outro`**: Hold time on the final frame after narration completes before the loop fades.
- **`gap`**: Default breathing pause between complete sentences.
- **`text`**: Spoken input. Numbers **must be spelled out phonetically** (`"nineteen forty-five"` instead of `"1945"`; `"twenty-eight million"` instead of `"28,000,000"`).
- **`caps`**: Pipe character `|` splits caption phrases (1–3 words). Asterisk `*` designates the highlight color word (e.g. yellow or crimson).

### 2.3 The Timing Bridge: `lines.json` and `words.json`
- **[scripts/voice.py](file:///d:/testing_skills_video/.agents/skills/faceless-shorts/scripts/voice.py)** outputs:
  - `data/narration.wav`: The raw master voice track.
  - `data/lines.json`: `{ duration, lines: [{ i, text, start, end }] }`.
- **[scripts/words.py](file:///d:/testing_skills_video/.agents/skills/faceless-shorts/scripts/words.py)** aligns Whisper tokens against script text:
  - `data/words.json`: Array of `{ w: "word", line: 0, s: 0.45, e: 0.82 }`.
- **[src/core/timing.js](file:///d:/testing_skills_video/no-nuke-japan/src/core/timing.js)** loads these JSON tables and exposes helper functions:
  - `L(i)`: Float timestamp when line `i` begins speech.
  - `Le(i)`: Float timestamp when line `i` finishes speech.
  - `Wd('word', i, 's' | 'e')`: Exact start (`'s'`) or end (`'e'`) timestamp of the first word matching the string prefix in line `i`.

---

## 3. How Scenes are Visualized (The Director's Mental Model)

Scene conception in this engine is fundamentally **cinematic and kinetic**, not decorative. When planning a video, follow this 5-step mental process:

### 1. The 3-Second Cut Cadence
Short-form retention collapses if the viewer stares at a static composition for more than 3 seconds. 
- Break every 30–45 second narrative into **10 to 14 cuts**.
- A cut is an instantaneous change of camera angle, scale, or environment.

### 2. Anchoring Action to the "Climax Word"
Do not trigger animations at arbitrary timestamps. Every animation must land on a spoken word:
```javascript
// Example from shots.js:
// Voice: "Just after midnight, Farriner's bakery on PUDDING LANE..."
const st = cut_(1);
const lane = Wd('pudding', 1) - st; // offset relative to shot start

add({
  id: 'S02',
  at: st,
  draw(lt, d, t) {
    // Street sign drops and bounces exactly when "PUDDING" is uttered
    K.slip('PUDDING LANE', 540, 420, lt > lane ? eob(seg(lt, lane, lane + 0.3)) : 0);
  }
});
```

### 3. Continuous Camera Kinematics (Punch + Drift)
A stationary camera feels lifeless. The engine in [src/main.js](file:///d:/testing_skills_video/no-nuke-japan/src/main.js#L18-L23) automatically applies two layers of camera motion to every single shot:
1. **Punch-in on cut**: Starts scaled at $1.06\times$ and relaxes to $1.00\times$ within 0.25 seconds using an ease-out curve (`eo`). This simulates an optical impact.
2. **Continuous Drift / Push**: Over the duration $d$ of the shot, smoothly zooms in by an extra $6\%$ (`sh.zoom ?? 0.06`) using an ease-in-out curve (`eio`).

### 4. Visual Mode Consistency
- **Deep Dive 3D Style**: The narrative must move between 3 worlds:
  1. *Real World* (warm sunlight, person in kitchen/room).
  2. *X-Ray Glass* (body turns to cyan `#4FD1E8` glass, organs visible).
  3. *Macro Microscopic* (deep red blood vessel, cells, high bloom).
  *Rule*: Never mix modes within an object (e.g. no fabric shirt on an x-ray torso).
- **Paper Atlas Style**: Everything is torn paper on aged parchment (`#F4E8D1`). Fire is layered paper (`#B8283A`, `#E0782E`, `#F2C14E`), routes are dashed lines, night is a navy wash overlay.

### 5. Vertical Framing & UI Safe Zones (1080 × 1920)

```
y = 0    ┌────────────────────────────────────────┐
         │ TOP SAFE ZONE (Header / Search / Info) │  (Keep clear of key info)
y = 300  ├────────────────────────────────────────┤
         │                                        │
         │                                        │
         │         FOCAL ACTION CENTER            │
         │         (Characters, Faces,            │  Right edge (x > 900)
         │          Organs, Main Props)           │  has TikTok/Shorts
         │                                        │  overlay buttons!
         │                                        │
y = 1250 ├────────────────────────────────────────┤
         │ Labels & Infographic Pills (y: 1100)   │
y = 1400 ├────────────────────────────────────────┤
         │ SUBTITLE / CAPTION ZONE                │  (Primary text sits here)
y = 1650 ├────────────────────────────────────────┤
         │ BOTTOM SAFE ZONE (Username, Audio bar) │  (Keep clear)
y = 1920 └────────────────────────────────────────┘
         x = 0                                 x = 1080
```

---

## 4. Video Duration Limits & Performance Realities

### 4.1 Recommended vs. Maximum Practical Durations

| Format | Target Length | Technical Maximum | Primary Bottleneck |
| :--- | :--- | :--- | :--- |
| **2D Styles** (*Paper Atlas, Inside Out, Stick Story*) | 30 – 45 s | **2 – 3 minutes** | Memory retention during frame serialization |
| **3D Styles** (*Tall Tale, Deep Dive, Night File*) | 30 – 50 s | **60 – 90 seconds** | Headless Chrome WebGL rendering speed |

### 4.2 Why Does the Limit Exist?
1. **Frame-by-Frame Chrome Capture Protocol**:
   Unlike real-time video playback, [tools/capture.mjs](file:///d:/testing_skills_video/no-nuke-japan/tools/capture.mjs) runs headless Google Chrome via Chrome DevTools Protocol (CDP). For every individual frame, CDP calls:
   ```javascript
   const d = OP.frame(t, q); // Canvas to base64 JPEG
   ```
   At 30 FPS, a 60-second video requires capturing **1,800 full-resolution (1080×1920) JPEG frames** over WebSockets and writing them to disk or piping them into FFmpeg.
2. **Software WebGL Overhead**:
   On machines without hardware GPU acceleration (or when `SOFTWARE_GL=1` is active), Three.js renders via SwiftShader CPU emulation. Rendering a single 3D frame can take 1.5–2.0 seconds.
   - 35-second 3D short (24 fps = 840 frames) $\approx$ **25 minutes** to render.
   - 5-minute 3D short (24 fps = 7,200 frames) $\approx$ **3.5 hours** of continuous headless rendering.
3. **CDP Stability**:
   Long-running CDP sessions dumping millions of base64 bytes can experience socket timeouts or memory leaks if run past 3–4 minutes in a single pass.

---

## 5. Breaking a 5-Minute Script into Multi-Part Shorts

A 5-minute script (~750 words) should be broken down into a **multi-part series (Part 1, 2, 3)**.

### 5.1 Episode Breakdown Formula

```
5-Minute Source Script (~750 words)
│
├── Part 1: The Inciting Incident (~90s / 135 words)
│   ├── Lines 1-4:   The Hook ("What if X happened?")
│   ├── Lines 5-10:  World shift / initial stakes
│   └── Lines 11-12: The Cliffhanger ("Watch Part 2 to see the invasion...")
│
├── Part 2: The Escalation & Catastrophe (~90s / 135 words)
│   ├── Lines 1-3:   Quick recap hook ("When X occurred...")
│   ├── Lines 4-9:   Deep conflict / crisis unfolds
│   └── Lines 10-12: Second Cliffhanger ("Nobody anticipated what was next...")
│
└── Part 3: The Climax & Resolution (~90s / 135 words)
    ├── Lines 1-2:   The climax begins
    ├── Lines 3-8:   Resolution & historical outcome
    └── Lines 9-11:  Philosophical summary & looping outro
```

### 5.2 Workspace File Setup for Multi-Part Projects

```text
my-project-part1/
├── script.json         (Part 1 lines & voice)
├── src/
│   ├── shots.js        (Part 1 shot list)
│   └── core/           (Shared engine & kit)
my-project-part2/
├── script.json         (Part 2 lines & voice)
├── src/
│   ├── shots.js        (Part 2 shot list)
│   └── core/           (Shared engine & kit)
```

Each part renders independently in 1–2 minutes, produces its own `part1.mp4`, and carries its own subtitle alignment without risk of memory overflow.

---

## 6. Exact File & Component Customization Map

When modifying designs, fonts, framing, camera drift, or animations, inspect and edit these exact files:

### 6.1 Canvas Resolution & Global Camera Kinematics
- **File**: [src/main.js](file:///d:/testing_skills_video/no-nuke-japan/src/main.js)
  - `Line 8`: Links to `<canvas id="cv">`. Dimensions are defined in [index.html](file:///d:/testing_skills_video/no-nuke-japan/index.html) as `width="1080" height="1920"`.
  - `Line 18-20`: 
    ```javascript
    const punch = 1 + 0.06 * (1 - eo(clamp(lt / 0.25))); // Cut punch-in
    const drift = 1 + (sh.zoom ?? 0.06) * eio(clamp(lt / d)); // Continuous push
    const [cx, cy] = sh.cam || [540, 900]; // Camera pivot point
    ```
    *Customization*: Change `sh.cam` default coordinates to shift the camera focus center. Increase `0.06` to `0.12` for a more aggressive cinematic zoom.
  - `Line 28`: Fades in from black for the first 0.25 s and fades to black on the last 0.35 s.

### 6.2 The Timeline & Shot Choreography
- **File**: [src/shots.js](file:///d:/testing_skills_video/no-nuke-japan/src/shots.js)
  - **`buildShots()`**: Instantiates the array of shots `S` and cues `CUES`.
  - **`add({ id, at, cam, zoom, note, draw(lt, d, t) })`**:
    - `at`: Start time in seconds. Use `cut_(i)` to tie the shot start to line $i$ minus an 0.08 s anticipation lead.
    - `cam`: `[x, y]` pivot coordinates for the camera center.
    - `zoom`: Zoom multiplier across the shot duration (e.g. `0.08` for $8\%$ push-in).
    - `draw(lt, d, t)`:
      - `lt`: Local time since the shot started ($0 \to d$).
      - `d`: Duration of this shot in seconds.
      - `t`: Global film timeline in seconds.
  - **`cue(time, type, opts)`**:
    - Registers Foley sound triggers for `tools/mix.py` (e.g. `cue(st, 'whoosh')`, `cue(st + 0.1, 'pop')`).

### 6.3 Typography, Captions, & Highlight Colors
- **File**: [src/core/captions.js](file:///d:/testing_skills_video/no-nuke-japan/src/core/captions.js)
  - `CAP = { y: 1400, size: 150, maxW: 900 }`:
    - `y`: Height of the subtitles on screen ($1400$ puts it in the lower third).
    - `size`: Subtitle font size.
    - `maxW`: Maximum bounding width before text autoscales down.
  - **`drawCaption(t)`**: Finds the active chunk at time $t$. Applies a spring bounce on entrance:
    ```javascript
    const sc = lt < 0.18 ? lerp(0.7, 1, eob(seg(lt, 0, 0.18))) : 1;
    ```
  - **Styling Function**: In Paper Atlas, captions call `captionStrip()` in [src/core/kit.js](file:///d:/testing_skills_video/no-nuke-japan/src/core/kit.js); in Deep Dive / Inside Out, captions use `ctx.strokeText()` with dark outlines and yellow `#FFE600` fill on words prefixed with `*`.

### 6.4 Visual Primitives & The Art Kit
- **2D Kit**: [src/core/kit.js](file:///d:/testing_skills_video/no-nuke-japan/src/core/kit.js)
  - `cut(pathFn, fill, { shadow, edge })`: Automatically draws a shape with a paper edge highlight and a soft drop shadow.
  - `parchment(seed)`: Generates procedural aged paper texture.
  - `slip(text, x, y, scale, rotation, size)`: Renders historical labels on torn parchment slips.
  - `ribbon(text, x, y, scale)`: Golden year/date ribbons.
  - `figure({ x, y, h, dir, role })`: Procedural cut-paper historical characters (king, worker, scholar, sailor, etc.).
- **3D World & Engines**:
  - [src/core/engine.js](file:///d:/testing_skills_video/poet-legacy/src/core/engine.js): WebGL renderer, ACES tone-mapping, bloom, depth-of-field, room lighting rigs.
  - [src/core/toon.js](file:///d:/testing_skills_video/poet-legacy/src/core/toon.js): 3D cartoon puppet rig (procedural heads, eyes, hats, blinking, and walking cycles).
  - [src/core/props.js](file:///d:/testing_skills_video/poet-legacy/src/core/props.js): 3D furniture, books, lamps, desks, and atmospheric props.

### 6.5 Math, Easing, & Animation Curves
- **File**: [src/core/lib.js](file:///d:/testing_skills_video/no-nuke-japan/src/core/lib.js)
  - `clamp(v, min, max)`: Restricts values to ranges.
  - `lerp(a, b, t)`: Linear interpolation.
  - `seg(t, a, b)`: Normalized progress ($0.0 \to 1.0$) between time $a$ and time $b$.
  - `eo(p)`: Ease-Out curve ($1 - (1-p)^3$). Great for sudden movements that settle smoothly.
  - `eio(p)`: Ease-In-Out curve. Great for smooth camera drifts.
  - `eob(p)`: Ease-Out-Bounce curve. Gives objects an organic spring landing.

### 6.6 Audio Mixing & Procedural Sound Effects
- **File**: [tools/mix.py](file:///d:/testing_skills_video/no-nuke-japan/tools/mix.py)
  - Reads `data/cues.json` exported by `node tools/capture.mjs cues`.
  - Generates mathematical sound synthesis via NumPy:
    - `whoosh()`: Modulated filtered white noise sweep for cuts.
    - `pop()`: Damped sine wave burst for labels and pills.
    - `bass_pulse()`: Sub-bass sine drop for impact moments.
  - Blends SFX with `data/narration.wav` and the chosen background music loop (`tension` or `bed`), exporting `data/mix.wav`.

### 6.7 Video Capture & Rendering Pipeline
- **File**: [tools/capture.mjs](file:///d:/testing_skills_video/no-nuke-japan/tools/capture.mjs)
  - `node tools/capture.mjs check`: Boots the headless page, tests all draw routines, verifies font availability, checks duration.
  - `node tools/capture.mjs sheet review/all.jpg 0.5 10`: Generates a contact sheet with 1 frame every 0.5 seconds for visual QA.
  - `node tools/capture.mjs video renders/out.mp4`: Captures all frames sequentially, combines with `data/mix.wav`, and compiles through FFmpeg with `yuv420p` profile for mobile compatibility.

---

## 7. Step-by-Step Customization Workflow

When creating a new custom video:

1. **Scaffold Project**:
   ```bash
   bash .agents/skills/faceless-shorts/scripts/new_video.sh paper-atlas my-custom-topic
   ```
2. **Draft the Script**:
   Edit `script.json`. Ensure lines represent cuts (every 1.5–3.5 s). Add `"caps"` with `*` on keywords.
3. **Generate Local Voice & Timings**:
   ```bash
   python .agents/skills/faceless-shorts/scripts/voice.py my-custom-topic
   python .agents/skills/faceless-shorts/scripts/words.py my-custom-topic
   ```
4. **Choreograph Shots in `src/shots.js`**:
   - Define custom visual set pieces at the top of the file.
   - Bind cuts to `cut_(i)`.
   - Bind actions and reveals to `Wd('word', i)`.
5. **QA Contact Sheet**:
   ```bash
   node tools/capture.mjs check
   node tools/capture.mjs cues
   python tools/mix.py .
   node tools/capture.mjs sheet review/all.jpg 0.5 10
   ```
6. **Final Render**:
   ```bash
   node tools/capture.mjs video renders/my-custom-topic.mp4
   ```

