# Master Video Creation Pipeline & Skill Architecture Manual

This document is the unified, authoritative operational reference and technical manual for code-driven and AI-assisted video generation in this repository. It serves as persistent context for AI agents (Antigravity, Claude Code, Codex) and human directors.

It merges three foundational frameworks into a single end-to-end guide:
1. **The 7-Component Video Creation Pipeline** (Lifecycle, component contracts, and skill mappings).
2. **Framework Ecosystems & Technical Comparison** (HyperFrames, OneTake, GBRO Collage B-Roll, Lemo-Opuscar).
3. **Deep-Dive Technical & Customization Manual** (Faceless Shorts engine, deterministic timing, scriptwriting mechanics, duration limits, and file customization).

---

# Part I: The Unified 7-Component Video Creation Pipeline

Every video produced in this repository—whether a kinetic SaaS launch teaser, an editorial paper-collage B-roll snippet, a multi-scene marketing explainer, or a handcrafted silhouette short film—flows through seven standardized pipeline components.

```mermaid
flowchart TD
    subgraph C1["Component 1: Ingestion, Narration & Conception"]
        C1_A["Topic / Script / Reference"] --> C1_Voice["Local TTS (Kokoro / Edge-TTS)"]
        C1_Voice --> C1_Words["Word Alignment (Faster-Whisper)"]
        C1_Words --> C1_Beats["Beat Sheet & Carry Architecture"]
    end

    subgraph C2["Component 2: Visual Metaphor & Art Direction"]
        C2_Style["Style Selection & Sampling"] --> C2_Palette["Palette & Value Ladder"]
        C2_Palette --> C2_Assets["Asset Ingestion / UI Replication"]
        C2_Assets --> C2_Kit["Core Drawing Kit & Rig System"]
    end

    subgraph C3["Component 3: Scene Choreography & Motion Engineering"]
        C3_Trans["Carry Transitions (Curtains, Irises, Zooms)"]
        C3_Physics["Springs, Easing & Rest Frames"]
        C3_Subs["Kinetic / Word-Synced Subtitles"]
        C3_Cam["Operated Camera & Parallax Drift"]
    end

    subgraph C4["Component 4: Sound Design & Room Acoustics"]
        C4_VoiceTrack["Voice Normalization & Ducking"]
        C4_Foley["Physical Material SFX (Acoustic Match)"]
        C4_Score["Procedural / Sample-Based Music Bed"]
    end

    subgraph C5["Component 5: Verification & Quality Assurance Oracles"]
        C5_CodeCheck["Deterministic Check (Static Linting)"]
        C5_ContactSheet["Timestamped Contact Sheet Grid"]
        C5_CarryScore["Continuity & Cadence Oracle Audits"]
    end

    subgraph C6["Component 6: Deterministic Rendering & Compilation"]
        C6_Seek["Headless Browser Frame-by-Frame Seeking"]
        C6_Shutter["180° Shutter Motion Blur Averaging"]
        C6_FFmpeg["Pipe Muxing to Master MP4"]
    end

    subgraph C7["Component 7: Post-Production & Distribution"]
        C7_Cover["Best Keyframe Extraction"]
        C7_Share["CRF-21 FastStart Compression"]
        C7_Upload["Zapier Social / YouTube Pipeline"]
    end

    C1 --> C2 --> C3 --> C4 --> C5 --> C6 --> C7
```

---

## Component 1: Ingestion, Narration & Conception

### Purpose
Transform raw topics, reference footage, product notes, or changelogs into timed spoken voiceover, millisecond-accurate word-level timestamps, and an anti-slideshow structural plan.

### Input & Output Contract
- **Input:** Topic prompt, source script (`script.json`), reference video MP4, or Git changelog.
- **Output:** `data/narration.wav`, `data/lines.json` (sentence/cut boundaries), `data/words.json` (per-word speech timestamps), and an initial beat sheet.

### Skills & Their Specific Functions
* **`faceless-shorts`** (Core Scripting Engine)
  * **Role:** Breaks spoken narration into **cuts rather than sentences**. A line cut occurs at every natural speech pause (commas, conjunctions) every 1.5–3.5 seconds.
  * **Function:** Enforces conversational delivery cadence (~90–110 words for 35s), generates local voice synthesis via Kokoro-82M (`voice.py`), and executes word-level forced alignment via Faster-Whisper (`words.py`) to yield `data/lines.json` and `data/words.json`.
* **`reverse-any-video`**
  * **Role:** Reference deconstruction.
  * **Function:** Analyzes existing reference MP4s to extract energy profiles, velocity histograms, cut density, and visual hierarchies into structured timing arrays when replicating an existing video format.
* **`onetake`** (`scripts/analyze_ref.py` & Concept Selection)
  * **Role:** Structural beat planning.
  * **Function:** Calculates reference stillness percentage (enforces $\ge 30\%$ dead-still rest frames) and defines the **surviving element** across every cut before visual code is authored.
* **`changelog-video`**
  * **Role:** Domain-specific script ingestion.
  * **Function:** Scrapes Git commit logs or Markdown changelogs, filtering technical jargon into customer-facing 15–30s feature hooks.
* **`gbro-collage-broll`** (Gate 1 Protocol)
  * **Role:** Conceptual metaphor validation.
  * **Function:** Generates an abstract visual metaphor (cutout objects, color palette, spatial hierarchy) for single 5-second voiceover quotes prior to asset generation.

---

## Component 2: Visual Metaphor, Art Direction & Asset Ingestion

### Purpose
Establish the physical rendering environment, color palette, layer depth ladders, and graphical elements (UI replicas, paper cards, or stylized 3D meshes).

### Input & Output Contract
- **Input:** Visual concept, brand style guide, Figma frame, or product screenshots.
- **Output:** `src/core/kit.js` (drawing routines, rigs, lighting shaders), `look.js` / `PAL` (color tokens), and vector DOM/SVG assets.

### Skills & Their Specific Functions
* **`lemo-opuscar`** (Aesthetic Master Library)
  * **Role:** Code-driven artistic direction.
  * **Function:** Supplies 67+ production-ready canvas/shader presets (e.g., `paper-lantern`, `papercut-diorama`, `impasto-oil`, `ukiyo-e`, `exploded-teardown`). Dictates lighting shaders, atmospheric misting, pigment dissipation, and value ladders (bright back layers $\to$ near-black silhouettes).
