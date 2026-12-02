# memory.md: brand-concepts channel (name TBD)

Read this first when resuming work on this channel.

## What it is
A faceless, English, long-form YouTube channel. Each video explains one business or marketing
concept through a brand that Gen Z and chronically online people know (Shorts are cut from each
video). Narration in the owner's AI-cloned voice. Videos are built by Claude and Antigravity, not
edited by hand.

## Status (2026-11-29)
- Research done: `D:\cluade-animations\research\niche-report.html`
  (https://claude.ai/artifact/M5PuXmuo8sirw9YS2YVBbi).
- Pilot topic: **Alo Yoga**. Queue after it: rhode, Hermès Birkin, Erewhon, Glossier.
- Channel bible v0.1 drafted: `BIBLE.md`.
- Voice profile v0.1: `voice.md`. The yt-* skills should read this file, not
  `~/.claude/youtube/voice.md`.
- Visual directions page: `style/style-options.html`
  (https://claude.ai/artifact/G83LqxtDyBhn4GpCWgDPyr). **Decided:** A Shelf Talk is the base; C Feed
  for short online moments; B Moodboard for the aesthetic-comparison section. Rules are in
  BIBLE.md §11. The §11.2 unifying details (shared ink and orange, C's phone on A's grey wall,
  illustrated stand-ins in B) are confirmed for v1; the owner will adjust them after seeing the
  first video.
- yt-* skill pack (11 skills, MIT, Jake Schincariol) installed globally in `~/.claude/skills/`.

## Open decisions
Channel name; voice-clone tool (needs a commercial licence: Chatterbox MIT,
Qwen3-TTS Apache-2.0 or ElevenLabs paid; not XTTS-v2 or F5-TTS); music source; logo and banner.

## Agreed pipeline (per video)
1. Title + thumbnail ideas, viewer question and angle (`/yt-package`)
2. Competitor teardown
3. Research, study notes, fact-check log (`sources.md`)
4. Script + hook pass (`/yt-script`)
5. Style bible (once)
6. Storyboard: motion graphics vs animation vs B-roll, Shorts marked
7. Assets and B-roll, with a rights check
8. Animation build
9. Voice clone narration, with a pronunciation list
10. Sound: music, SFX, mix
11. Assembly, captions, QC
12. Final thumbnail, upload package (`/yt-seo`, `/yt-chapters`), Shorts (`/yt-shorts`)
13. Analytics at 48 h and 7 days (`/yt-retention`)

## Owner rules that apply here
- Discuss before changing files or memory.
- Narration must be rhythmic, with per-line speed and pauses.
- A new picture every 3-5 s.
- About 2 hours of the owner's time per video, including study.
- Not interested in consumer-trick topics.

## Video 01: Alo (in study)
- Study pack: `videos/01-alo/study/alo-study-pack.html`
  (https://claude.ai/artifact/S8jrT4TSF4DpP2vhtLsySk). The owner studies it (~2 h) before step 1.
- **Warning:** Martiboard posted "The Rise of the Alo Girl" on 2026-11-16 (249k views by 11-29).
  We need a sharper angle than "rise of the Alo girl". Candidates: the invite-only gym as a
  marketing machine; ~1% of sales but owns the conversation; leggings → luxury house.
- Revenue figures conflict (private company): never state revenue as fact.
- Competitor teardown: `videos/01-alo/study/competitor-teardown.html`
  (https://claude.ai/artifact/CPbXuWzNJ1Tatw1vZjzkmg). 8 videos analysed. Open angle: the
  side-by-side aesthetic comparison (why only Alo became the status symbol). Owner's thumbnail idea =
  Alo as the winner with rival brands around it; keep it honest (Alo wins on status, not sales).
  Drop the "What are you actually paying for?" line (Martiboard owns it).
- **Angle chosen (2026-11-29):** "Why only Alo became the status symbol". Hook = 1% vs 21% share
  paradox; gym = one mechanism (+ its own Short); luxury push = closing tension.
- Step 1 packaging draft: `videos/01-alo/01-packaging.md`. Lead pick: "Alo, Lululemon, Gymshark:
  Only One Became a Status Symbol" + shelf thumbnail "WHY HER?". **Locked by the owner 2026-11-29.**
- Steps 3-4 (2026-11-29): `videos/01-alo/sources.md` (fact log with IDs and tags; owner to-do:
  live prices) and `videos/01-alo/02-outline.md` (~12:30, hook → positioning card → Moodboard of
  4 brands → red sneakers / aspirational class → 3 engines → Moat Test → tension → use it → close;
  Shorts S1-S4). Next: owner reviews the outline, then the full script with /yt-script.
- Step 4 script v1 (2026-11-29): `videos/01-alo/03-script.md`. Hook H1 (73 STRONG): "Before you
  spend $128 on Alo leggings…". 1,551 spoken words, ~11-11.5 min with pauses. Waiting on the owner's
  review and the live prices in `{braces}` (Gymshark legging, top handbag).
- Step 6 storyboard v1 (2026-11-29): `videos/01-alo/04-storyboard.md`. 175 shots, ~11:42, avg 4.0 s,
  none over 5 s. Types: 74% motion graphics, 13% illustrated stand-ins, 10% figure animation, 3%
  transitions. No B-roll footage. 91 assets (43 reusable shelf-kit parts, 22 illustrations). Shorts
  S1-S4 marked; S4 retitled "…to a buy link". Next: choose the build engine and the illustration method.
- Tools: get transcripts and frames with yt-dlp (captions json3 + storyboard sprites). The owner
  wants vidIQ kept for research only.

## Log
- 2026-11-29: folder created; yt skills installed; BIBLE.md, voice.md and style options drafted and
  published.
- 2026-11-29: owner picked the visuals: Shelf base, Feed when it peaks, Moodboard for aesthetic
  comparisons. BIBLE §11 written; decision added to the style page (v2).
- 2026-11-29: Alo study pack researched and published; found the Martiboard overlap.
- 2026-11-29: study pack v2 adds section 07: competitors (Lululemon, Vuori, Set Active,
  Skims/NikeSKIMS, Beyond Yoga, Athleta, Gymshark, Outdoor Voices), a positioning map and
  6 aesthetic tribes (these feed the video's Moodboard section).
- 2026-11-29: teardown, angle, packaging locked, sources.md + outline, then script v1 written; storyboard v1 (175 shots) built.
