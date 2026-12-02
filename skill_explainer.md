# Comprehensive Skill & Tool Explainer: Motion, Video & Animation Frameworks

This document serves as the persistent architectural reference, technical comparison, and operational guide for the four animation and video-generation toolkits installed in this repository:
1. **HyperFrames** (`heygen-com/hyperframes`)
2. **OneTake** (`feitangyuan/onetake`)
3. **GBRO Collage B-Roll** (`pyang5166/gbro-collage-broll`)
4. **Lemo-Opuscar** (`lemomo-ai/lemo-opuscar`)

All 18 corresponding skills have been linked and configured under `.agents/skills/` and `.claude/skills/` for immediate discovery by Antigravity, Claude Code, and Codex agents.

---

## 1. High-Level Comparison & Decision Matrix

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

OneTake enforces that **every beat boundary carries an surviving element**:
- A search input collapses into a line $\rightarrow$ shoots across the desk $\rightarrow$ unfolds as the bezel of a mobile phone.
- A card grows until it fills the entire viewport and becomes the next page.
- At the end, all elements fold into the logo lockup in a single continuous stroke.

### 3.2 The Automated Oracle (`probe.py` & `verify_promo.py`)
OneTake includes an automated quality assurance auditor that tests the video **before** showing it to a human:
- **Carry Score ($\ge 0.70$):** Measures whether graphical mass visually transitions across cut boundaries.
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

## 7. Workspace Skill Installation Details

All skills are linked directly from their local repositories into the workspace agent customization directories:

```
d:\animations\hyperframes_similartoolstesting/
├── .agents/skills/                    <-- Antigravity / Codex discovery path
│   ├── captions-overlay               --> hyperframes/.agents/skills/captions-overlay
│   ├── changelog-video                --> hyperframes/.agents/skills/changelog-video
│   ├── cut-the-curve                  --> hyperframes/.agents/skills/cut-the-curve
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

### Verified Local Environment Prerequsites
- **Python:** `3.14.6`
- **Node.js:** `v24.18.0`
- **npm:** `11.17.0`
- **FFmpeg / FFprobe:** `9.0-full_build`

Whenever you reference or invoke any of these skills in future conversations, the agent has full access to the source code, reference guidelines, and executable scripts.