* **`style-sampling`**
  * **Role:** Design token extraction.
  * **Function:** Pulls brand hex codes, spacing constraints, typography pairings (display serif + monospace telemetry), and shadow elevations from design guidelines or web pages into a unified `PAL` (palette object).
* **`figma`**
  * **Role:** Vector and layout conversion.
  * **Function:** Converts Figma design nodes, auto-layouts, vectors, and font hierarchies into native SVG paths or Canvas2D draw primitives without rasterization artifacts.
* **`onetake`** (`lib/ui_kit.js`)
  * **Role:** UI replication without screen capture.
  * **Function:** Reconstructs user interfaces in pure vector DOM/Canvas from screenshots. Places components on an interactive 3D virtual plane capable of zooming from $1\times$ to $300\times$ with zero pixelation.
* **`media-use`**
  * **Role:** Media pipeline asset gatekeeper.
  * **Function:** Evaluates when to use generative avatars (HeyGen) versus procedural code; applies cinematic post-processing (film grain, bloom thresholds, lens distortion) via shader passes rather than heavy CSS filters.
* **`slideshow`**
  * **Role:** Photo showcase and dynamic asset gallery.
  * **Function:** Creates image sequences, pan-and-zoom (Ken Burns) effects, transitions, and text callouts from a folder of images.

---

## Component 3: Scene Choreography & Motion Engineering

### Purpose
Choreograph elements, cameras, and subtitles over time as pure, deterministic functions of time: $\text{Frame}(t) = f(t)$.

### Input & Output Contract
- **Input:** Word timings (`words.json`), scene kit (`kit.js`), and beat list.
- **Output:** `src/shots.js` (choreographed shot array), `src/core/captions.js` (timed subtitle chunks), and `src/main.js` (camera transforms).

### Skills & Their Specific Functions
* **`onetake`** (`lib/motion.js` & "Carry Principle")
  * **Role:** Boundary continuity and spatial kinematics.
  * **Function:** Forbids disjointed slide transitions. Implements physical boundary carries:
    - *Iris Expansion:* Subject aperture blooms to reveal the next environment.
    - *Curtain Wipes:* Foreground cardstock occluders sweep across the near plane.
    - *Coordinate Carryover:* The hero’s terminal position in scene $N$ anchors their entry in scene $N+1$.
    - *Spring Physics:* Samples precomputed 240Hz RK4 spring simulations for physical bounces.
* **`motion-doctrine`**
  * **Role:** Animation physics and cadence discipline.
  * **Function:** Governs velocity curves: enforces snappy $t_{80}$ attacks ($\le 0.23\text{s}$) paired with gradual settle tails. Enforces cadence contrast (interleaving 0.25s micro-moves with 2.5s holds) so visuals remain legible.
* **`cut-the-curve`**
  * **Role:** Velocity-aligned cut points.
  * **Function:** Triggers hard scene transitions exactly at peak motion velocity vectors ("cutting on action"), masking the visual shift with perceived momentum.
* **`seam-craft`**
  * **Role:** Geometric transitions.
  * **Function:** Bridges distinct scenes through camera alignment, matched horizon lines, and color-matched wipe corridors.
* **`captions-overlay`**
  * **Role:** Lower-third kinetic typography.
  * **Function:** Renders responsive cut-paper strips or text cards in title-safe zones ($y \approx 1250\text{–}1550$). Computes bounding-box line wrapping and highlights active words based on Whisper word boundaries (`Wd(word, line)`).
* **`oversized-cursor`**
  * **Role:** Operating system interaction realism.
  * **Function:** Implements procedural cubic bezier mouse curves, deceleration upon approach, tactile click scale-downs, and drag-and-drop tension lines for software demonstrations.
* **`hyperframes`** / **`remotion-to-hyperframes`**
  * **Role:** DOM/GSAP timeline orchestration.
  * **Function:** Binds HTML/CSS elements to frame-by-frame paused GSAP timelines (`window.__timelines`). Ensures zero CSS animation drift and deterministic seeks (`timeline.seek(t)`).

---

## Component 4: Sound Design & Room Acoustics

### Purpose
Build a tactile, multi-layered acoustic environment where speech, physical sound effects, and musical beds occupy balanced frequency bands without clashing.

### Input & Output Contract
- **Input:** Choreographed cue triggers (`data/cues.json`), `data/narration.wav`, and script music preference.
- **Output:** Master balanced audio track (`data/mix.wav`, 48kHz stereo, $-14\text{ LUFS}$, $-1\text{ dBFS}$ peak ceiling).

### Skills & Their Specific Functions
* **`faceless-shorts`** (`tools/mix.py`)
  * **Role:** Script-to-audio assembly pipeline.
  * **Function:** Generates the procedural soundtrack using NumPy and SciPy. Reads `data/cues.json` exported by the choreographing script, places synthesis algorithms or foley samples on exact millisecond markers, ducks music under speech, and exports mastering-ready WAV files.
* **`onetake`** (`references/sound.md` & `scripts/sfx_palette.py`)
  * **Role:** Single-room acoustic coherence.
  * **Function:** Prevents the "arcade sound" syndrome (disparate synthetic beeps). Routes all sound design through one physical acoustic space using convolution reverb. Restricts Foley to 5 material archetypes (paper/wood/glass/sub/air) and ducks music by $-6\text{dB}$ to $-10\text{dB}$ during narration.
* **`lemo-opuscar`** (Procedural Scoring)
  * **Role:** Ambient genre scoring.
  * **Function:** Synthesizes musical arrangements (e.g., Asian pentatonic pipa/zheng arpeggios, felt piano drones, or analog synthesizer pads) timed to emotional narrative peaks.

---

## Component 5: Quality Assurance & Verification Oracles

### Purpose
Audit the video mathematically and visually **before** presenting frames to human reviewers, catching drift, collisions, cadence flaws, or broken cues.

### Input & Output Contract
- **Input:** Compiled project code, audio mix, and timeline contract.
- **Output:** `review/all.jpg` (contact sheet), `probe.py` continuity scores, and static check logs (`CHECK OK`).

### Skills & Their Specific Functions
* **`faceless-shorts`** (`tools/capture.mjs check` & `sheet`)
  * **Role:** Headless browser test suite and visual QA.
  * **Function:**
    - `check`: Launches headless Chrome, steps through the timeline at 0.25s increments, and catches JavaScript exceptions, uninitialized variables, or NaN transforms.
    - `sheet`: Compiles a time-stamped contact sheet (`review/all.jpg`) tiled with every key frame to verify color consistency, caption legibility, and lack of visual collisions.
