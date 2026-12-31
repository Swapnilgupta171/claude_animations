# Felt Sense script rules: the open-loop method (since 29 Nov 2026)

**Why:** viewers get our message in 7-11 s because line 0 states it and line 1 explains it. After that they have no reason to stay, so average watch time sits around 12-17 s on 40-48 s reels. These rules keep the answer back so the middle has a reason to exist.

The lab lint (`engine-lab/tools/lint.py`) warns when a script breaks rules 1-5. To write an old-style reel on purpose, set `"script_method": "classic"` in script.json.

## The six rules (plus rule 0)

0. **Start from the viewer's state at that moment, not from the topic.** Before writing, name who is watching and how they feel right now (tired and wanting to be seen; panicking at 2 AM and afraid of being a burden; wanting to feel like the smartest person in the room). Line 0 speaks to that state, dramatically and specifically ("You're not sleepy. You're tired in a way no nap can fix."), and the promise follows. Owner rule, 29 Nov 2026.
1. **Hook = promise + mirror.** Line 0 promises an answer the viewer only gets at the end, and names the private feeling they think nobody sees.
   - "Stop. By the end, you'll know why every fight hurts you the most."
   - The promise is the reason to watch. The mirror ("I know you feel you're the one hurt most") is the reason to feel seen.
2. **The middle is their inner voice, not information.** Each line is a thought or moment they live, in order, told in second person and present tense. Use their real words in quotes ("Did I say it too harshly?"). Never explain or label the pattern in the middle; just show it.
3. **Keep the "why" until about 70%.** No line before the reveal may state or restate the message. Mark the first reveal line in script.json with `"reveal": <line index>`; it should fall at 55-85% of the lines.
4. **One question just before the reveal** ("So why does it always land on you?"), with a 0.6-0.8 s gap in front of it (the previous line's `"gap"`).
5. **The hook card is the question, not the answer.** "WHY YOU HURT | THE *MOST", never "IT HURTS YOU MORE THAN THEM". It must not reuse the reveal line's words.
6. **Rotate the opener** so the grid doesn't repeat a tic. Use a different form from the last reel:
   - **Stop + promise:** "Stop. By the end of this, you'll know why…"
   - **Inside the head:** "Here's what happens in your head after every…"
   - **Numbered loop:** "Three things you do after a fight. The third is why you're exhausted."
   - **Unfinished question:** "Ever notice you're the only one who still… ? There's a reason."

## Shape of a 40-48 s reel (95-125 words, 10-13 lines)

| Part | Lines | Job |
|---|---|---|
| Hook | 0 | promise + mirror |
| Pattern | 1-6 | inner voice, one moment per line, getting sharper; at least 2 quoted thoughts |
| Question | ~7 | the question the promise set up, with a pause before it |
| Reveal | ~8-9 | the "why", the message we used to put in line 0 |
| Door + seen | last 2 | a gentle action, then a slow, calm line that makes her feel seen (the ending rules still apply) |

## Highlights and voice (29 Nov 2026)

- **Highlight the word that carries the line,** 1 per line, 2 only for a contrast pair (not *sleepy*, *tired*; *useful*, *loved*). The highlight is the word you'd stress if you said it out loud. Never highlight filler words (the, just, really).
- **Every line gets its own `speed`, `gap` and, where it matters, `vol`:**
  - quick and bright (1.0-1.05) for remembered or busy moments and quoted excuses
  - slower (0.88-0.92) for the question and the reveal
  - slowest and softer (0.84-0.88, vol 0.9) for the last two lines
  - a 0.7-0.8 s gap before the question and before the reveal
- Short sentences inside a line ("Stay. By the end...") give the voice natural stops, which reads as emphasis.

## Retention editing (5 Dec 2026, from the reel study; owner: "from now add this, at least the editing part")

**Done by the mixer automatically** (`engine-lab/tools/mix.py`), as long as `"reveal"` is set:
- **No flat music.** The bed sits a little lower under the hook, lifts toward the reveal, then comes back softer for the ending. A loop that never changes makes a reel feel flat.
- **Silence before the reveal.** The music cuts out for 0.8 s (`"reveal_drop"`) right before the reveal line, inside the voice gap from rule 4, so the voice suddenly feels close. No sound cues play in that window.
- **A soft riser into the silence.** A gentle Earshot swell (`es-softriser-1..3`) builds under the last words before the reveal and peaks where the silence starts. `"riser_variant": 2` or `3` picks another one, `"riser_db"` sets its level (default -12), `"riser": false` leaves it out.
- `"music_arc": false` turns all of it off, for an A/B or a reel that shouldn't have it.

**For the writer and the direction:**
- **Set `"reveal"` on every reel.** Without it the mixer guesses the line nearest 68 %.
- **Guide the eye at the reveal:** a slow camera push-in toward the one thing that matters (her face, the phone, the cup), with warm light on it. No arrows or stickers: they break the cozy look. The caption's highlighted word does the text part.
- **One visual metaphor per reel,** carried from start to end (a path through tall grass that grows back; a cup that keeps getting refilled). It makes the "why" something you can see.
- **Optional re-hook "here's the catch"** at about 60-70 %, one short line that re-opens the loop just before the question.

## Rules that still hold

- 1-2 `*` key words per caption line (see above), chunks of 4 words or fewer, 16 words max per line.
- Quote marks only in `caps`, never in `text` (the voice reads it better).
- Slow, calm ending: last 2-3 lines slower, longer gaps, a 2.5-3 s outro. Never speed the voice up to fit a length.
- Music "sad", `music_db` -17, `music_duck` 0.45.
