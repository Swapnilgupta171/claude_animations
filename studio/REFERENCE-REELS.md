# Reference reels: what holds attention (studied 2026-11-13)

Five viral animated psychology reels the owner sent. I studied them as 24 evenly spaced frames each, plus dense 0.4 s strips to see how things move. The sound was muted, so I could judge the pictures and on-screen text but not the voice or music.
Use this file for ideas about direction, not as a style to copy.

| # | Reel | Creator | Length | Likes |
|---|---|---|---|---|
| 1 | Psychology of People Who Stay Single | psykeeu | 40 s | 397K |
| 2 | The Child Who Was Always "The Strong One" | psykeeu | 58 s | n/a |
| 3 | People Who Feel Left Out in Every Friend Group ("floater friend") | psykeeu | 69 s | n/a |
| 4 | People Who Cut Everyone Off | psykeeu | 51 s | n/a |
| 5 | Why Smart People Wait Until the Last Minute ("incubation effect") | yamiuaeen | 48 s | n/a |

## What they all do

1. **One symbol per idea, and a new one every 2–2.5 s.** Reel 1 has about 20 distinct pictures in 40 s. Each sentence gets one literal metaphor: a calendar flipping months, a wrong-way box, doors labelled CHAOS / PEACE, a heart with a price tag, a SINGLE sign turning into AVOIDANCE, a glow for self-respect. The *picture* is what changes, not the camera.
2. **The picture builds while the word is spoken.** In reel 5 the dots in a head connect line by line, then an egg forms on "incubation". In reel 4 a ring draws itself around the person, then a battery fills one bar per word. Motion means "something is happening to the meaning", never decoration.
3. **The camera hardly moves.** A static wide frame, a hard cut on the sentence boundary, and a figure that always stands in the same place (lower centre). Because nothing else moves, the one thing that does is impossible to miss.
4. **An empty stage.** A plain black background, a ground line, one figure, and one or two props. Each frame reads in half a second, even as a thumbnail.
5. **Colour carries meaning.** Everything is white or grey except the meaning: red for pain (cracks, crossed-out hearts, "loud" vibration arcs) and yellow or gold for the good turn (glow, ring, star, flower). In reel 3 the colour-coded threads at the end show who chose you back.
6. **Two layers of text.** At the bottom, karaoke captions of about 3 words where the spoken keyword turns yellow and underlined. At the top, a small handwritten chapter tag that stays across several shots ("so they grew up believing…", "notice who…", "high social fluency"). The tag tells you where you are in the argument.
7. **Labels on people.** Paper tags pinned on the figure: COLD, DETACHED, "mature", "the easy one", a SINGLE sign. You don't need to see the face to know what the world calls them.
8. **List shots that build.** Reel 4 stacks three comic panels one under another (disappointment / connection / relationships). Reel 3 builds a checklist with icons: remembers without reminders, reaches out without being asked, holds space without needing a reason.
9. **A callback at the end.** Something from the start comes back changed. In reel 5 the clock from the start reappears inside the head. In reel 2 the child-self glows beside the adult. In reel 4 a ring and a full battery stand for protection, and a seed grows into a flower on "survival".
10. **Simple spatial metaphors for feelings.** A one-point-perspective corridor for "trailing behind" (reel 3). An island in water with signal bars (reel 4). A glass box over the person for detached (reel 4). Rain falling on one person (reel 2). A house outline that cracks and vibrates for the family (reel 2). A spotlight on one person for "nobody asked" (reel 2).

## Script shape (shared by all five)

- **Title formula:** "Psychology of People Who ___" or "Why ___". It names a behaviour the viewer recognises in themselves.
- **Hook:** "Ever notice how…" or "Every family has one." It's an observation, not a fact.
- **Turn:** "Not because X… but because Y." This reframe is the moment the viewer feels *seen*.
- **Middle:** the origin (childhood, exhaustion), then what it looks like now.
- **Close:** validation in three or four words: "it's self-respect.", "it's survival.", "they weren't born strong."
- **Comments are confessions:** "I usually dip out in November and pop up in January", "Actually no one wants me". This is the same "make people seen" goal we have.

## How our engine differs today

| | Reference reels | Our Soft Paper Cut kit 3 |
|---|---|---|
| What moves | the meaning (a symbol builds on the keyword) | the camera (push, pan, parallax), every shot |
| New picture | every 2–2.5 s | every 3–6 s (shot length) |
| Frame | empty stage, one figure, one prop | full scene templates (café, room, bench…) |
| Colour | neutral; colour only for meaning | the whole palette shifts cold → warm |
| Text | karaoke keyword + chapter tag at top | captions only |
| Ending | a callback symbol, transformed | warm palette and light |

Our richness (paper texture, depth, warmth) is a strength that they don't have. What we lack is **how often the meaning changes**: our shots are beautiful, but one picture holds for 4–6 s while the camera moves around it.

## Directions to try (in our style, not theirs)