* **`onetake`** (`scripts/verify_promo.py` & `probe.py`)
  * **Role:** Automated motion oracle.
  * **Function:** Computes automated quality scores:
    - **Carry Score ($\ge 0.50$):** Measures surviving visual mass across scene boundaries; fails slideshow cuts.
    - **Cadence Ratio ($\ge 4\times$):** Fails videos with uniform shot durations (e.g., metronome-like 2s cuts).
    - **Stillness Audit:** Verifies that at least 25–35% of the timeline contains stationary rests.
    - **Framing Audit:** Ensures designated primary IDs (`__meta.inFrame`) never leave the screen.
* **`hyperframes-cli`** (`npx hyperframes check --json`)
  * **Role:** DOM/GSAP validation oracle.
  * **Function:** Validates track boundaries, title-safe margin compliance (80% title-safe, 90% action-safe), asset missing links, and CSS transform compatibility.
* **`gbro-collage-broll`** (Gate 2 & 3 Automated Audits)
  * **Role:** Keyframe and transition consistency gate.
  * **Function:** Verifies the start frame is clean/empty, the middle transition maintains tactile paper-tear texture, and the final frame matches the approved Gate 2 collage art.

---

## Component 6: Frame-Exact Deterministic Rendering & Compilation

### Purpose
Capture every frame from headless Chrome at full native resolution with physical shutter motion blur, muxing the image pipe into an H.264 video.

### Input & Output Contract
- **Input:** Web server serving `index.html`, Chrome executable, and `data/mix.wav`.
- **Output:** Master high-bitrate video file (`renders/<project-name>.mp4`).

### Skills & Their Specific Functions
* **`onetake`** (`scripts/render.py`)
  * **Role:** Physical shutter blur simulation.
  * **Function:** Injects multi-pass sub-frame sampling across a simulated 180° open shutter in linear color space. Fast moves ($>80\text{px/frame}$) receive true motion blur, eliminating digital strobing while skipping static frames to optimize compute time.
* **`hyperframes`** (`npx hyperframes render`)
  * **Role:** Deterministic Playwright capture.
  * **Function:** Drives headless Chromium via the Chrome DevTools Protocol (CDP). Freezes browser animation timers, seeks timelines frame by frame, and captures PNG buffers with zero GPU timing jitter.
* **`faceless-shorts`** (`tools/capture.mjs video`)
  * **Role:** Direct video pipe compilation.
  * **Function:** Streams raw JPEG buffers from Chromium directly into an FFmpeg stdin pipe:
    ```bash
    ffmpeg -f image2pipe -framerate 30 -i - -i data/mix.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k out.mp4
    ```
    This bypasses writing thousands of intermediate image files to disk.

---

## Component 7: Post-Production, Delivery & Distribution

### Purpose
Package deliverables for social platforms (YouTube Shorts, TikTok, Instagram Reels), generate preview thumbnails, and automate upload flows.

### Input & Output Contract
- **Input:** Master MP4 file (`renders/<project-name>.mp4`).
- **Output:** Compressed mobile-ready MP4 (`share.mp4`), primary cover still frame (`cover.jpg`), social title/tags, and published YouTube Short URL.

### Skills & Their Specific Functions
* **`faceless-shorts`** (Publishing Engine & Social Packaging)
  * **Role:** Master compression and thumbnail generation.
  * **Function:**
    - Generates lightweight sharing copies ($<35\text{MB}$) using two-pass CRF-21 encoding with `+faststart` metadata for instant mobile streaming.
    - Extracts the single highest-contrast cover frame (`review/cover/`).
    - Produces platform-ready metadata (title, caption, and 5–8 non-generic hashtags).
* **`faceless-shorts`** (`tools.zapier.youtube_upload_video`)
  * **Role:** Autonomous cloud publishing.
  * **Function:** Uploads master MP4s to temporary streaming buckets (Litterbox/Uguu), binds metadata tags, sets privacy flags (`private`/`unlisted`), and publishes directly to the user's connected YouTube channel via Zapier integrations.

---

## Pipeline Execution Summary Matrix

| Pipeline Component | Primary Skill(s) | Supporting / Quality Skill(s) | Key Output Artifact |
| :--- | :--- | :--- | :--- |
| **1. Ingestion & Narration** | `faceless-shorts`, Kokoro TTS | `reverse-any-video`, `changelog-video` | `lines.json`, `words.json`, `narration.wav` |
| **2. Art Direction & Assets** | `lemo-opuscar`, `gbro-collage-broll` | `style-sampling`, `figma`, `media-use` | `src/core/kit.js`, `PAL` design tokens |
| **3. Choreography & Motion** | `onetake` (`motion.js`), `hyperframes` | `motion-doctrine`, `cut-the-curve`, `captions-overlay` | `src/shots.js` (`f(t)` composition) |
| **4. Sound & Acoustics** | `faceless-shorts` (`mix.py`) | `onetake` (SFX Palette & Room Reverb) | `data/cues.json`, `data/mix.wav` |
| **5. Verification & QA** | `faceless-shorts` (`capture.mjs check`) | `onetake` (`verify_promo.py`), `probe.py` | `review/all.jpg` (Contact Sheet), QA logs |
| **6. Rendering & Muxing** | `faceless-shorts`, `hyperframes` | `onetake` (180° Shutter Blur Engine) | `renders/<project-name>.mp4` |
| **7. Packaging & Upload** | `faceless-shorts` (Zapier Engine) | `media-use` | Cover JPG, Share MP4, YouTube Short URL |

---

# Part II: Framework Ecosystems & Technical Comparison

## 1. High-Level Decision Matrix

