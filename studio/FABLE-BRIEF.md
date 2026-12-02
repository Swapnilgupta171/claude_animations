# Brief for Fable: understand the studio, then plan the next version

This file gives you context: what this folder is, how it works today, and what the owner wants. **It isn't a plan.**
Thinking and planning are your job. Read this, look at whatever you need, then decide what should be done and how.

---

## 1. What the owner wants (their words, lightly cleaned up)

> "I'm noticing an issue in the studio engine, which I use to create Instagram reels. The pattern, the way the visuals
> move, has become stagnant. I want to make the whole engine robust."

They want you to think about four areas:

1. **New directions for the animation style.** The animation patterns and directions are becoming similar. They want new
   directions, so the style improves. This could come from how the layers are positioned and how continuous placing is
   done (how things sit in the frame and flow from one moment to the next).
2. **How the topics and subtopics fall under the page.** How the page's content is organised (series → topics →
   subtopics) and how that should shape what appears on screen.
3. **The design of the pipeline and workflow.** The process by which a script is transformed into visuals: the creative
   part and the direction.
4. **A thinking/logic process cheaper models can follow.** Less capable models such as **Gemini Flash** and **Sonnet**
   should be able to follow it and make a good video. *"Even if it takes more time to create, it works for me."*

**Budget:** the owner has limited Fable usage (about half their quota is left), so be efficient. Read what you need, not
everything. Leave a clear trail so cheaper models (Opus, Sonnet) can carry out or finish the work without you.

---

## 2. What this folder is

`D:\cluade-animations\studio\` is a video studio for **Felt Sense** (`@the_felt.sense_studio`), an Instagram Reels and
YouTube Shorts page for empaths, highly sensitive people and intuitive people. Each reel is 9:16 and 35–48 s long.
It's narrated by a warm voice and drawn in a **Soft Paper Cut** style: felt and cardstock sheets, soft shadows, no outlines,
no photos. The heroine, "Wren", has a small light in her chest. Every reel follows the same emotional arc:
hook → what it feels like → hidden cost → a psychology fact → what helps → a warm ending.

```
studio/
├─ README.md            folder map and who does what (read first, it's short)
├─ BRAND.md             brand rules: look, voice, the 5 series (§5), captions
├─ AGENTS.md            entry point for any model making a video
├─ followup.md          the last session's report: what was added in "kit 2", known issues
├─ UPLOAD-KIT.md        publishing notes (not relevant to you)
├─ skills/soft-papercut-engine/      ← THE ENGINE
│  ├─ MAKE-A-VIDEO.md   the guide cheap models follow today (the current "workflow")
│  ├─ catalog.json      generated menu of every scene, beat, camera, palette
│  ├─ engine/           browser canvas renderer (ES modules)
│  │  ├─ main.js        player: timeline, camera transform, transitions, QA hooks
│  │  ├─ spec.js        reads scenes.json → shots; camera presets; beat timing
│  │  ├─ scenes.js      19 scene templates (layouts and coordinates live here)
│  │  ├─ beats.js       beat effects (value changes pinned to spoken words)
│  │  └─ core/          paper.js (sheet drawing, palettes, depth z), people.js, kit.js,
│  │                    intuition.js (props, threads, clouds), captions.js, timing.js, lib.js
│  ├─ tools/            new.py, lint.py, make.py (voice → timing → render → publish),
│  │                    capture.mjs (frames, sheets, qa, video), mix.py, cover.py, catalog.mjs
│  └─ examples/         3 reference videos (script.json + scenes.json)
├─ research-skills/scrapling-agent-reach/topics.md   topic and fact bank (a junction)
├─ projects/<date>_<name>/   working folders
└─ videos/<date>_<name>/     8 finished videos, each with its script.json + scenes.json
```

**How a video is made today:** a model writes `script.json` (the lines) and `scenes.json` (for each group of lines: a
scene template, the cast, beats pinned to spoken words, a camera preset, an optional transition). Lint and QA check both
files, and `make.py` handles voice, timing, render and publish. Cheap models never touch `engine/` or `tools/`. Missing
features go into a project's `WISHLIST.md` for a stronger model. All details are in `MAKE-A-VIDEO.md`.

**History:**
- **Kit 1 (2026-11-11):** the template + linter + QA design, so cheap models stop hand-writing coordinates.
- **Kit 2 (2026-11-12):** after the first complaint about repetition, a stronger model added palettes, 6 camera presets,
  9 scenes and 27 beats.

The owner now says the motion **still** feels stagnant. More menu items alone didn't fix it.

---

## 3. Observations you may find useful

This is raw data from the 8 finished `videos/*/scenes.json` files (78 shots). It isn't a diagnosis; draw your own conclusions.

- **Cameras:** `push_in` 27, `pull_out` 18, `hold` 16, `settle` 8. All 9 other presets together: 10.
- **Transitions:** 62 shots used the default; there were 10 `iris`, 4 `leaves` and 2 `soft`.
- **Scenes:** `portrait` 20, `cafe` 9, `room` 7. The kit-2 scenes appear 1–4 times each.
- **Most-used beats:** `light_on` 16, `light_bright` 12, `sad` 10, `smile` 10, `tear` 7.
- **Shot length:** 37 shots are 1 line long, 35 are 2 lines and 6 are 3 lines.

Code facts worth knowing before you plan:
- The camera is one transform over the whole frame (`main.js renderShot`, presets in `spec.js CAMERAS`).
- Every `sheet()` carries a depth value `z` from 0 to 1, currently used for shadows (`core/paper.js` ~line 198).
- Positions are hard-coded inside each template in `scenes.js`.
- QA already measures per-shot motion (`OP.motion` in `main.js`, the "barely moves" check in `capture.mjs`).

---

## 4. Ground rules

- **Keep the identity:** Soft Paper Cut, Wren, the warm arc, and the brand rules in `BRAND.md` §3–4.
  Anything else, including how the engine and workflow are structured, is open for you to rethink.
- **The 8 existing videos should still render,** or say clearly why breaking that is worth it.
- **Whatever cheap models touch must stay usable by a weak model:** clear names, clear lint errors, no raw numbers they
  have to invent.
- **Windows machine; Python and Node.** Do test renders in a scratch folder, not in `projects/`.

---

## 5. How to work (because the budget is limited)

1. **Understand, then plan.** Write your own plan to **`studio/FABLE-NOTES.md`**:
   - what you think the real problems are
   - what you propose for each of the four areas in §1
   - what you'll build yourself versus hand to a cheaper model, and in what order

   If the work won't fit in one session, split it into sessions in that file.
2. **Build the parts that need your level of thinking.** Leave the routine parts (porting the remaining scenes,
   regenerating the catalog, rewriting doc tables, re-rendering examples, test videos) as clear, numbered tasks in
   `FABLE-NOTES.md` for Opus or Sonnet.
3. **Keep `FABLE-NOTES.md` current as you go:** decisions, file and function names, how to test, and what's left. A later
   session, or a cheaper model, should be able to continue from that file alone without re-reading the codebase.
4. **When you finish,** tell the owner in plain words what changed, what's left, and which model should do it next.
