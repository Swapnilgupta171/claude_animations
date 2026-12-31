# 09 · Space: reverb, buses and filters (rules prefix SPC)

Sources v1 (Foley bus reverb), v4 (reverb tail, low-pass, crossfade). Preset: `formats/fairlight_foley_bus_reverb.json`. Marks: **said / shown / heard / *derived***.

## 1. Dry Foley needs the room (v1)
- After the Foley is in, "something important missing: reverberation". Foley recorded in a studio with acoustic baffling; the character's small office should have some reverb (said v1 07:24–07:37). First-pass fault #5 "SFX are too dry" — studio assets lack "the reverberation… in a small boxy room" (said 03:17–03:30).
- Before/after played (Whisper: "before" 07:37–07:44, "after" 07:44–07:48): "much more natural sounding and fitting of the character's environment" (said 07:48–07:52).

## 2. One reverb on a Foley submix (bus), not per clip (v1)
- "Instead of adding reverb to each individual clip, route all our Foley tracks through a submix, sometimes called a bus… apply it to all of our Foley in one go" (said v1 07:52–08:04; Whisper times).
- DaVinci Resolve Fairlight mixer, read from screen (shown v1 07:52–08:04; stills `analysis/v1/checks/t_000756.jpg`, `t_000758.jpg`, `t_000800.jpg`, `t_000802.jpg`):
  - Strips: A4 "Ambience 1", A5 "Ambience 2", A6–A9 "Foley 1–4", A10–A17 spare; Bus 1, Bus 2.
  - **Bus Outputs:** Ambience and spare strips → Bus 1; **Foley 1–4 → Bus 2**; **Bus 2's output → Bus 1**.
  - Reverb inserted from the **Effects "+" slot on Bus 2** → Reverb → Fairlight FX; opens as "Bus 2 – Slot 1".
  - Preset list: Default, Bathroom, Cathedral, Concert Hall, Plate, Small Theatre, Studio1, Studio2, Vocal Width; a frame at ≈08:02 shows **"Small Theatre"** (final choice unverified).
  - Default-view values on screen (not stated by him): room H 4.00 / L 20.11 / W 12.43, size 250 m², Pre-Delay 0, **Reverb Time 950 ms**, Distance 4.00, Brightness 50, Modulation 2.00, tone Lo 300 Hz / Hi 10 kHz with 0 gain, Dry/Wet 100 %, Direct 0.0, ER 0.0, Reverb 0.0.
  - All faders at 0.0.
- *Not shown:* the reverb reads Dry/Wet 100 % in the Default view; whether a dry path to the output also exists, and the final wet amount, are not shown or said. The routing above is all that is on screen.
- Choose a preset that matches the room in the picture (small office → a small-room preset) — v1 07:24–07:37 plus the preset list; the exact preset and mix are not stated.

## 3. What the reverb does, measured (v1 B, `analysis/v1/earshot/` reverb window 7:37–7:50)
| | Dry 7:42.2–7:44.4 | With reverb 7:46.0–7:49.1 |
|---|---|---|
| Event length | 27–48 ms clicks | 63–116 ms |
| 10 ms frames below −90 dBFS | 33 % | 0 % |
| frames below −60 dBFS | 46 % | 14 % |
| Median level | −52 dBFS | −38 dBFS (+14 dB) |
| Gaps | −45 to −62 LUFS | ≈−37 LUFS |
| Max level | −11.8 dBFS | −9.6 dBFS |
Reverb lengthens each event and fills the floor between hits. With the Whisper times the audio matches the narration (dry clip ≈7:41–7:44, wet ≈7:46–7:49); the caption-based 3–4 s offset noted in `analysis/v1/NOTES.md` 4.2 does not apply.

## 4. Low-pass filter for a muffled / "underwater" passage (v4)
- An abrupt change in the full edit comes from a **low-pass filter** on a score clip; "let's just say you got an underwater clip and you want it to sound super underwatery" (said v4 19:55–20:28; "just a free-ball thing").
- Inspector > Effects (shown v4 20:12–20:22, `analysis/v4/checks/B_still_20-20.jpg`): **AULowpass**, Cutoff Frequency **1494.91** (Hz), Resonance **−12.69**.
- Heard in the full edit: bed falls to −16/−17 LUFS momentary at 23:22–23:24 (muffled), rises again; at **23:32.3–23:32.4** broadband energy above ~700 Hz drops as the low-passed pieces end abruptly, smoothed by the second sonar hit at 23:31.9.

## 5. Reverb as a tail on a hit (v4)
- The sonar hit: "I just cut it and just threw a reverb and just added it pretty long" (said v4 20:28–21:01). Heard: the reverb-tailed sonar hit around 20:45–20:55 reaches −8.9 LUFS short-term. Reverb type/settings not shown.
- The piano riser has "a little reverb to it" (said 17:22–17:38).

## 6. Crossfades (v4)
Inspector > Transition (shown v4 20:22, `analysis/v4/checks/B_crop_20-22_transition_inspector.png`): **Cross Fade 0 dB, 5.2 s / 124 frames, centred**, Fade In 0 dB, Fade Out 0 dB, between two pieces of the same song (124 / 23.976 = 5.17 s, *derived*). Other Inspector items on screen and not used/mentioned: EQ flat (97, 117, 239, 1.2 k, 6.0 k, 19.0 k bands), AI Voice Isolation, AI Dialogue Leveler, AI Music Remixer, AI Music Editor (v4 20:30).

## 7. What is not covered
No source gives EQ moves, compression, panning or ducking values. v2 measured no ducking dip under its narration (heard). See `kb/13` for these gaps.