| Dimension | HyperFrames | OneTake | GBRO Collage B-Roll | Lemo-Opuscar |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Paradigm** | Web standards (HTML/CSS/JS/GSAP) frame-by-frame rendering | Single continuous camera HTML composition with measured physics | 3-Gate AI video generation (Gemini Omni Flash first/last-frame) | Code-driven virtual film director (Canvas, WebGL, Three.js) |
| **Core Aesthetic** | Modern web, tech marketing, SaaS demos, animated charts, clean overlays | Kinetic type, fluid continuous camera, rebuilt UI, tactile mechanics | Halftone paper collage, stop-motion assembly, bold editorial color fields | 66+ distinct artistic styles (Oil painting, Ukiyo-e, LiDAR, Blueprint, Retro) |
| **Duration Sweet Spot** | 5s – 120s+ (multi-scene timelines) | 10s – 30s (promo/launch), up to 60s (demos) | ~5s per voiceover beat / concept | 15s – 90s+ (short film / story / explainer) |
| **Rendering Engine** | Playwright / Headless Chrome (`hyperframes render`) | Playwright frame-by-frame with 180° shutter blur (`render.py`) | Google Gemini Omni Flash (`gemini-omni-flash-preview`) | Node.js + Playwright Canvas/WebGL capture (`still.mjs`, `film.mjs`) |
| **Deterministic Output** | **100% deterministic** (timeline seekable, no timers) | **100% deterministic** (`window.__seek(t)`, pure functions) | Non-deterministic diffusion animation bounded by fixed keyframes | **100% deterministic** (frame-indexed time step) |
| **UI Handling** | Live DOM elements, SVG, and captured web pages | Rebuilds real UI from screenshots into 3D camera plane | Graphic cutout metaphor | Canvas/WebGL vector rendering or archived material |
| **Audio Strategy** | HTML `<audio>` elements, HeyGen TTS, and soundtrack muxing | Synthesized physics SFX in a single room reverb + Kokoro TTS | Delivered silent (designed to sit under spoken voiceover) | Multi-track sample scoring + Kokoro / Edge-TTS narration |
| **Primary Strength** | Production-ready, modular compositions, Studio GUI, cloud renderable | Beats carry into each other; strictly prevents "PPT slideshow" feeling | Fast, high-impact conceptual B-roll; saves API costs via gates | Zero AI hallucinations; rich artistic direction; 66+ ready styles |
| **When NOT to Use** | Non-code generative realistic video (talking head without HeyGen) | Long-form multi-scene cuts; standard cut-to-cut video editing | Multi-scene narrative films; precise pixel-perfect UI reproduction | Fast templated SaaS promos; raw footage video trimming |

---

## 2. HyperFrames Ecosystem

### 2.1 Core Philosophy & Architecture
HyperFrames is an open-source framework by HeyGen that turns standard web technologies (**HTML, CSS, GSAP timelines, and media**) into deterministic, broadcast-quality MP4 videos.

- **Deterministic Timeline Contract:** HyperFrames seeks a paused timeline frame by frame. Timed elements use `class="clip"`, `data-start="<seconds>"`, and `data-duration="<seconds>"`.
- **GSAP Timelines:** Each scene registers a paused GSAP timeline: `window.__timelines["<data-composition-id>"] = tl`.
- **Zero Drift:** Forbidden primitives: `Date.now()`, unseeded `Math.random()`, `setTimeout`, `setInterval`, network fetches during rendering, or CSS animations that are not driven by timeline progress.
- **Studio Interoperability:** Projects maintain an editable structure (`index.html`, `compositions/`, `assets/`) that can be opened and edited inside the desktop or web HyperFrames Studio.

### 2.2 The 15 HyperFrames Skills

#### A. Core Published Skills (`skills/`)
1. **`hyperframes`**
   - **Role:** Primary authoring loop and rendering contract.
   - **Usage:** Always read first when creating, editing, or rendering HyperFrames videos. Enforces composition boundaries, safe title margins (80% title-safe, 90% action-safe), track types, and validation rules.
   - **Key Commands:** `npx hyperframes init <dir>`, `npx hyperframes check --json`, `npx hyperframes render`.
2. **`hyperframes-cli`**
   - **Role:** Complete command-line interface runbook.
   - **Usage:** Inspect timeline tracks (`timeline --json`), run static checks (`check --json`), inspect user changes since last turn (`history --since mine`), take visual review snapshots (`snapshot --review`), and compile videos (`render`).
3. **`hyperframes-registry`**
   - **Role:** Component and asset catalog search.
   - **Usage:** Before writing a custom animation, chart, transition, or card from scratch, search the registry (`npx hyperframes registry search <term>`) to reuse proven blocks.
4. **`media-use`**
   - **Role:** Audio, video, avatar, and media treatment workflow.
   - **Usage:** Dictates when HeyGen AI avatars or voices are appropriate vs free assets; applies cinematic treatments (color grading, film grain, lens blur) via `npx hyperframes media-treatment` rather than heavy CSS filters.
5. **`remotion-to-hyperframes`**
   - **Role:** Migration toolkit.
   - **Usage:** Translates Remotion (React-based) compositions, spring mechanics, and interpolate functions into HyperFrames HTML, CSS, and GSAP timelines.
6. **`reverse-any-video`**
   - **Role:** Video reverse-engineering.
   - **Usage:** Takes any existing reference MP4, deconstructs its visual layers, keyframes, typography, and pacing, and reconstructs it as a native HyperFrames project.
7. **`slideshow`**
   - **Role:** Photo showcase and dynamic gallery generator.
   - **Usage:** Creates image sequences, pan-and-zoom (Ken Burns) effects, transitions, and text callouts from a folder of images.
8. **`style-sampling`**
   - **Role:** Design system and aesthetic extraction.
   - **Usage:** Extracts color palettes, typography scales, spacing, and motion curves from brand guidelines or reference videos.
9. **`figma`**
   - **Role:** Design file importer.
   - **Usage:** Converts Figma frames, auto-layouts, vectors, and typography styles directly into clean HyperFrames DOM structures.

#### B. Motion & Craft Skills (`.agents/skills/`)
10. **`captions-overlay`**
    - **Role:** Kinetic subtitles and speech synchronization.
    - **Usage:** Formats karaoke-style word-by-word highlights, Reels/TikTok style overlays, and ensures title-safe placement.
11. **`changelog-video`**
    - **Role:** Release notes and update video automation.
    - **Usage:** Converts Markdown changelogs or git commit digests into engaging 15–30s product teaser clips.
12. **`cut-the-curve`**
    - **Role:** Camera cutting and velocity alignment.
    - **Usage:** Ensures scene cuts happen at peak motion velocity (cutting on action) to create dynamic, seamless edits.
13. **`motion-doctrine`**
    - **Role:** Core animation physics and rhythm principles.
    - **Usage:** Governs easing curves, rest frames (holding still so motion registers), cadence contrast, and avoiding robotic linear movement.
