# Reference set 4: 12 posts, what each is good for (studied 2026-11-20)

The owner sent 12 Instagram links (10 reels, 2 carousels). For each reel I downloaded the video, transcribed the audio (faster-whisper) and watched frame sheets: the first 3 s at 4 frames a second, plus 20 frames across the whole reel. Everything is in this folder: `<id>.mp4`, `<id>.txt` (transcript), `<id>_hook.jpg`, `<id>_sheet.jpg`, `<id>.info.json`.

**Not fully seen:** the two carousels. Instagram only shows their slides to a signed-in browser. I saw the cover of `peter.visuals` (`DfFVaAvj9DA_slide1.jpg`) and the caption and stats of `okaashish`, but not slides 2–6 of either.

Likes are a rough signal, not the whole story. The "comment X and I'll send you the link" posts have huge comment counts *because* of that ask, not because they spread further.

---

## The 3 groups at a glance

| Group | Posts | What it gives us | Where it goes |
|---|---|---|---|
| **A. Content for Felt Sense** (topics, hooks, formats from our niche) | Nate Gaffney ×2, Saloni Durgapal, Urwa Faria | reel ideas, hook lines, a new 12 s micro format | `topics.md`, `script.json`, the engine's `short` format |
| **B. Craft: hooks, retention, distribution** | Kallaway, Manuel, Damian Appice, Ronan Bell, Peter (carousel) | rules for the first 5 s, re-hooks, voice rhythm, trial reels with the Edits app | `MAKE-A-VIDEO.md`, lint, the hook audit, upload routine, Content OS |
| **C. Tools for the studio / Claude Code** | letsbuilditclaude (5 skills), Jay (3 sound tools), okaashish (sound carousel) | skills to install or test, a sound-effects upgrade | `studio/skills`, `tools/mix.py`, pipeline Component 4 (sound) |

---

## A. Content for Felt Sense

