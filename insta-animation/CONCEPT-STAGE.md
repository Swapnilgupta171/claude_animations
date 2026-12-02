# The Concept Stage (pilot, 2026-11-28)

A step that runs **after the script and character board, before the storyboard and scenes.json**.
It decides *what we picture*, not how the camera moves. Distilled from two research reports the owner shared
(`D:\downloads\deep-research-report (1).md` and `Engineering Visual Imagination…md`).

**Why it exists:** the studio picture plan picks scenes from a "pick a scene by meaning" table. A table always
gives the same answer, so pictures repeat (`lens` ended up in 8 reels, every reel started in the café).
Both reports name this as the main failure of models making visuals: they converge on the first, obvious metaphor.
The fix is to **search for a picture instead of looking one up**.

Output: `projects/<name>/concept.md`. The storyboard and scenes.json are built from its pick.

---

## The eight steps

### 1. Feel
Write three things:
- the **target feeling** at the start, the turn and the end
- whose eyes we see through (usually "you" = Wren)
- the **one sentence the viewer should sense without being told**

### 2. Strip
For each scene chunk, rewrite the lines as **relations only, with no script nouns**: who knows more, who controls whom,
what is hidden vs visible, what grows or shrinks, what changes over time.
"Ten steps ahead" becomes *"their move happens inside a future you have already seen."* Not "smart person".

### 3. Defaults (the ban list)
Write the 5 most obvious pictures for the reel's main idea, plus the pictures used in the last few reels.
These are **banned as the spine**. A banned picture may still appear if you *break one of its rules*
(a chessboard that is already in checkmate before the first move).

### 4. Diverge
Find **at least 15 source pictures from at least 6 of these families**:
nature/weather · paper & craft (our medium) · theatre/film · home & objects · body · light & shadow · sound ·
transport · cooking · games · bureaucracy · water · time. One line each. Quantity first, no judging yet.
Do each family as its own pass, without looking at the earlier ones (best: separate model runs with no shared
context; independent runs give more different ideas than one long conversation).

### 5. Map
For the best 4-6, write the mapping one-to-one (*her → …, his lie → …, the future → …*).
Keep a candidate only if:
- the **relation** matches, not just the mood ("dark cloud" = mood only → drop), and
- it gives at least one **new beat for free** (an inference the script didn't ask for, but which the picture makes obvious).

### 6. Channel
For each survivor, say what carries the meaning:
**scene** · **symbol** · **body/face** · **camera** · **timing** (lag, sync, held too long) · **the medium itself**
(paper layers, show-through, tearing, folding, palette draining, line style).
Timing and the medium were the most original channels in the research. We almost never use them.

### 7. Pick
- **one spine metaphor** across the whole reel: cold (problem) → turning → warm (answer). It replaces the "core picture".
- 0-2 **motifs** that come back changed (the callback rule).
- A one-line **1.5-second test**: what does a phone viewer get in the first glance of each spine shot?
- List what the **engine can already draw** and what it **needs built** (engine gaps go to an Opus session, as usual).

Score the survivors side by side on: fits the relation · fresh vs the ban list · reads in 1.5 s · feeling · cost to build.
Don't add the scores into one number; an unusual but costly idea should not lose to an easy dull one by default.

### 8. Blind check (after stills)
Make the stills sheet. Give it to a model **with no script and no captions** and ask: *"What is this about? What is
each picture saying?"* If its answer misses the step-1 sentence, the picture is not carrying it. Fix the picture.

---

## Rules of thumb
- Map **relations, not objects.**
- **Far in look, tight in structure** is the sweet spot. Near and tight = cliché. Far and loose = nonsense.
- Clichés are allowed for speed only when transformed (break one rule).
- The medium is a channel: we are paper. Layers, backs, folds, cuts, glue and light through paper are free metaphors.
- One spine. Don't make every channel repeat the same idea.

## Status
Pilot = `projects/H_concept` (same audio as F_overthinker / G_fundamentals, so it is a fair A/B against G).
Not part of studio. Moves to studio only after the owner approves it.