14. **`oversized-cursor`**
    - **Role:** Realistic OS cursor interactions.
    - **Usage:** High-resolution vector cursor movements, click states, drags, and hover effects that look natural rather than automated.
15. **`seam-craft`**
    - **Role:** Seamless scene transitions.
    - **Usage:** Connects two disparate scenes using geometric wipes, spatial zooms, and color matches without abrupt black frames.

---

## 3. OneTake (`onetake`)

### 3.1 Core Philosophy: "Every Beat Grows Out of the Last"
Created by Patrick (`@paojiaofty`), OneTake tackles the fundamental flaw of AI motion design: **the slideshow effect** (where scenes simply replace each other via fades or slides).

OneTake enforces that **every beat boundary carries a surviving element**:
- A search input collapses into a line $\to$ shoots across the desk $\to$ unfolds as the bezel of a mobile phone.
- A card grows until it fills the entire viewport and becomes the next page.
- At the end, all elements fold into the logo lockup in a single continuous stroke.

### 3.2 The Automated Oracle (`probe.py` & `verify_promo.py`)
OneTake includes an automated quality assurance auditor that tests the video **before** showing it to a human:
- **Carry Score ($\ge 0.50$):** Measures whether graphical mass visually transitions across cut boundaries.
- **Cadence Ratio ($\ge 4\times$):** Fails any film where shot durations are uniform (e.g., each scene lasting exactly 2 seconds).
- **Stillness Audit:** Fails films that never rest. Motion only feels fast when contrasted with deliberate stillness.
- **Shutter Motion Blur:** Renders every moving frame with 180° open shutter simulation in linear color space.
- **Audio Room Acoustic:** Ensures all synthesized UI clicks, whooshes, and Foley share a coherent reverb acoustic, with music ducked under key hits.

### 3.3 Rebuilding UI Instead of Screen Recording
OneTake never uses blurry, low-framerate screen recordings:
1. Rebuilds the user interface in HTML/CSS from screenshots using `lib/ui_kit.js`.
2. Places the interface on a virtual 3D camera plane.
3. Allows the camera to zoom from $1\times$ to $300\times$ with razor-sharp vector clarity.

### 3.4 Operational Protocol & Workflow
1. **Analyze Reference:** Run `python3 scripts/analyze_ref.py ref.mp4 --out ana/` to extract stillness percentage, cuts, and energy curves.
2. **Select Concept:** Pick one visual concept (e.g., "One dot becomes the whole film", "Chain reaction collision").
3. **Draft Beat Sheet:** Name the surviving element at every single boundary.
4. **Code Composition:** Build the single HTML file using `lib/motion.js` (~38 measured spring and curve functions).
5. **Verify with Oracle:** Run `python3 scripts/verify_promo.py` to get pass/fail metrics.
6. **Final Render:** Render draft at 1080p30 or final at 4K60.

---

## 4. GBRO Collage B-Roll (`gbro-collage-broll`)

### 4.1 Core Philosophy & Visual Style
GBRO Collage B-Roll transforms a short voiceover line (~5 seconds) into an editorial **halftone paper-collage assemble-from-empty** stop-motion B-roll video.

- **Aesthetic:** Monochromatic or flat solid-color paper background + high-contrast black-and-white halftone photograph cutouts + vibrant cardstock paper accents.
- **Motion:** Stop-motion, tactile snapping: pieces slide in, rotate, and lock into place from an empty canvas.
- **Default Delivery:** 9:16 vertical, 5 seconds, 720×1280 (or 1080×1920), 24 fps, silent MP4 (ready to be placed directly underneath voiceover narration).

### 4.2 The Mandatory 3-Gate Approval Protocol
To eliminate wasted API costs and align creative intent, the skill enforces three sequential approval gates:

```
[Voiceover Text]
       │
       ▼
┌───────────────────────────────┐
│ Gate 1: Visual Metaphor       │  --> Zero API cost
│ (Idea, Cutouts, Color, Order) │  --> Pure text proposal
└──────────────┬────────────────┘
               │ (User Confirms)
               ▼
┌───────────────────────────────┐
│ Gate 2: Still Keyframe        │  --> Generates final assembled image
│ (9:16 Halftone Paper Collage) │  --> Contact sheet preview
└──────────────┬────────────────┘
               │ (User Confirms)
               ▼
┌───────────────────────────────┐
│ Gate 3: Video Generation      │  --> Gemini Omni Flash first/last-frame
│ (Empty Canvas -> Assembled)   │  --> Automated frame-by-frame QA
└───────────────────────────────┘
```

1. **Gate 1 · Metaphor Confirmation:**
   - Proposes: Core visual metaphor, key cutout elements, solid background paper color, and assembly sequence.
   - *No images or videos are generated.* Completely free to iterate.
2. **Gate 2 · Still Keyframe Confirmation:**
   - Generates the assembled collage image via `image_gen` or Imagen.
   - Shows the user the contact sheet. User checks composition, texture, and visual punch.
3. **Gate 3 · Video Generation & Automated QA:**
   - Calls `scripts/generate_video.py` using `gemini-omni-flash-preview` with first frame (empty paper) and last frame (Gate 2 image).
   - Automatically runs QA: extracts frames at each second, verifies the first frame is clean/empty, and checks the final landing frame against the keyframe.

### 4.3 Trigger Keywords
- `collage b-roll`
- `纸拼贴 b-roll`
- `半调拼贴`
- `拼贴风格配画面`
- `gbro-collage-broll`

---

## 5. Lemo-Opuscar (`lemo-opuscar`)

### 5.1 Core Philosophy: "A Toolbox of Film Styles Made in Code"
Created by Lemomo (`@lemomo_ai`), Lemo-Opuscar rejects generic AI diffusion video hallucinations and stock clips. It empowers the coding agent to act as a **film director**, writing code (HTML5 Canvas, WebGL, Three.js, SVG) to generate, score, and narrate complete films.

- **66+ Handcrafted Film Styles:**
  - *Painterly & Artistic:* Impasto Oil Painting (油画厚涂), Watercolor Brush (水彩笔刷), Ukiyo-e (浮世绘), Crayon Book, Risograph, Chalkboard.
  - *Technical & Explainer:* Satellite Briefing (卫星简报), LiDAR Survey (激光雷达测绘), Exploded Teardown (产品拆解 3D), Circuit Board, Blueprint, Isometric Infographic.
  - *Documentary & Archive:* Archival light table, documentary news montage, CRT terminal, microfilm dossier.
