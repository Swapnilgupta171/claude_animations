# 03 · Keys and musical pitch (rules prefix KEY)

Why tonal sounds must share the music's key, and how the sources find and match keys. Sources v3, v4. Marks: **said / shown / heard / *derived***.

## 1. Pitch is part of "fit" (v3)
- Beyond shape and character, some sounds have **pitch**; drones are the clearest case: many standard drones are sustained notes (A, B, B♭, C…) (said v3 08:32–08:46).
- Demo "My Masterpiece" (shown v3 08:58–09:16): 13 drone clips captioned **G G D D E E D C C B B A A** played as a tune. Heard: notes exactly 1.00 s apart (60 BPM), each ≈0.65 s with 0.30–0.35 s gaps; FFT check confirms the last six descend **C (≈65 Hz), B (≈61 Hz), A (≈55 Hz)**; G, D, E unverified (`analysis/v3/NOTES.md` B10).
- A drone or any SFX with clear pitch "can blend beautifully with your music or it can clash big time" (said v3 09:20–09:31).

## 2. Matching a drone to the music's key (v3, Alibi Music)
| Step | Detail | Time |
|---|---|---|
| Find music | alibimusic.com search filtered **Key: D flat** + Mood **Badass**; track "Spend It With You" (91 BPM, 2:38) | shown v3 09:36–10:06, 11:42 |
| Lay out | Music clip starts ≈4.4 s into the sequence; two stacked drone clips start at 00:00 with a **fade-in of ≈5 s**, running under the whole music clip (*derived* from pixels) | shown v3 10:10–10:24 |
| Wrong key | Drone `ALIBI-FX-Tonal Orch Drone-Brass Undercurrent_B.wav` (key **B**) "fighting the music more than supporting it" | said v3 10:27–10:52; label "B – Drone 1" 10:54 |
| Right key | Same drone family in **D♭** (`…_Db.wav`): "listen to how much better it works" | said v3 11:01–11:24; labels "D♭ – Music", "D♭ – Drone 2" 11:00–11:08 |
| Where the key is | Library track details show **Key: D flat** | shown v3 11:40–11:42 |
| Realistic practice | He does not search music by key either; usually **ear-matches**, knowing this is why things fit | said v3 11:24–11:51 |
- Heard (v3 B11, FFT check): B drone strongest pitch class B then F♯ (fundamental 61.6 Hz = B1); D♭ drone strongest C♯/D♭ then A♭ (69.4 Hz = D♭2); the music's peaks 279 Hz / 249 Hz (D♭4, B3) — the D♭ drone shares the tonic, the B drone sits a semitone below and grinds. Loudness differs by only 0.7–0.8 LU, so the effect is harmony, not level.
- *Derived* (v3 notes): the library names the key at the end of the file name (`_B`, `_Db`), so the right file can be picked by name; swapping to the correctly-keyed file (rather than pitch-shifting) is what is shown — "rather than pitching" is the note-taker's inference.

## 3. Keys in v4: songs, pads, risers, hits all labelled
- Searching songs by key is "game-changing": same key "sounds so much more smoother"; a different key is noticed "even to the untrained ear" (said v4 7:08–7:27). The key filter itself is **not shown**; the key chip ("A minor") and BPM on the song page are (shown 7:30, 7:45).
- "You can always go into Musicbed and download different parts of songs as long as they're in the same key" (said v4 8:49–9:00).
- His SFX file names carry keys (shown): `Sunrise (C# Db)`, `Boom & Brass (B)`, `Sub Drone (Cm)`, `16 Palm Springs Major:Minor E`, `Impact Delay (E)`, `Riser Bass Moog Major E`, `04 Grand Hit B`, `11 Digital Air - MIN F`, `Church Bell (F)`, `09 Airwave - MAJ:MIN F`.
- **One key per sequence:** the Socotra sequence is all **E / Em** (shown v4 3:42–3:57); the score walkthrough is all **E minor** (songs and tonal SFX, said 9:21, 16:48–21:52); Kilimanjaro ending is **D major** (score + pad + swell progression, said 23:56–24:46; also a `Horizon Major A` clip is on screen); Peru intro is **F minor** beds (`Digital Air - MIN F`, `Church Bell (F)`, said 26:37–26:48).
- **Tonal SFX library:** "Chapters Collection by Multiply Sound", "tonal transitions… in every single key" (text v4 16:50–17:04; said 16:48–16:57).
- Same-key tonal SFX "you can pretty much put… anywhere in the timeline as long as it makes sense" (said v4 19:10–19:33).
- **Booms are key-free:** a boom is "more of a bassy noise, so you can put it on any song with any key" (said v4 16:14–16:22). File names of his booms carry no key (`Boom TRex`, `Boom Sweep 1`).

## 4. Pads in the score's key (v4 Kilimanjaro)
Score in D major; a pad also in D major (`01 Horizon Major D`) fades in with a long straight ramp while the main score is still playing; "the pad just blended right in" (said v4 23:56–24:08; labels "PAD IS ALSO IN D MAJOR" 24:06, "Pad blended in smoothly" 24:32–24:36). Then a **swell progression in D major** as the score ends (said 24:40–25:06).

## 5. Where they differ
| | v3 | v4 |
|---|---|---|
| Key search | shows it on Alibi but says he usually ear-matches | calls key search "game-changing"; picks songs and SFX by key |
| Scope | tonal SD (drones, pitched SFX) vs music | songs vs songs, plus every tonal SFX |
| Exceptions | — | booms work in any key |
Both: tonal sound in a different key clashes; same key blends.

## 6. Practical key sources an agent can use
1. Music library track details (Alibi "Key", Musicbed key chip) — shown.
2. File-name key suffixes in SFX libraries — shown.
3. Ear match — said (v3). An FFT pitch-class check like the one in `analysis/v3/NOTES.md` B11 is a measurement option (*derived*, not a source technique).
