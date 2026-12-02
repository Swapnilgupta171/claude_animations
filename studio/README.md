# Studio

Everything for making Soft Paper Cut shorts in one place. Any agent (Claude Opus/Sonnet, Gemini, Codex) can make a video here by following one guide.

```
studio/
├─ README.md                    this map
├─ BRAND.md                     brand kit for the page (Felt Sense): look, voice, series, captions
├─ REFERENCE-REELS.md           what 5 viral animated reels do to hold attention, ideas for us
├─ SCRIPT-PLAYBOOK.md           hooks + tension format for our genre (proposal, 2026-11-20), sound and repetition plans
├─ UPLOAD-KIT.md                trending audio + which file to upload, per reel
├─ followup.md                  open questions for the user
├─ FABLE-BRIEF.md / FABLE-NOTES.md   the kit-3 brief and the hand-over notes (design, code map, what is done / left)
├─ brand/                       profile picture and other brand assets
├─ AGENTS.md / CLAUDE.md / GEMINI.md   agent entry points (all say: read MAKE-A-VIDEO.md)
├─ skills/
│  ├─ soft-papercut-engine/     THE ENGINE (frozen; models don't edit it)
│  │  ├─ MAKE-A-VIDEO.md        the only guide a video-making model needs
│  │  ├─ catalog.json           every scene, beat, camera, preset (generated: node tools/catalog.mjs)
│  │  ├─ engine/                drawing code: core/ (paper, kit, people, intuition, captions) + scenes, beats, spec
│  │  │                         + direct.js (kit 3 director: framing, moves, transitions) + series.js (the 5 series)
│  │  ├─ tools/                 new.py · lint.py · make.py · capture.mjs (check/qa/sheet/video) · mix.py · catalog.mjs
│  │  └─ examples/              3 finished videos as script.json + scenes.json (copy and adapt)
│  ├─ faceless-shorts/          (link) the original skill: voice.py, words.py, other styles
│  └─ lemo-opuscar/             (link) the film-style library
├─ research-skills/
│  └─ scrapling-agent-reach/    (link) Scrapling + Agent-Reach venv, skills, topics.md (topic and fact bank)
├─ projects/<YYYY-MM-DD>_<name>/   working folders: script.json, scenes.json, data/, review/, renders/
└─ videos/new/<YYYY-MM-DD>_<name>/ finished (videos/old/ = failed the hook audit or superseded; see videos/HOOK-AUDIT.md): <name>.mp4 (share copy), cover.jpg, caption.txt, script.json, scenes.json
```

**Make a video:** read `skills/soft-papercut-engine/MAKE-A-VIDEO.md`.

**Who does what:**
- **Sonnet / Gemini Flash:** write `script.json` and `scenes.json`, run the tools, fix what lint and QA report.
- **Opus:** new scenes, beats or characters in `engine/`. Then regenerate `catalog.json`, update `MAKE-A-VIDEO.md`, and re-render one example to check nothing broke.

**Links:** the `skills/faceless-shorts`, `skills/lemo-opuscar` and `research-skills/scrapling-agent-reach` folders are Windows junctions to `D:\cluade-animations\animation_skills\…` and `D:\cluade-animations\research`. Deleting a junction does not delete its target, but deleting files *inside* one does.