- **Complete In-House Production:**
  - Visuals rendered frame-by-frame via Node.js + Playwright (`core/render/still.mjs`, `core/render/film.mjs`).
  - Narration synthesized via offline Kokoro TTS or Edge-TTS.
  - Musical score arranged from royalty-free sample instruments and mixed into the timeline.

### 5.2 The Director Protocol (`DIRECTOR.md`)
1. **Style Selection:** Choose from the 66+ library styles or author a custom style in `~/lemo-my-styles/`.
2. **Treatment (`TREATMENT.md`):** One round of clarifying questions with the user, establishing narrative arc, tone, voice, and pacing.
3. **Storyboard Preview:** Generates key static frames (`core/render/still.mjs`) to verify color harmony and visual fidelity before full compilation.
4. **Code Generation:** Writes custom scene code using the style's shader/canvas primitives.
5. **Final Assembly:** Mixes video, TTS voice track, and sound score into final MP4.

### 5.3 Trigger Keywords
- `lemo-opuscar`
- `做出某某风格的短片` / `make a film in <style>`
- `产品拆解动画` / `exploded teardown animation`
- `水彩风格视频` / `watercolor video`
- `激光雷达测绘视频` / `LiDAR survey video`

---

## 6. Practical Scenario Guide: Which Tool Should You Use?

| User Request / Scenario | Recommended Skill | Reason |
| :--- | :--- | :--- |
| **"Make a 15-second teaser for our new SaaS app from these screenshots."** | **`onetake`** | Rebuilds the UI in 3D camera space, creates continuous seamless flow without cuts, and passes the strict continuity oracle. |
| **"Create a product marketing video with title cards, audio tracks, and animated metrics."** | **`hyperframes`** | Provides robust multi-scene architecture, timeline variables, Studio preview, and deterministic export. |
| **"I have a 5-second voiceover quote: 'AI doesn't replace thinking, it mirrors your assumptions.' Make a punchy visual for it."** | **`gbro-collage-broll`** | Editorial halftone paper collage turns abstract ideas into tactile stop-motion metaphors with the 3-gate approval safety check. |
| **"Make a 45-second explainer about our coffee roasting process in a traditional watercolor or oil painting style."** | **`lemo-opuscar`** | Features pre-tuned fine art canvas/shader styles, automated narrative pacing, and original sample-based music scoring. |
| **"Show an exploded 3D CAD teardown of our hardware device."** | **`lemo-opuscar`** (`exploded-teardown` style) | Built-in Three.js spatial teardown mechanics with camera orbits and dimension lines. |
| **"Add animated karaoke-style captions to this vertical reel."** | **`captions-overlay`** (HyperFrames) | Word-by-word highlight synchronization, title-safe margin enforcement, and responsive text sizing. |
| **"Audit my promo video code — it feels like a boring PowerPoint presentation."** | **`onetake`** (`probe.py` / `verify_promo.py`) | Mathematically scores carry across boundaries and flags uniform cadences or missing rests. |

---

## 7. Workspace Skill Installation Tree

All skills are linked directly from their local repositories into the workspace agent customization directories:

```
d:\animations\hyperframes_similartoolstesting/
├── .agents/skills/                    <-- Antigravity / Codex discovery path
│   ├── captions-overlay               --> hyperframes/.agents/skills/captions-overlay
│   ├── changelog-video                --> hyperframes/.agents/skills/changelog-video
│   ├── cut-the-curve                  --> hyperframes/.agents/skills/cut-the-curve
│   ├── faceless-shorts                --> faceless-shorts
│   ├── figma                          --> hyperframes/skills/figma
│   ├── gbro-collage-broll             --> gbro-collage-broll
│   ├── hyperframes                    --> hyperframes/skills/hyperframes
│   ├── hyperframes-cli                --> hyperframes/skills/hyperframes-cli
│   ├── hyperframes-registry           --> hyperframes/skills/hyperframes-registry
│   ├── lemo-opuscar                   --> lemo-opuscar/plugin/skills/lemo-opuscar
│   ├── media-use                      --> hyperframes/skills/media-use
│   ├── motion-doctrine                --> hyperframes/.agents/skills/motion-doctrine
│   ├── onetake                        --> onetake
│   ├── oversized-cursor               --> hyperframes/.agents/skills/oversized-cursor
│   ├── remotion-to-hyperframes        --> hyperframes/skills/remotion-to-hyperframes
│   ├── reverse-any-video              --> hyperframes/skills/reverse-any-video
│   ├── seam-craft                     --> hyperframes/.agents/skills/seam-craft
│   ├── slideshow                      --> hyperframes/skills/slideshow
│   └── style-sampling                 --> hyperframes/skills/style-sampling
├── .claude/skills/                    <-- Claude Code discovery path (mirrored junctions)
├── gbro-collage-broll/                <-- Full source & scripts
├── hyperframes/                       <-- Full monorepo source, packages & CLI
├── lemo-opuscar/                      <-- Full library, 66+ styles & core renderers
└── onetake/                           <-- Full source, motion library, oracle & cases
```

### Verified Local Environment Prerequisites
- **Python:** `3.14.6` (and `~/.faceless-shorts/venv/Scripts/python.exe` with NumPy, SciPy)
- **Node.js:** `v24.18.0`
- **npm:** `11.17.0`
- **FFmpeg / FFprobe:** `9.0-full_build`

---

# Part III: Deep-Dive Technical & Customization Manual (Faceless Shorts Engine)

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
- **The Engine's Solution**: `scripts/voice.py` detects punctuation groups, synthesizes full grammatical sentences in a single continuous pass for natural human intonation, and then algorithmically detects speech energy valleys (using 10 ms RMS windows) to snap visual cuts to natural mid-sentence pauses.

### 2.2 Anatomical Structure of `script.json`
Located at the root of every project:

```json
{
  "title": "Not Overthinking. Just Tuned In.",
  "voice": "bm_george",
  "speed": 0.95,
  "lead": 0.50,
  "outro": 1.50,
  "gap": 0.55,
  "music": "ethereal",
  "lines": [
    {
      "text": "You knew who was calling before the phone even rang.",
      "caps": "YOU KNEW *WHO WAS CALLING | BEFORE THE PHONE *RANG."
    },
    {
      "text": "You walk into a room and feel the mood before anyone says a word.",
      "caps": "YOU FEEL THE *MOOD | BEFORE ANYONE SAYS A *WORD."
    }
  ]
}
```

