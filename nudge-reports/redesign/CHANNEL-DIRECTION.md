# Channel direction and designs (redesign, 2026-12-22)

**This is the permanent direction for the brand channel** (owner, 2026-12-22). The older rulebook and looks are retired and sit in `../discarded/`; don't build from them.
Paths below are inside `nudge-reports/redesign/`. The owner's own words are in `CONVERSATION.md`.

## Where we stopped (start here next session)

The full long video is built as a preview and the owner says **"video is good"**. Nothing is rendered.

1. **Changes.** The owner gives them. Check `newcut/full/review/notes/notes-full.json` first.
2. **Voice.** Replace the local voice with ElevenLabs. The owner will create an API key; it goes in `D:\cluade-animations\research\.env` (never pasted in chat, never printed). Ask for the variable name, the voice (the Shorts used "mascot1") and the plan.
3. **Rebuild.** New voice files need the same shape as `newcut/full/voice/voice.json` (word times and mouth shapes). Then run `timing.py`, `build.py`, `capture.py`, `mix.py` in `newcut/full/src/` (see `newcut/full/PROGRESS.md`).
4. **Preview again.** Render only after the owner confirms.
5. **Name in the script.** Proposed: line 14 "I'm your hunch" becomes "I'm Nudge". Not changed yet.

Also due: Shorts 1 and 2 on Wed 23 Dec, 3 and 4 on Thu 24, 5 on Fri 25 (the owner posts; text in `shorts/POSTS.md`). Recheck the Polymarket case before Short 5 and before the long video goes out.

## The channel

- **Name:** Nudge Reports. **Handle:** `nudge.reports` on YouTube and Instagram (owner, 2026-12-22). Shorts go to both. Profile text, picture and Instagram captions: `profile/`.
- **What it is:** a faceless explainer that feels like a conversation. It answers a question the viewer already has about their own feed. Not another business case-study channel.
- **Theme, in the owner's words:** marketing is "magical"; it "shows how easily humans can be influenced, how huge narratives are set in society".
- **Audience:** US and Canadian Gen Z.
- **Thesis:** marketing moved from the obvious ad to the one you can't notice, so you can't tell entertainment from promotion.
- **Stance:** clippers are paid distributors, not villains. The unease comes from the system.
- **Tone:** "funfull yet serious". Take a position, give examples and numbers. No "this happens" shrug, no moral, no takeaway list.
- **Feeling at the end:** learned something, a little paranoid, amused. "Am I watching it, or is the algorithm making me?"

## The mascot

A hooded cream ghost named **Nudge**: the viewer's own hunch, narrating with attitude, like an investigator.

- A presenter with cutaways: usually small at the bottom, sometimes gone, sometimes playing with the scene, sometimes full size.
- Dresses for the scene (detective hat, top hat, bow tie). Drop anything that doesn't fit properly (headphones and a tie were removed).
- Colours: option A. Red `#e8382e` and yellow `#ffd43b` on cream `#f2eadb` and near-black `#0f0f11`; blue `#3d7bff` as a second colour.
- Type: Archivo, condensed uppercase for big words; monospace for source tags.
- Designs: `mascot/reference-sheet.png`, `mascot/palette-reference.png`, `mascot/rig/` (layered rig), `mascot/gen/` (source art; who made the original sheet is still an open question).

## Long videos (8 to 10 minutes, 16:9)

**Approved look:** `newcut/long/preview-2min-v3.html`, carried into `newcut/full/preview-full.html` (storyboard: `newcut/full/storyboard-full.jpg`).

- Real clips, photos and real article pages carry the facts, with a source tag on screen. Our own drawings are labelled as ours.
- Free hand on direction. **Don't animate everything every second**, and don't let it sit: the owner called a calmer cut "kinda static" and asked for "more exciting".
- The clips' own sound goes off once narration starts. No bare black backgrounds. One clear animated screen beats several slides for a single argument.

**Script pattern, "the Hunch Chain"** (`script/SCRIPT-PATTERN.md`, evidence in `script/RETENTION-STUDY.md`): cold open, confirm the title by about 0:45, how it got to you, why it keeps landing, the turn, the three-round test ("Organic, or marketing?", 3-second timer), back to your feed, the ending question. Each segment has its own hook and goal and hands off to the next. **No next-video tease** in this video (owner's instruction).

**First video:** "Why the Algorithm Keeps Showing You IShowSpeed and GTA 6" (`script/SCRIPT-v2.md`). Title is the working pick; the thumbnail is not made or confirmed yet.

## Shorts (9:16)

**Default look for new Shorts since 2026-12-26 (owner): Archive Wall with Nudge**, real archive photos on an evidence wall with Nudge narrating on screen. See `pipeline/STYLES.md`. **Alternative: Comic Collage**, our cartoon as torn-paper cut-outs (`shorts/collage/README.md`). The look described below is the drawing base of Comic Collage.

- Two a day. Approved look: flat cartoon, thick outlines, comic dots, red/yellow/blue/cream, small ghost bottom left, two or three word captions with a yellow key word. Keep the big-detective ending.
- Real photos of the people named, freely licensed and credited.
- Shape and examples: `shorts/STYLE-GUIDE.md`, `shorts/TOPICS.md`. Current status of every video: `pipeline/VIDEOS.md`.

## Voice and sound

- **Voice:** young American adult, light rasp, close to the mic, dry and amused, like a friend letting you in on something. ElevenLabs; the local Kokoro voice is only a stand-in.
- ElevenLabs' free plan is for non-commercial use. Move to a paid plan before monetising; upgrading later isn't stated to cover audio already made.
- **Music:** not chosen. The previews use a simple bed made in code.
- **SFX:** the CC0 Wyzowl kit.

## How we work

- **Preview first. Render only after the owner watches and confirms** (long videos and Shorts).
- The owner reviews in the browser page with timed notes and frame marks.
- Opus for visual direction and animation, Sonnet for the rest. (On 2026-12-22 the "opus" helper setting ran Opus 5.5, not 5.6.)
- vidIQ: once data is taken, don't use it again until the owner says so.
- Downloads need the owner's OK. The blanket OK of 2026-12-22 covered footage for the first long video only.
- Facts need sources; allegations are called allegations; no invented numbers or quotes; no price or cost breakdowns.
- Everything on D:. Never delete or overwrite the owner's files. The owner posts; agents don't publish.

## Open decisions

Music; thumbnail; keep "Maybe us" (line 104); swap any risky clips (the ABC7 Stanley report first); what the second long video is.
