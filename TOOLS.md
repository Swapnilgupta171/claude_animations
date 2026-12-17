# Tool register

Every tool, skill and repo found in reels (or elsewhere), and where it stands here.
**When a new tool reel comes in:** watch it, look each tool up in this file first (name, repo, or what it does), add only what's new, update the status of what's already here, and add the reel to the log at the bottom.

Status: **in use** · **installed** (set up, not yet in the pipeline) · **testing** · **on hold** · **to try** · **reference** (look, don't install) · **skip**

Licence and star figures came from ChatGPT web research on 2026-12-04, not from installing everything. Check a repo's licence before using it on monetised work.

## Sound

| Tool | Link | Licence | What it does | Status | Notes |
|---|---|---|---|---|---|
| Earshot | [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) | MIT (sounds free for commercial use, no credit) | 922 sound effects written as code; makes variations; "listen" extra measures loudness, timing, sync vs cuts, critique | **in use** | DEFAULT Felt Sense SFX since 2026-12-04. Venv `tools/earshot`, pack `studio/sfx/earshot` (39 sounds), builder `tools/build_earshot_pack.py`. Listen extra installed 2026-12-04 (models on D: `tools/models/earshot`, env var EARSHOT_HOME). Not yet in the ytvideos mixers (user: not now). |
| Openverse API | [api.openverse.org](https://api.openverse.org/v1/) | per file (pick CC0) | Search 5M+ openly licensed audio; use Freesound + CC0 only | **on hold** | Fetcher `tools/openverse_fetch.py`; 20 test clips in `studio/sfx/openverse`. `category=sound_effect` returns 0, so leave it out. Files are MP3 previews; check each Freesound page. |
| sfxwright | [m4bwav/sfxwright](https://github.com/m4bwav/sfxwright) | MIT | Shot list -> sound list, places and checks sync | **skip** | 6 stars; its sync claim couldn't be confirmed; may not be the tool the reel meant. |
| Wyzowl SFX kit | [wyzowl/sfx-kit](https://github.com/wyzowl/sfx-kit) | CC0 | 320 WAVs with sync points | **in use** | `studio/sfx/wyzowl`; now the fallback (`"sfx": "wyzowl"`); still used by ytvideos mixers. |

## Voice

| Tool | Link | Licence | What it does | Status | Notes |
|---|---|---|---|---|---|
| VoiceStudio | [debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio) | AGPL-3.0 (model weights vary) | Local ElevenLabs alternative: clone, design, dub, transcribe; API + MCP | **to try** | Next candidate: compare against Chatterbox (`studio/voiceclone/chatterbox`). "646 languages" depends on engine. |

## Animation and motion

| Tool | Link | Licence | What it does | Status | Notes |
|---|---|---|---|---|---|
| HyperFrames | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Apache-2.0 | HTML/CSS/JS animation rendered to video; Claude skills | **in use** | In `pipeline.md`. |
| Lemo-Opuscar | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | MIT code; style docs restrict commercial redistribution | 99 film styles made in code | **installed** | `animation_skills/lemo-opuscar`. Check style licence before monetised use. |
| papercraft | [xikhar/papercraft](https://github.com/xikhar/papercraft) | MIT | Pop-up paper scenes and animation from code | **testing** | Study + seasons demo via ChatGPT bridge, 2026-12-04, in `papercraft-lab/`. |
| ShotCraft | [Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) | Apache-2.0 (assets separate) | Shot recipes + motion samples for product promos (Remotion) | **to try** | Good for brand/explainer work. |
| Motion Maxxing | [Tejashmakwana/motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing) | Apache-2.0 | Checks timing and easing of motion films | **to try** | Quality pass for any animation. |
| anidoodle | [alexgreensh/anidoodle](https://github.com/alexgreensh/anidoodle) | Apache-2.0 | Self-drawing doodle animation in code | **to try** | |
| PixelFX | [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) | MIT | Library of pixel-art effects + skill | **to try** | Effects library, not a full "fight scene from a prompt" generator. |
| mg-styles-15 | [Vincentwei1021/mg-styles-15](https://github.com/Vincentwei1021/mg-styles-15) | MIT (assets vary) | 15 sample motion films with prompts | **reference** | Not an installable skill. |
| Remotion | [remotion-dev/remotion](https://github.com/remotion-dev/remotion) | Remotion licence (some companies pay) | Video from React code | **reference** | |
| Blender MCP | [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | GPL-3.0 + others | Claude drives Blender | **to try** | Community project. |
| 3D Wiz | not found | - | "3D objects and animation" plugin | **skip** | No repo found. |

## Cleanup

| Tool | Link | Licence | What it does | Status | Notes |
|---|---|---|---|---|---|
| rembg | [danielgatis/rembg](https://github.com/danielgatis/rembg) | MIT (weights vary) | Background removal | **to try** | |
| Real-ESRGAN | [xinntao/Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) | BSD-3 | Image/video upscaling | **to try** | |

## Publishing

| Tool | Link | Licence | What it does | Status | Notes |
|---|---|---|---|---|---|
| Pozy | [pozy.ai](https://pozy.ai/blog/claude-code-video-editing) | paid service (7-day trial) | Claude connector that posts videos to Instagram | **skip** | No public repo. |

## Design (beyond video)

| Tool | Link | Licence | What it does | Status | Notes |
|---|---|---|---|---|---|
| Hallmark | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | MIT | Makes agent-built web UI look less generic | **reference** | |
| unslop | [heydamir/unslop](https://github.com/heydamir/unslop) | CC BY 4.0 | Audits AI-looking UIs | **reference** | Only a "likely" match; other projects share the name. |
| Open Design | [nexu-io/open-design](https://github.com/nexu-io/open-design) | Apache-2.0 | Design workspace for motion, sites, slides | **reference** | |

## Reel log

| Date | Reel | Creator | Tools in it |
|---|---|---|---|
| 2026-12-04 | [Dft-pPdBRuY](https://www.instagram.com/reel/Dft-pPdBRuY/) | @heyypriyank | HyperFrames, Remotion, ShotCraft, Motion Maxxing, 3D Wiz, Earshot |
| 2026-12-04 | [DgfijSFB2-v](https://www.instagram.com/reel/DgfijSFB2-v/) | @ai_ankitarora | Lemo-Opuscar, PixelFX, Video ShotCraft |
| 2026-12-04 | [DgaZQZdqdvj](https://www.instagram.com/reel/DgaZQZdqdvj/) | @quantacortex | anidoodle, papercraft, mg-styles-15, Blender MCP, HyperFrames, rembg, Real-ESRGAN (+ Excalidraw, Lottie, Hallmark, ComfyUI, Remotion, unslop, Open Design, Three.js) |
| 2026-12-04 | [DgfPiFKTSet](https://www.instagram.com/reel/DgfPiFKTSet/) | @bruno.ai.made.easy | Earshot, sfxwright, Openverse API, Pozy |
| 2026-12-04 | [DgHcg1QRvpV](https://www.instagram.com/reel/DgHcg1QRvpV/) | @karandecodes.ai | VoiceStudio |
| 2026-12-04 | [DgdWZQpy2d6](https://www.instagram.com/reel/DgdWZQpy2d6/) | @itsruiz.jr | no tools: editing craft (tonal risers, attention cues, silence before reveals) |

Downloads, transcripts and frames for these reels: `reel-watch/2026-12-04/`.
