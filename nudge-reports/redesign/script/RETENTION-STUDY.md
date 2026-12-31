# How these scripts hold people: what our data can and cannot show

Written 2026-12-22 for the long video "Why the Algorithm Keeps Showing You IShowSpeed and GTA 6".
Reading time: about 5 minutes. Raw output of the two read-only scripts used: `tools/heatmap_out.txt`, `tools/decode_out.txt`.

## First, the honest limit

Nobody's average view duration (AVD) is public, and nothing in our folders contains it. We have three kinds of evidence. None of them is retention.

| Evidence | What it is | What it CAN show | What it CANNOT show |
|---|---|---|---|
| **Most-replayed heatmaps** (23 videos in `research/videos/`, YouTube's own 100-point curve, values 0 to 1 relative to the video's busiest moment) | How often each moment was played, compared with the rest of that video | Which moments people seek, rewatch or jump to; which stretches nobody returns to | How many people stayed. A peak can be people skipping *to* it. A low can be people watching once and moving on. |
| **Views ÷ the channel's median** (`competitors/`, 44 long videos from 15 channels, plus Think School) | How far a video beat its own channel | Reach: mostly title, thumbnail and topic (our earlier synthesis found script logic scores and views unrelated, Spearman −0.01) | Whether people watched to the end |
| **Script breakdowns** (`decode.md` per video, `research/analysis/*.md`, `FINDINGS.md`) | AI hand-counts of hooks, loops, payoffs and devices from transcripts | What the scripts do and when | Whether those devices caused anything |

So everything below is **"what the scripts that did well have in common, and where people rewind"**, not "what keeps people watching". Where I go past the data, it says *craft judgment*.

## What the heatmaps show (23 videos)

**Where people go back to.** Reading the caption text at each video's highest points, the peaks fall into five kinds:

1. **The answer to a question the script asked.** Devin Nash asks "So who's doing it?" at 12:46 (0.67), then the busiest moment of the whole 49-minute video is the answer, "Who is running these campaigns?", at 14:14 (1.00).
2. **A spectacle moment in a real clip.** Speed's backflip onto his setup (SypherPK, 1.00 at 9:30); "can you understand this kid?" (Visual Venture, 1.00 at 10:24); a controversial clip (Patrick Cc, 1.00 and 0.91). In clip-led videos, the clip *is* the peak.
3. **A concrete, checkable fact.** Kurzgesagt's curve climbs from 0.61 at the start to 1.00 around 0:30, right on "about half of internet traffic is bots" followed by a fast run of examples. Its other peaks are "we couldn't find where the AI got this info" (0.96) and "studies looked into millions of scientific papers" (0.92). WSJ's top region includes the one-line mechanism "how long you linger" (1:02 to 1:10, 0.43).
4. **A named list or framework.** TED's "jobs" section (humor, "this is who I am", "this is us") holds 0.98 to 1.00 for a full minute, while its opening goat story sits near 0.00.
5. **Information people need to copy.** Kallaway's peak (1.00) is the moment he names a tool; Dan Kieft's (1.00) is where to click on Whop. That is rewinding to write something down, not attention. Treat these as a warning about reading peaks too literally.

**Where nobody goes back.** The lowest points (0.00 to 0.04) are:
- **Money maths.** Kayama's Speed earnings table (0.00 and 0.02); Devin Nash's marketing-budget stretch (0.04). This agrees with the owner's rule against price and cost breakdowns.
- **Background before the point.** golfcart's travel recap (0.02, 0.00), Technology Connections' nostalgia passage (0.01, 0.00), Visual Venture's set-up (0.04).
- **The moral summary and the ask at the end.** Kurzgesagt's list of harms at 7:59 (0.02) and its closing pitch at 8:40 (0.03).
- Note: a story set-up can be low simply because it was watched once. Low is not the same as dull.

**Shape.** In 15 of 23 videos the last third has a lower average than the first. The 8 that rise all have a late magnet: a controversial clip (Patrick Cc), a montage peak (golfcart), a plug (Kallaway), a list (TED) or the end of a vlog (Joel Franco). A late magnet pulls people *forward*; it doesn't prove they watched the middle.

## What the competitor breakdowns show (44 decoded videos, 15 channels)

Comparing the 10 videos that beat their channel 2× or more with the 13 below their median (only videos at least 7 days old):

| Measure (median) | Outliers (n=10) | Below median (n=13) | Reading |
|---|---|---|---|
| Retention devices per minute (loops + re-hooks + breaks + questions) | 0.95 | 1.2 | **No advantage.** Packing in more "devices" did not go with more views. |
| Open loops | 5 | 5 | Same. |
| Logic score (/10) | 7 | 7 | Same. |
| Seconds until the title's promise is said out loud | 35 | 47 | Outliers confirm the click sooner. |
| Questions asked in the script | 7 | 17 | Outliers ask *fewer* questions. Question-stacking is common in the weak group. |
| Hook type | before/after contrast 4, origin 2, question 2 | question 5, receipt 3 | Contrast beats a bare question. |
| Where the main payoff lands | 87% | 84% | Both pay late. |

Samples are small and views mainly follow packaging, so treat this as direction, not law.

## What the script breakdowns agree on (from `FINDINGS.md`, batch summaries, Think School template)

- **Open on a clash the viewer can check**, not a definition. The definition opener (Big Think) was the weakest video in the set.
- **No intro, no sponsor, no ask before the first payoff.** The two biggest competitor outliers (Crumbl, Richard Mille) have none; Martiboard spends 23 s on a self-intro and zoeunlimited about 3 minutes.
- **Each section is a local question, answered, and the answer creates the next question** (Think School's "chain of local questions": BMW survives, but survival doesn't fix the business).
- **Plant a number or an image early and bring it back** (JNCO's "$78M vs $836,000"; WSJ's one named bot with counters at video 15, 57, 224).
- **A named, reusable mechanism** ("algorithmic complacency", "jobs") gives people a word to repeat.
- **Admit your own stake.** The loved videos say "I'm part of this"; the blaming ones get pushback in comments (Gen Alpha video: top comment, 9.6k likes, says it blames the wrong people).
- **Clips: short (about 2 to 8 s), captioned, with a line before or after.**
- **Endings that fade**: tribute tails, numbers tails, plugs, funding asks. Endings that land: a callback to the opening, or one line the viewer will think tomorrow.
- **Voice**: a good premise read robotically still drew "NPC" and "AI script" complaints (lawyer-reacts video, 1.06M views).

## What I take from this (craft judgment, built on the above)

1. **Confirm the click inside 40 seconds**, and promise one concrete thing still to come (the test).
2. **Make every segment end on something worth rewinding**: an answer, a clip moment, a hard fact. That is where the heatmaps peak.
3. **Fewer questions, sharper ones.** One question per segment, asked once, answered inside that segment, with the answer pointing at the next one.
4. **Contrast, not quizzing, opens each segment** ("you know him / you never watched him").
5. **Keep the sag zones out**: no earnings maths, no background before it's needed, no moral list or plug at the end.
6. **Plant early, pay late**: one image (the GTA 6 dog) comes back near the end with a new meaning.
7. **The game is our "jobs" section**: a structured, repeatable unit in the middle, where a TED-style plateau of attention is most likely. Unproven for us until we see our own retention graph.

## What would actually settle it

Our own YouTube Studio retention curve after upload. Read it with the `yt-retention` skill and compare each dip with the segment map in `SCRIPT-v1.md`.
