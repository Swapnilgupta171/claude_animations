# Felt Sense script rules: the verdict-flip method (since 19 Dec 2026)

**In use from:** every script written on or after **2026-12-19**. Mark it in script.json as `"script_method": "flip"`.
Content OS groups results by `script_method`, so "flip" reels can be compared with "open_loop" and "classic" reels. See *Progress check* at the end.

**Where it comes from:**
- A study of 531 reels from 5 creators in our space: `competitor-intel/`, the workbook `sheets/creator-funnels.xlsx` and the notes `notes/patterns_*.md`.
- Our own best reel, *The Self-Sabotaging Empath* (13 Nov, 225K views, 34 % skip), which already used this shape.

**Checker:** `engine-lab/tools/lint.py --script` checks these rules when `"script_method": "flip"` (`lint_flip`). `tools/new.py` now starts every script as flip. Older scripts with no key are still checked by the open-loop rules, so the PK batch isn't disturbed. Our 225K script passes the flip checks with no warnings.

**Why we changed:** the method before this one (open-loop, 29 Nov to 18 Dec) made our numbers worse, not better. See *History*.

---

## The core idea: overturn the verdict

Take something people criticise her for, say it plainly, then show it is a strength or a wound.

| What the world says | What the reel says |
|---|---|
| "too understanding" | "empathy was never the problem" |
| "she stopped caring" | "she was the one who cared the longest" |
| "staying single = can't find anyone" | "not willing to settle; it's self-respect" |

**Flatter the viewer. Never accuse her.**

Proof: @psykeeu made the same topic twice.
- **79x their median:** "The friend who cuts you off is rarely the one who stopped caring." The viewer is the hero.
- **0.26x:** "If someone muted your story… you only called when you needed something." The viewer is to blame.

---

## The rules

0. **Start from the viewer's state, not the topic.** This is kept from the open-loop rules. Before writing, name who is watching and what they feel right now.

1. **Line 0 describes a person, in the third person.** Use a label or "people who…", plus the thing she gets judged for.
   - Openers that win:
     - **Label + odd fact:** "There's a rare kind of person: the self-sabotaging empath." / "Some people stay single for a long time, and it isn't an accident."
     - **"The ___ who … is rarely …":** "The friend who stops texting first is rarely the one who stopped caring."
     - **Bold distinction:** "If someone loves you, their biggest fear is hurting you. If they love how you make them feel, it's losing you."
     - **Numbered list:** "An empath with these three habits is rarer than you think."
     - **Imagined frame:** "If an empath could say one thing to the people who drained her…"
     - **A question she answers privately:** "Who would you call if you couldn't explain anything?" This is the only opener that may start with "you".
   - Data: across the 531 reels, 34 % of openings about another person beat 3x the creator's median. Only 20 % of openings that start on "you" did, and 16 % of openings that start on "I".

2. **Turn the verdict early, in the first ~40 % of the lines** (by about line 5; sooner is better). Use "It's not because X. It's because Y." / "And they're usually right, which is what makes it dangerous." / "Psychology says most people get this wrong."
   - The viewer stays for the *reasons*, not to find out the answer.
   - PsyKee's 198x reel flips in its second sentence.

3. **The middle gives proof: specific, not abstract.**
   - **Three short parallel lines:** "He won't send five texts. He won't keep checking. He won't fight for a place in your day."
   - **Tiny physical moments and real quotes:** "Your good news got a 'nice'." / "He's just avoidant. She's overwhelmed."
   - **Then the hidden why:** the wound or history behind it. "Most people like this have begged before." "Because the understanding never becomes a boundary."
   - You may name and explain the pattern: "psychologists call this…", a named concept. See rule 7 for how to word claims.

4. **Switch to "you" in the second half.** Stay with "they/she/people" until about the middle, then let it land on her: "So you reason your way into staying…"
   - Mark the line where the deeper why lands (usually "Here's the surprising part…" or the "Because…" line) with `"reveal": <line index>`. It should sit at **40–75 %** of the lines.
   - The mixer still puts the music lift, the 0.8 s silence and the soft riser there (*Retention editing* below).