### A1. Nate Gaffney: "Empath & pattern recognition" (`DccOgRZBmhB`, 457K likes, 18.8K comments, 64 s)
- **What it is:** talking head, one word of caption at a time in the middle, a fixed title tag at the top. Series name "Interesting People for Curious Humans".
- **Script shape:** "There's a rare breed of person who is both X and Y" → series intro (7–14 s) → what they notice → why it's rare → "send this to someone like this" → "if this is you, welcome, you found your people".
- **Why it works:** names an identity the viewer wants to have. The caption "Send this to someone with both incredible abilities" is a **share prompt**, and shares are the strongest signal there is.
- **Already used:** this is the source of our `2026-11-16_pattern-empath`.
- ⚠️ **Fix:** our pattern-empath ends on *"If this is you, welcome. You just found your people."* That's almost word for word Nate's signature sign-off. Write our own Felt Sense sign-off and use it everywhere (for example, one that brings back Wren's star of light).

### A2. Nate Gaffney: "The sarcastic empath" (`Dep3PLVBvoH`, 165K likes, 6K comments, 101 s)
- Same format and arc. The new idea is a **funny shadow type**: "the emotional intelligence of a therapist with the mouth of a sailor".
- **Use:** a new reel in **You Just Know** or **Gentle Boundaries**. It fits the owner's "light and shadow" rule (BRAND.md §4). A humorous empath type is a tone we haven't tried, and the arc ends warm: "compassion doesn't always arrive in a soft voice".
- **Topic list:** add an "empath types" run: the sarcastic empath, the pattern empath (done), the cold empath (done), plus new ones like the funny empath or the empath who goes quiet.

### A3. Saloni Durgapal: "If your body relaxes only after everyone has gone to sleep…" (`DcgW5ZGz6l9`, 42K likes, 108 s, Hinglish)
- **Hook (0–5 s):** *"If your body relaxes only after everybody in the house has gone to sleep, let's talk about your childhood."* A very specific body moment that people recognise at once, plus a promise of why.
- **Arc:** the night feeling → childhood (an unpredictable home, watching moods) → "your body learned: I can relax only when everyone is calm" → the hidden cost (living emotionally alone) → healing line → a last line that echoes the hook.
- **Why it matters for us:** this is exactly our arc and our audience (empaths watching the room). It also shows **Hinglish lines landing with an Indian audience** (we post on IST times).
- **Use:** a **Body Knows** reel: night is the only time you feel safe. Felt scene: the house lights going off one by one, then Wren breathing out. Hook audit bar: the viewer is named in the first 3 s.
- **Test idea:** one reel with a single Hinglish line, to see if Indian viewers respond. Owner's call: it changes the brand voice.

### A4. Urwa Faria Art: "Always talk good about yourself" (`DcWyFnttSXq`, **1.2M likes**, 12 s)
- **What it is:** one affirmation in 4 short lines over an illustrated flower that **keeps blooming the whole time**. The background colour shifts per line. Caption: "Note it down ✨🌸" (a save prompt).
- **Why it works:** 12 s loops, so replays count. Something is always moving (the bloom). The message is a complete truth on its own, and people save it to reread.
- **Use, which fits our engine directly:** a **"micro" format**: 10–15 s, one line, one felt symbol growing from frame 0 to the end. The engine already has the `flower` symbol and `"format": "short"`, but short is 15–25 s with 4–6 shots. A one-shot, single-symbol version is new. **Wishlist item** for an Opus engine pass: `"format": "micro"`, one shot, a symbol that builds across the whole reel, a loop-friendly last frame.
- These are cheap to make. Two a week as "save" content between the full reels.

---

## B. Craft: hooks, retention, distribution

### B1. Kallaway: "the modern story arc" (`Dewd5EDO-16`, 6K likes, 78 s)
- **The rule:** don't start at zero. Start at **70/100**: the first 5 s set up context fast. **Spike to 90 within 5–10 s** with a contrast, a contrarian line or a shocking fact. Then **peak, release, peak** again every 20–30 s ("re-hooking"), with no single climax in the middle.
- **His visuals:** a graph that draws itself on the keyword, with keyword captions. Same idea as our symbols.
- **Use in the studio:**
  - `MAKE-A-VIDEO.md`: move our "not X, it's Y" reframe (the "seen" moment) **earlier**, inside 10 s. In most of our reels it lands around 20–30 s. Then plan a second peak (a fact or a turn) around 25–30 s.
  - **Lint idea:** warn when the first contrast line is after line 3, or when there's no second peak in a reel over 35 s.
  - Applies to **Next Word** long videos too: plan a re-hook every 20–30 s.

### B2. Manuel: "learn how to speak" (`DdFdFiavMJ0`, 83K likes, 13 s)
- The same sentence said 4 times: ❌ rushing → ⚠️ dragging → ✅ rhythmic → ⭐ tone & rhythm, with a progress bar at the top showing the rhythm.
- **Use for our voice:** our narrator (af_heart) runs at one steady speed, which is the "dragging/flat" version. We already have `speed` and `gap` in `script.json`. Use them per line: short pauses before the key word, faster on lists, slower on the warm close. Check with `beats.py` (the Instagram skill) that no line runs past about 4 s.
- **Format idea:** "say it 4 ways" is a 12 s loop format that could work for a Felt Sense "how an empath hears 'I'm fine'" reel.

### B3. Damian Appice: trial reels + Edits "Versions" (`Dco8DB2oRRt`, 32K likes, 6.2K comments, 103 s). **This answers "can it use the Edits app?"**
- **What he shows:** in Instagram's **Edits** app, open a draft → top-left menu → **Manage versions**. One draft can hold **up to 5 versions**, with different on-screen hooks and different music. They count as original content and can go out as **trial reels** (shown to non-followers first).
- **His routine:** take a video that already did well, make 5 versions, schedule them **a week apart**. Bonus: link the new trial reel to your most viral reels.
- **Use, a big one for us:**
  - **Studio:** our engine can make variants cheaply. Re-render a finished reel with a different first line, opening shot or cover text. Best candidates: the hook-audit PASS reels, especially Self-Sabotaging Empath (11.1K views). That's 3–5 hook variants per proven reel.
  - **Content OS:** track the variants, for example "Version B of self-sabotaging-empath, trial reel, posted 27 Nov". Then record which version won (views, % still watching at 3 s). That turns hook guessing into real data. A small addition: a `variant_of` field and a "trial" flag on Instagram posts.
  - Uploading stays manual (Instagram has no upload API for this). Edits is where the versions get made and scheduled.

### B4. Ronan Bell: "10 ways to hack the trial reels duplicate detector" (`DdKMB-ws3FN`, 4.7K likes, 11 s)
- The list: mirror, 1.1× speed, change song/font, add B-roll, cut the start, overlay, re-export, sticker, brightness.
- ⚠️ **Don't use this as a strategy.** It's about tricking Instagram's duplicate check. That's risky for the account, and pointless for us since we make original reels. Damian's **Versions** feature (B3) is the official way to do the same thing.
- **What's useful:** the *format*. 11 s, a fixed title at the top, one numbered text card per beat, very fast. A "10 signs you're an empath" in 12 s with felt number cards would loop well.

### B5. Peter (peter.visuals) carousel: "I've studied thousands of viral videos, they all use this hidden trick" (`DfFVaAvj9DA`, 530 likes, 711 comments). **Partly seen.**
- Cover only: a dark brown background, a big serif headline, **one italic word highlighted in gold**, and a fan of viral reels with view counts (9.3M, 17.4M, 23.9M…). Comments are mostly "Gift" (a comment-for-a-freebie carousel).
- You sent it with `img_index=4`, so slide 4 is probably what you wanted me to see. I couldn't load it. Open it once in the browser pane while signed in, or send a screenshot, and I'll add it.
- **Use:** a **carousel style reference** for Felt Sense. Its look (warm dark brown, serif, one highlighted word) is very close to our cover rule ("one underlined key word") and our wine/cream palette. Use it with the `ig-carousel` skill to turn a finished reel into a 6–8 slide carousel.

---

## C. Tools for the studio / Claude Code

### C1. letsbuilditclaude: "Don't post another reel until you install these 5 free Claude skills" (`Dfx510Dz8qS`, 1.5K likes, 1.3K comments, 57 s)
The 5, with what each means for us:

| # | Skill | Status / use for us |
|---|---|---|
| 1 | **instagram-agent-skill** (Jakeschincariol) | ✅ installed today. Hook score, beat timing, caption check. |
| 2 | **marketingskills** (coreyhaines31, 53 skills, "bans AI tells like *it's not X, it's Y*") | Worth a look. ⚠️ Note: *"not X, it's Y"* is **our deliberate reframe beat** (the moment the viewer feels seen). Don't let a skill strip it from scripts. Fine for captions. |
| 3 | **Remotion official skills** (React video) | Not needed. Our engine is our own canvas code, and switching would throw away Soft Paper Cut. Free only for teams of up to 3. |
| 4 | **remocn** (932 ready-made Remotion pieces) | Not needed, same reason. |
| 5 | **skill-creator** (Anthropic): "give it your 3 best posts, ask for a skill in your voice" | ✅ Already available here. Use it to make a **Felt Sense voice skill** from BRAND.md and the 3 best captions, so any model (Sonnet, Gemini) writes in the brand voice. This overlaps with filling `~/.claude/instagram/voice.md`. |

- **The format is also a lesson:** a low-poly 3D character plus a **"0/5 installed" counter** at the top that fills as the reel goes. That counter is an open loop that keeps people watching to 5/5. **Use:** a felt counter or progress row for our list reels ("3 signs…", 1/3 → 3/3). A small engine addition (wishlist).

### C2. Jay: "Claude can't hear, 3 free tools for sound effects" (`DfzwscexBOa`, 1K likes, 961 comments, 38 s)
- **The 3:**
  1. **Real Sound Effects:** finds moments in an edit that need a sound and places one on the exact frame.
  2. **Openverse:** a free search for openly licensed sounds. It records the licence for each one.
  3. **Earshot:** lets Claude "listen" to a chosen sound and reject ones that sound fake or don't fit.
- **Use:** our sound (pipeline Component 4, `tools/mix.py`) is voice + felt piano + some effects. Adding small sounds on beats (paper rustle as a symbol builds, a soft chime on the warm turn, a thread snip) would make the "something is happening" moments stronger. Openverse is a real, well-known library. I haven't checked the other two, so **find and read their repos before installing anything**, and check the licence on every sound.
- **Next Word** would gain even more: horror lives on sound design.

### C3. okaashish carousel: "Comment 'sound' if you want all the links" (`Df2W4VkI1vI`, 211 likes, 176 comments). **Slides not seen.**
- Same topic as C2 (Claude + sound effects). The hashtags say Claude video editing. Probably a list of the same kind of tools. Low priority, unless the slides name a tool C2 doesn't.

---

## Patterns across all 12

1. **"Comment WORD and I'll send you the link" drives comments.** Damian 6.2K, letsbuilditclaude 1.3K comments on 1.5K likes, Jay 961 on 1K, Peter 711 on 530. **For Felt Sense:** a keyword like `LIGHT` that sends a free card, wallpaper or short guide. It needs Instagram's own auto-reply or an approved tool. The `ig-dm` skill covers the wording.
2. **Share prompts beat follow prompts.** Nate's "send this to someone who…" (in the caption and spoken at the end) sits on the two biggest reels in the set.
3. **Short, loopable reels are winning big.** Urwa 12 s (1.2M), Manuel 13 s (83K), Ronan 11 s. Our longer reels are 45–50 s.
4. **The first sentence names the viewer or a moment she lives** (Nate, Saloni). This is the same lesson as our hook audit, now confirmed by more data.
5. **Something builds on the keyword** (Kallaway's graph, Urwa's bloom, the 0/5 counter). Our symbols engine already does this, so use it more and earlier.

---

## What to do, by place

**Studio (`studio/`)**
1. New topics in `research-skills/scrapling-agent-reach/topics.md`: the sarcastic empath (A2), night is the only time you feel safe (A3), an "empath types" run.
2. Write our own sign-off line and use it instead of the Nate-style "you found your people" (A1).
3. `MAKE-A-VIDEO.md`: reframe within 10 s, a second peak at 25–30 s (B1); per-line `speed`/`gap` for rhythm (B2).
4. Engine wishlist (Opus): a `micro` format with a symbol building over one shot (A4), a progress counter for list reels (C1), sound effects on beats (C2).
5. Hook variants: re-render the PASS reels with 3–5 different openings for trial reels (B3).
6. Carousels: turn finished reels into carousels with `ig-carousel`, using Peter's look as reference (B5).

**Content OS (`content-os/`)**
1. Trial reel variants: link a variant to its parent reel, flag it as a trial, record which version won (B3). A small job for a coding agent.
2. A keyword field per post (which comment keyword, what it sends) so DM follow-ups can be tracked (pattern 1).
3. Later: hook score and caption check as warnings on the upload card (from the Instagram skill).

**Pipeline (`pipeline.md`, 7 components)**
- Component 1 (script): Kallaway's arc, Saloni/Nate hook shapes.
- Component 3 (motion): continuous symbol growth, progress counters.
- Component 4 (sound): Openverse plus a listen-and-reject check, rhythm from `gap`/`speed`.
- Last step (publishing): Edits Versions → trial reels, comment keywords, share prompts.

**Don't use:** duplicate-detector tricks (B4), Remotion or remocn (C1 #3–4).