#### Key Fields:
- **`voice`**: Kokoro voice model (e.g., `am_michael` [US Male explainer], `af_heart` [US Female warm], `bm_george` [UK Male documentary]).
- **`speed`**: Playback rate multiplier ($0.90$ to $1.15$). Shorts perform best at $0.95$–$1.05$.
- **`lead`**: Silence buffer in seconds before the first syllable fires (allows initial camera move to establish).
- **`outro`**: Hold time on the final frame after narration completes before the loop fades.
- **`gap`**: Default breathing pause between complete sentences.
- **`text`**: Spoken input. Numbers **must be spelled out phonetically** (`"nineteen forty-five"` instead of `"1945"`; `"twenty-eight million"` instead of `"28,000,000"`).
- **`caps`**: Pipe character `|` splits caption phrases (1–3 words). Asterisk `*` designates the highlight color word (e.g. amber `#FFB862` or crimson).

### 2.3 The Timing Bridge: `lines.json` and `words.json`
- **`scripts/voice.py`** outputs:
  - `data/narration.wav`: The raw master voice track.
  - `data/lines.json`: `{ duration, lines: [{ i, text, start, end }] }`.
- **`scripts/words.py`** aligns Whisper tokens against script text:
  - `data/words.json`: Array of `{ w: "word", line: 0, s: 0.45, e: 0.82 }`.
- **`src/core/timing.js`** loads these JSON tables and exposes helper functions:
  - `L(i)`: Float timestamp when line `i` begins speech.
  - `Le(i)`: Float timestamp when line `i` finishes speech.
  - `Wd('word', i, 's' | 'e')`: Exact start (`'s'`) or end (`'e'`) timestamp of the first word matching the string prefix in line `i`.

---

## 3. How Scenes are Visualized (The Director's Mental Model)

Scene conception in this engine is fundamentally **cinematic and kinetic**, not decorative. Follow this 5-step mental process:

### 1. The 3-Second Cut Cadence
Short-form retention collapses if the viewer stares at a static composition for more than 3 seconds. 
- Break every 30–45 second narrative into **10 to 14 cuts**.
- A cut is an instantaneous change of camera angle, scale, or environment.

### 2. Anchoring Action to the "Climax Word"
Do not trigger animations at arbitrary timestamps. Every animation must land on a spoken word:
```javascript
// Example from shots.js:
const st = L(0);
const phoneWord = Wd('phone', 0) - st; // offset relative to shot start

add({
  id: 'S00',
  at: st,
  draw(lt, d, t) {
    // Premonition ripple pulses precisely when "phone" is spoken
    drawScene0_Telephone(t, lt / d);
  }
});
```

### 3. Continuous Camera Kinematics (Punch + Drift)
A stationary camera feels lifeless. The engine in `src/main.js` automatically applies three layers of camera motion to every single shot:
1. **Punch-in on cut**: Starts scaled at $1.04\times\text{–}1.06\times$ and relaxes to $1.00\times$ within 0.18–0.25 seconds using an ease-out curve (`eo`). This simulates an optical impact.
2. **Continuous Drift / Push**: Over the duration $d$ of the shot, smoothly zooms in by an extra $4\%\text{–}6\%$ (`sh.zoom ?? 0.05`) using an ease-in-out curve (`eio`).
3. **Hand-Held Micro-Drift**: A subtle two-sine oscillation (~0.6mm felt motion) that keeps locked frames organically alive.

### 4. Visual Mode Consistency
- **Deep Dive 3D Style**: The narrative must move between 3 worlds:
  1. *Real World* (warm sunlight, person in kitchen/room).
  2. *X-Ray Glass* (body turns to cyan `#4FD1E8` glass, organs visible).
  3. *Macro Microscopic* (deep red blood vessel, cells, high bloom).
  *Rule*: Never mix modes within an object (e.g. no fabric shirt on an x-ray torso).
- **Paper-Lantern Shadow Box & Moonlit Papercut Diorama (`papercut-diorama`)**: Everything is cut cardstock stacked in a depth cavity across 6–9 layers. Back layers are light and atmospheric, front layers are deep indigo/near-black, light is warm amber/gold (`#F4DDA6`, `#FFB862`), drop shadows scale with depth $z$, and hand-moved elements update stepped at 12 fps stop-motion. Palettes: Ember Teal, Slate Dusk, Cobalt Violet.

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
         │ SUBTITLE / CAPTION ZONE (y: 1400-1550) │  (Primary text sits here)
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
| **2D Styles** (*Paper Atlas, Paper Lantern, Inside Out, Stick Story*) | 30 – 45 s | **2 – 3 minutes** | Memory retention during frame serialization |
| **3D Styles** (*Tall Tale, Deep Dive, Night File*) | 30 – 50 s | **60 – 90 seconds** | Headless Chrome WebGL rendering speed |

### 4.2 Why Does the Limit Exist?
1. **Frame-by-Frame Chrome Capture Protocol**:
   Unlike real-time video playback, `tools/capture.mjs` runs headless Google Chrome via Chrome DevTools Protocol (CDP). For every individual frame, CDP calls:
   ```javascript
   const d = OP.frame(t, q); // Canvas to base64 JPEG
   ```
   At 30 FPS, a 42-second video requires capturing **1,286 full-resolution (1080×1920) JPEG frames** over WebSockets and piping them into FFmpeg.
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
- **File**: `src/main.js`
  - Links to `<canvas id="cv">`. Dimensions are defined in `index.html` as `width="1080" height="1920"`.
  - Camera transform logic:
    ```javascript
    const punch = 1 + 0.04 * (1 - eo(clamp(lt / 0.18))); // Cut optical punch-in
    const drift = 1 + (sh.zoom ?? 0.045) * eio(clamp(lt / d)); // Continuous push
    const hx = Math.sin(t * 1.37) * 3.2; // Hand-held micro-drift
    const hy = Math.cos(t * 1.09) * 2.5;
    const [cx, cy] = sh.cam || [540, 960]; // Camera pivot point
    ```
  - Fades in from void color on open and fades out at the conclusion.