5. **End on a line people can quote, then the calm "seen" line.**
   - The quotable line has two mirrored halves and about 12 words or fewer:
     - "They'd rather be alone than feel alone with someone."
     - "You can understand someone completely, and still decide they don't get access to your life."
   - Then the slow, calm last line that makes her feel seen (the ending rules still apply): "If this is you, welcome. You just found your people."

6. **Never:**
   - **Orders:** "Stop shrinking yourself." Drew and Rochelle's "Stop…" reels sat at 0.2–0.5x.
   - **Lectures:** "Here's the harsh reality… number one…" (0.15x).
   - **Trivia or habit topics:** browser tabs, night owls (0.2–0.3x).
   - **Accusing the viewer**, as in the proof above.
   - **Series labels** ("Part 2", "Episode") or introducing the page. Rochelle's episode reels sat at 0.2–0.9x.
   - **Vague half-sentences** that need context. This is kept from the 11 Dec hook rules.

7. **Word claims as "psychologists think…", "research suggests…" or "often…".**
   - "Psychology says most people get this wrong" is fine, because it is about how people judge, not a lab fact.
   - Never "proven"; lint blocks it.
   - Every fact still needs a source in `"sources"`.

8. **The hook card names the person and the verdict**, e.g. "THE *SELF-SABOTAGING | EMPATH". It may hint at the flip. It must not give away the closing line.

## Shape of a 40–55 s reel (95–135 words, 10–15 lines)

| Part | Lines | Job | Example (our 225K reel) |
|---|---|---|---|
| Person | 0 | label + judged behaviour, third person | "There's a rare kind of person: the self-sabotaging empath." |
| Behaviour | 1–2 | what she does, specifically | "They defend someone else's bad behavior, faster than they defend their own feelings." |
| Proof | 3–4 | three short lines or real quotes | "He's just avoidant. She's overwhelmed. They had a hard childhood." |
| Twist | ~5 | "which is what makes it dangerous" / "here's the surprising part" | "And they're usually right, which is what makes it dangerous." |
| Hidden why (`reveal`) | ~6–7 | the wound or the mechanism | "Because the understanding never becomes a boundary." |
| Turn to you | ~8–9 | now it's about her | "So you reason your way into staying…" |
| Flip | ~10 | "X was never the problem" | "Your empathy was never the problem." |
| Quotable line | ~11–12 | two mirrored halves | "You can understand someone completely, and still decide they don't get access to your life." |
| Seen | last | calm, slow | "If this is you, welcome. You just found your people." |

Pace: winners speak about **2.6 words a second**; the flops run about 3.0. Don't rush.

## Highlights and voice (kept from 29 Nov 2026)

- **Highlight the word that carries the line:** 1 per line, 2 only for a contrast pair (*useful*, *loved*). It is the word you'd stress out loud. Never highlight filler.
- **Every line gets its own `speed`, `gap` and, where it matters, `vol`:**
  - 1.0–1.05 for the quick proof lines and quoted excuses
  - 0.88–0.92 for the twist and the reveal
  - 0.84–0.88 and vol 0.9 for the last two lines
  - a 0.7–0.8 s gap before the reveal
- Short sentences inside a line give the voice natural stops.

## Retention editing (kept from 5 Dec 2026)

**Done by the mixer automatically** (`engine-lab/tools/mix.py`), as long as `"reveal"` is set:
- The music sits lower under the hook, lifts toward the reveal, then comes back softer for the ending.
- The music cuts out for 0.8 s (`"reveal_drop"`) right before the reveal line, so the voice suddenly feels close.
- A soft Earshot riser (`es-softriser-1..3`) builds into that silence. `"riser_variant"`, `"riser_db"` (default -12) and `"riser": false` change it; `"music_arc": false` turns all of it off.

