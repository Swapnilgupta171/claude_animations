# 02 · Music and score editing (rules prefix MUS)

Cutting music to picture, choosing cues, blending several songs, controlling pace. Sources v1, v3, v4 (v2 only as heard behaviour). Marks: **said / shown / heard / *derived***.

## 1. Cut the cue to the edit (v1)
- A cue not scored for your edit will not line up; the staple-pull moment "falls flat" without score support (said v1 03:41–04:00).
- Fix (said v1 04:00–04:29; waveform graphic shown 04:22–04:40):
  1. Use the **beginning** of the cue for the opening, cutting **before its tone changes** (the stock cue turned "lighter hearted… crime drama", said 02:38–02:52).
  2. Jump to a **small section from the end** of the cue for the big moment and **line the final hit up with the action** (staple pulled).
  3. Choose two sections that are similar so the join is "pretty much invisible".
- **Beatless orchestral music is easy to edit: no beats to line up** (said v1 04:20–04:29).
- For the rest of the film use a second, simpler cue from a different artist, "more of an ominous drone than any sort of melody", cut so hits/dips and loud/quiet moments fall in the right place (said v1 04:29–04:48).
- Heard: the re-cut score plays alone v1 4:52.35–5:04.40, AST "dark and tense / rumble, scary music" at −17 LUFS (`analysis/v1/earshot/ch03_score.txt`).

## 2. Music-first promo construction (v3)
- One big cue doing a lot of work, cut up and customised (said v3 02:05–02:10). Timeline shown v3 02:02–02:56: dialogue A1/A2, music A3–A7, a first block, a gap, then a long bed with a **staircase of layered music clips** climbing toward the climax.
- **Pull individual drum hits from the cue** to reinforce beats; **layer sections of the music** to build into the climax (said v3 02:45–02:54).
- Music "lands big accents right on our graphics" (said v3 02:38–02:45; Earshot could not confirm accents-on-graphics from audio alone, v3 B2).
- Do not start a **lyrical** cue during dialogue; start emotion with a **drone lead-in** instead (said v3 10:13–10:25; layout in 03_keys §2).

## 3. Finding music (v4, Musicbed)
- Old habit was one song start to finish; "it was boring" (said v4 1:09–1:17). **≈98 % of the time not a full song: bits and pieces** chosen by mood and story direction (said v4 6:56–7:08).
- Search without listening first (said v4 5:55–6:50; shown 6:04–6:35):
  1. Songs view → Genre filter → **Ambient + Cinematic**.
  2. Read each row's **waveform thumbnail** for a **slow build** and a **simple drop-off**.
  3. Scrub to the **end** to confirm it gets big ("probably gonna be really high", said 6:34). Heard: a previewed song ends with a reverse-cymbal swell +39 dB at 6:53.84.
  4. Open the song page: **key and BPM chips** and **Similar Songs** (shown 7:30, 7:45) → find more songs in the same key.
- Judge editability by waveform: "a riser, a little slow build up, then… a climatic part"; such songs can be cut at the end easily (said v4 9:27–9:38).
- v3 alternative: Alibi Music search filtered by **Key** and **Mood** (shown v3 09:36–10:06; see 03_keys).

## 4. Blending several songs (v4 "Score Break Down", 9:17–22:09)
Three Musicbed songs all in **E minor** (said 9:18–9:21): `orion-judah-earl` (main), `haloform-slowblink` (used only as a riser), `fixation-strings-…pendulum-theory` (second score).
| Step | What he does | Time |
|---|---|---|
| Make your own riser | Take the start of a strange second song in the same key, delete the rest, keep only the last rising part, draw a **volume ramp** up to its end, trim the front, end it exactly where the main score's climax starts ("and then boom") | said 9:55–11:09; text "making our own riser" 10:32–11:04 |
| Same-key proof | The made riser can be dropped elsewhere and stays seamless; a different key would sound like "what is that thing doing there?" | said 11:41–12:04 |
| Blend a different score | Drag in the second song, find its end/tail, drag a fade handle | said 12:22–12:44; shown 12:44–12:54 |
| Structure first | Not looking at dB while building | said 12:44–12:57 |
| Cut on bars | "pay attention to the rhythm between the bars and cut accordingly" (bar = grid block of usually four beats, used to line up cuts, transitions and hits) | text 12:56–13:10 |
| Join on a hit | "cut to the beat and combine both songs while they hit": cut song A at a bar end, drop song B in on its next hit; check beats with arrows/markers after the cut | text 13:20–13:38; shown 13:48–14:00 |
| Change pace | Repeat a bar or drop the repeat to change pace / direction | said 14:01–14:37 |
| Fade in | "fading in the song always helps" — fade-in on the incoming piece | text 15:04–15:10 |
| End | Cut the tail ("take this meat out"), fade-out wedge on the last piece | said 15:22–15:36; shown 15:30 |
| Crossfade | Two cuts of the same song on A2 joined by **Cross Fade 0 dB, 5.2 s (124 frames), centred** | read off screen 20:22 |
| Clip level | A1 Orion clip **Volume −3.8** in the Inspector (not mentioned by him) | read off screen 20:30 |
- Earlier simpler demo (v4 7:52–8:49, "Timeline 9"): two A-minor songs (Awakening 124 BPM, Mother Nature 60 BPM; tempos not discussed), clips **duplicated and repositioned**, long **diagonal fade-outs**, clips **overlapped** across tracks. Heard: the first lay butted clips and left a **1.05 s digital silence (−68 LUFS) at 8:00.00**; the overlapped version 8:21–8:49 has no gap (−14 LUFS). → Overlap and crossfade; never butt-join songs.
- Heard summary of v4 blends: every handover is hard with no gap > 2.5 s apart from speech pauses; playback-alone passages −11 to −15 LUFS (v4 B §4.2).

## 5. Pace and "page changes" (v4)
His explicit pace tools (v4 B §2.5): cut on the beat so a bar repeats or skips (14:01–14:37) · fade the second song in (15:04) · run a riser into the next song's start (10:50–11:09, 17:22) · let a score end and bring a pad/swell under it (Kilimanjaro, 24:40). No number for pace is given.
- An abrupt score change can be kept ("I love that page change") and smoothed with an added tonal element; test **with and without the fade** and keep what sounds better (said v4 18:04–18:30; `Cello Agressive Trill (Em)`).
- Heard: the abrupt change v4 17:58.85–18:04.95 is a ≈4 LU drop into the next section.

## 6. Silence of score (v4) → see 04 §3
Pull the score out to "let the scene breathe", then "new score coming in" with a long fade-in (≈10 s measured). Shown v4 4:53–5:08.

## 7. Music level notes (said numbers only; full table in 11)
- v1: score sits around **−20 to −30 dB** on "audio meters" (said 14:26–14:34; graphic bracket −20 to −30).
- v4: Orion clip Volume −3.8 (shown, unexplained); he works "really loud" during structure.
- Measured: v3 music-only promo with dialogue −17.3 LUFS momentary mean (2:12–2:34).

## 8. Low-pass for a muffled/"underwater" passage (v4) → see 09 §4.