### 6.2 The Timeline & Shot Choreography
- **File**: `src/shots.js`
  - **`buildShots()`**: Instantiates the array of shots `shots` and audio cues `cues`.
  - **`add({ id, at, cam, zoom, rot, note, draw(lt, d, t) })`**:
    - `at`: Start timestamp in seconds.
    - `cam`: `[x, y]` pivot coordinates for the camera center.
    - `zoom`: Zoom multiplier across the shot duration.
    - `rot`: Camera tilt angle.
    - `draw(lt, d, t)`: Local time `lt`, duration `d`, global time `t`.
  - **`cue(time, type, opts)`**: Registers Foley triggers for `tools/mix.py` (e.g. `cue(1.10, 'snip', { gain: 0.65 })`).
  - **Carry Transitions**:
    - `curtainWipe(p)`: Sliding cardstock occluder.
    - `dissolveBlur(p)`: Focal plane dissolution.
    - `lanternIrisOpen(p, cx, cy)`: Concentric light bloom reveal.

### 6.3 Typography, Captions, & Highlight Colors
- **File**: `src/core/captions.js`
  - `CAPLOOK`:
    ```javascript
    export const CAPLOOK = {
      font: "700 72px 'Fraunces', serif",
      y: 1545,
      maxW: 940,
      cardFill: '#0d1326', // Deep indigo cut paper
      paperEdge: 'rgba(255, 184, 98, 0.80)', // Warm amber top rim
      textDefault: '#E8DCC8',
      textHighlight: '#FFD285', // Radiant amber highlight word
      amberGlow: '#FFB862'
    };
    ```
  - **`drawCaption(t)`**: Finds the active chunk at time $t$. Applies an organic spring bounce on entrance (`eob`).
  - **Swallowtail Paper Strip**: Draws deckled edges, swallowtail notches (燕尾), and gold foil flecks.

### 6.4 Visual Primitives & The Art Kit
- **File**: `src/core/kit.js`
  - `PAL`: Master palette object (void, sky layers, mid layers, front layers, amber backlight, brass rivets).
  - `applyPaperGrain(alpha)`: Simulates organic pulp fibers and threads via `soft-light` blending.
  - `setPaperShadow(z, col)` / `clearPaperShadow()`: Real-time physical drop shadows between stacked card layers.
  - `drawPaperHero(x, y, scale, pose, t)`: Lotte Reiniger jointed silhouette stick-man rig with stepped 12fps motion, brass pin rivets, chest lantern aperture, and psychic eye flare.
  - `drawAmberBacklight(x, y, r, intensity, t)`: Analytic radial illumination bleeding through paper holes.
  - Dedicated scene drawing functions: `drawScene0_Telephone` through `drawScene8_NeverAlone`.

### 6.5 Math, Easing, & Animation Curves
- **File**: `src/core/lib.js`
  - `clamp(v, min, max)`: Restricts values to ranges.
  - `lerp(a, b, t)`: Linear interpolation.
  - `seg(t, a, b)`: Normalized progress ($0.0 \to 1.0$) between time $a$ and time $b$.
  - `eo(p)`: Ease-Out cubic curve ($1 - (1-p)^3$). Swift impact settling.
  - `eio(p)`: Ease-In-Out cubic curve. Organic continuous drift.
  - `eob(p)`: Ease-Out-Bounce curve. Tactile spring landing for cardstock.
  - `rnd(i)`: Deterministic noise generator (zero unseeded `Math.random()`).

### 6.6 Audio Mixing & Procedural Sound Effects
- **File**: `tools/mix.py`
  - Reads `data/cues.json` exported by `node tools/capture.mjs cues`.
  - Generates mathematical sound synthesis via NumPy & SciPy:
    - `snip()`: Metallic scissor shear + paper fiber crackle.
    - `swish()`: Filtered noise flutter for sliding paper cards.
    - `tap()`: Finger crease tap on cardstock.
    - `whoosh()`: Acoustic air displacement.
    - `woodblock()`: Resonant hollow woodblock tap.
    - `thud()`: Dull cardboard step under load.
    - `snap()`: Paper unfold "pa" snap.
    - `gong()`: Singing Chinese/Tibetan resonant chime.
  - Normalizes speech to $-19\text{ dB RMS}$, ducks music by $10\text{ dB}$ under narration, and masters through a tanh limiter to $-14\text{ LUFS}$ ($-1\text{ dBFS}$ peak ceiling).

### 6.7 Video Capture & Rendering Pipeline
- **File**: `tools/capture.mjs`
  - `node tools/capture.mjs check`: Boots headless Chrome, steps through all timestamps at 0.25s intervals, verifies duration, logs any exceptions.
  - `node tools/capture.mjs cues`: Exports `data/cues.json` containing all audio triggers for `mix.py`.
  - `node tools/capture.mjs sheet review/all.jpg 1 9`: Generates a contact sheet with 1 frame every 1.0s for visual review.
  - `node tools/capture.mjs frames review/cover "2.5,10.5,40.5"`: Dumps full-resolution keyframes for thumbnails.
  - `node tools/capture.mjs video renders/out.mp4`: Captures all frames sequentially, combines with `data/mix.wav`, and compiles through FFmpeg with `yuv420p` profile for universal playback.

---

## 7. Step-by-Step Production Runbook

When creating any new short film or video in this repository:

1. **Scaffold Project**:
   ```bash
   bash .agents/skills/faceless-shorts/scripts/new_video.sh <style> <short-name>
   ```
2. **Draft Script**:
   Edit `script.json`. Ensure lines represent cuts (every 1.5–3.5 s). Add `"caps"` with `*` on keywords.
3. **Generate Local Voice & Timings**:
   ```bash
   python .agents/skills/faceless-shorts/scripts/voice.py <short-name>
   python .agents/skills/faceless-shorts/scripts/words.py <short-name>
   ```
4. **Build Art Kit & Choreography**:
   - Write custom visual elements and palettes in `src/core/kit.js`.
   - Choreograph scenes in `src/shots.js`, binding actions to words via `Wd('word', line)`.
   - Enforce OneTake "Carry Principle" transitions across all scene boundaries.
5. **Generate Audio & Verify QA**:
   ```bash
   node tools/capture.mjs check
   node tools/capture.mjs cues
   & "C:\Users\Lenovo\.faceless-shorts\venv\Scripts\python.exe" tools/mix.py .
   node tools/capture.mjs sheet review/all.jpg 1 9
   ```
6. **Compile Final Master Video**:
   ```bash
   node tools/capture.mjs video renders/<short-name>.mp4
   ```