**For the writer and the direction:**
- Set `"reveal"` on every reel.
- At the reveal, the camera pushes in slowly toward the one thing that matters, with warm light on it. No arrows or stickers.
- Carry one visual metaphor from start to end.

## Rules that still hold

- 1–2 `*` key words per caption line, chunks of 4 words or fewer, 16 words max per line.
- Quote marks only in `caps`, never in `text`.
- Slow, calm ending: last 2–3 lines slower, longer gaps, a 2.5–3 s outro. Never speed the voice up to fit a length.
- Music "sad", `music_db` -17, `music_duck` 0.45.
- The topic matters more than the wording. Pick topics she is judged for. The theme table is in `competitor-intel/` (staying single, friendship effort, safe love, the childhood home, empath vs manipulator). Retire an angle after about 5 reels that stay flat.

---

## History: what we tried before and why we left it

Read this before bringing an old idea back, so we don't go round the same loop.

### 1. Classic (11 Nov – 28 Nov 2026)
- **What:** line 0 stated the message, often as a label ("The Self-Sabotaging Empath", "The Pattern-Recognizing Empath"). Line 1 explained it, then gave examples and a warm ending.
- **Result:** 34 reels. Typical 2,507 views, skip 41.9 %, average watch 11.9 s, 5.1 shares and 13.0 saves per 1,000 views. Our only big hit: *The Self-Sabotaging Empath*, 225K views, 34 % skip.
- **Why we left it:** viewers got the message in 7–11 s and had no reason to stay. Average watch was stuck at 12–15 s on 40–48 s reels.

### 2. Open-loop (29 Nov – 18 Dec 2026)
- **Rules file:** `archive/SCRIPT-RULES.open-loop_2026-11-29_to_2026-12-18.md`.
- **What:**
  - Line 0 talked to "you" with a promise ("Stop. By the end, you'll know why…").
  - The middle was her inner voice in the second person, and was never allowed to name the pattern.
  - The why was held back to about 70 %, with a question just before it.
- **Result:** 36 reels. Typical 1,633 views (−35 %), skip **44.8 %** (worse), average watch **10.4 s** (worse), 3.9 shares and 10.3 saves per 1,000 views (both worse). No December reel passed 2,940 views.
- **Why it failed (best reading, 18 Dec):**
  1. Talking to "you" from the first word feels like being lectured or diagnosed. In 531 competitor reels, "you" openings won half as often as openings about another person.
  2. Holding the answer back gave no reason to stay. Viewers stay for a surprising *reason* they can agree with, not for a mystery.
  3. Banning the label and the explanation took away the shareable part: "this is you", sent to a friend.
  4. **Also to blame, not the method:** about 20 reels in a row on one idea ("the empath sees through fake people"), and newer reels had fewer days to collect views. So the method didn't help, but it isn't the only cause.
- **What we kept:** rule 0 (viewer state), real quoted words, highlights and voice rules, the silence before the reveal, the calm ending.

### 3. Verdict flip (19 Dec 2026 →): this file.

---

## Progress check (fill this in; don't judge before ~10 flip reels)

How: in Content OS, open Insights → "Script method" and compare **flip** with **open_loop** and **classic**. Use trials only, read at 24 h.

| Method | Dates | Reels | Typical views | Skip % | Avg watch s | Shares /1k | Saves /1k |
|---|---|---|---|---|---|---|---|
| classic | 13–28 Nov | 34 | 2,507 | 41.9 | 11.9 | 5.1 | 13.0 |
| open_loop | 29 Nov–18 Dec | 36 | 1,633 | 44.8 | 10.4 | 3.9 | 10.3 |
| flip | from 19 Dec | | | | | | |

**The bar flip must clear:** skip under 40 % and shares over 5 per 1,000 views, both better than classic. If after about 10 reels it doesn't, write down why in the *History* section before changing method again.

The 8 PsyKee re-makes (PK01–PK08) were written before 19 Dec in the open-loop style. Count them as **open_loop**, not flip.