1. **Symbol props that build on a keyword:** felt-paper metaphor cut-outs that assemble on a word. A battery filling, a ring stitched around her, a plug pulled out, a glass jar lowered over her, a thread snipped, a paper house cracking, a seed growing into a flower, an hourglass, a pin-network forming in a head, two doors.
2. **A "stage" scene:** one figure on a plain paper ground with lots of empty space, for fact and cost lines. Alternating it with the rich scenes gives rhythm, rich → bare → rich.
3. **Sub-beats inside a shot:** let one shot hold 2–3 symbol changes on keywords, so the picture changes every 2 s even when the shot is 5 s.
4. **Paper name tags** pinned on people (COLD, "too sensitive", "the strong one"), plus a beat that tears or flips a tag at the reframe.
5. **A chapter tag** at the top: a small handwritten note pinned to the frame that persists across shots ("so you learned…", "notice who…").
6. **Keyword highlight** in captions: the spoken keyword turns gold.
7. **Stacked panels and checklists** for list lines (3 felt cards dropping in one by one).
8. **A callback rule** in the plan: the core picture's symbol from the hook returns transformed in the warm shot.
9. **A calmer camera on symbol beats:** when a symbol builds, the director holds still, so movement is saved for the meaning.

## Built (2026-11-13, Opus)

- **1, 3, 4, 7, 9: symbols.** `engine/symbols.js` has 13 felt props that build on a word: battery, ring, jar, tag (and the big hanging sign), bubble, heart, flower, hourglass, clock, dots, spotlight, card (stacked lists with tick and cross) and thread (cut with scissors). They work in every scene and are drawn on the screen at a readable size. They follow the person, and the director keeps the camera calm while one builds.
- **2: the `stage` scene.** One person on a plain wall with lots of empty space, plus an optional second person and a faded crowd.
- **5: chapter notes.** `"chapter"` on a shot puts a pinned note at the top, which stays across shots that share it.
- **6: karaoke captions.** Words light up as they are spoken, and the key word's underline is cut in on its word.
- **8: the callback rule.** It is in MAKE-A-VIDEO step D2, and lint warns when the hook's symbol doesn't come back.
- The test reel is `projects/2026-11-13_social-hangover-v2` (same voice as v1).

## Set 2: spoken hook reels (studied 2026-11-14)

The owner sent three talking-head reels by one creator: a woman speaking straight to camera against a warm bokeh background, with small lowercase captions of 2–4 words sitting mid-frame. They had 43K–140K likes and run 37–54 s. Downloads and transcripts are in `studio/refs3/`.

| Reel | Opening line (paraphrased) | Our reel |
|---|---|---|
| DfUo6ZwBDsv | the quickest way to a miserable life: expect everyone to do what you'd do | `2026-11-14_heart-wrong-hands` |
| DeJ3powBXxv | proving how badly someone hurt you won't make them value you more | `2026-11-14_stop-explaining-the-hurt` |
| DcbIRighVYm | shaming you for reacting, after pushing you there, is manipulation | `2026-11-14_called-crazy-once` |

**What carries them is the script, not the picture:**
- **The whole claim is in the first sentence, spoken at 0.0 s.** No title card, no "today we'll talk about", no scenery. Each one is a verdict about something the viewer is doing right now.
- The claim names a habit and a cost in one breath ("expect … = miserable", "proving … won't make them value you").
- Middle: the inner voice ("part of you thinks, if they could just see…"), then "but the reality is…", then why.
- Close: one rule to keep ("let people be who they are", "self-respect stronger than the wish to be chosen", "clarity destroys it").

**For us:** keep our animation, but take the spoken verdict hook. Put `lead` at about 0.15, open on a person (not scenery), and land a beat or symbol inside 2–4 s. Our best performer so far (Self-Sabotaging Empath) was also adapted from a spoken reel and also opened on an identity claim.

## Set 3: same creator, two more (studied 2026-11-14 evening)

| Reel | Likes | Length | Hook | Our reel |
|---|---|---|---|---|
| DYw2QvTBMbb | 207K | 18 s | a single line: people give you what they have, not what you deserve | `2026-11-14_what-they-have` (the first `"format": "short"` reel, about 20 s) |
| Dbs0Sk2hhqN | 402K | 81 s | an authority quote: Carl Jung on the masculine man's feminine soul | `2026-11-14_soft-and-strong` (Jung's anima/animus, with a crying man as the opening image) |

**Lessons:**
- **Very short reels work when the line is a complete truth on its own.** 18 s means it loops, and the replays count as watch time.
- **A famous name in the first 3 words** ("Carl Jung famously said…") borrows authority and stops the scroll. Quote honestly: Jung's real idea is the anima/animus, and the exact quote is often misattributed.

**The new look (the owner asked for visuals that look and move differently):** `"look": "kinetic"` in scenes.json gives:
- **snap:** an extreme close-up of her eye that snaps back with an overshoot on the hook word
- **swing:** the angle tilts and travels across, as if the camera walks around her
- **whip:** a fast blurred slide between scenes, instead of the paper sheet

Compare the 3 s hold of kinetic reels with the calm ones before making it the default.

## Set 4: 12 mixed posts (studied 2026-11-20)

Full report: `refs4/REPORT.md` (downloads, transcripts and frame sheets in `refs4/`). Three groups: **content** for Felt Sense (Nate Gaffney's pattern and sarcastic empath, Saloni's "body relaxes only after everyone sleeps", Urwa Faria's 12 s blooming affirmation with 1.2M likes), **craft** (Kallaway's modern story arc: start at 70, spike within 10 s, re-hook every 20–30 s; Manuel's speaking rhythm; Damian's Edits "Versions", 5 hook variants as trial reels), and **tools** (5 Claude skills incl. the installed Instagram skill and skill-creator; 3 sound-effect tools for Claude). Fix: our pattern-empath sign-off is near-verbatim Nate's; write our own.
