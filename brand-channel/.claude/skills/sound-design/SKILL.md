---
name: sound-design
description: Place sound effects and a music bed under a brand-channel explainer and mix it to -15 LUFS - SFX from the CC0 Wyzowl kit placed on words and cuts, an original synthesised music bed that can stop dead for a punchline, ducking under voice, true-peak limiting, and a report of every sound used. Use for "add SFX", "add music", "sound design", "it sounds empty", "mix the audio", or "loudness".
---

# Sound design and mix

Built on Skims video 02 (Step 2 intro v2, Dec 2026). Draft until the owner approves v2.

## Tools (`D:\cluade-animations\studio\editkit`, run with `.venv\Scripts\python.exe`)
- `musicbed.py plan.json out.wav`: original music made in code. `tense` = sub drone, pulsing bass, heartbeat kick,
  ticking hats, dissonant pad. `soft` = warm slow pad. Sections cut dead at `end` unless `fade_out` is set. No samples,
  so no licence is needed. The owner hasn't chosen a music source yet (BIBLE.md); this is the placeholder.
- `mix.py mix.json`: dialogue + ducked music + SFX. SFX times are the moment the sound should meet (the kit's sync
  point is subtracted). `until` cuts a sound dead. Writes `mix_report.txt` with loudness, true peak and every sound.

## Rules
- SFX kit: `D:\cluade-animations\studio\sfx\wyzowl` (CC0). Look up sounds in `catalogue.md`; follow `GUIDE.md`'s table.
- Every sound sits on a word or a cut, taken from the word timings, never a hand-typed second.
- Cold open: dense (a sound on every cut and key word). After it: sparse, -9 to -14 dB, only on reveals and punchlines.
- Levels used in v2: whips -3, impacts on key words -2 to -6, paper/foley -8, pops -10 to -12, tone steps -12.
- Money moments get `money-register`. TikTok clips get `notification-message-in-clear`. Headlines get
  `sting-bold-short` (first) and `impact-heavy-hard` + `foley-paper-touch`.
- The punchline ("Except…"): `riser-2s-strong` cut dead (`until`) 0.14 s before the word, and the music bed ends at the
  same moment, so the word lands in silence.
- Music sits 10 dB under the dialogue and ducks 5 dB more under speech. The soft bed after the punchline runs at gain .55.
- Final: -15 LUFS integrated, true peak below -1.5 dBTP. Check `mix_report.txt`. If the limiter takes more than 3 dB,
  find where. On voice peaks (the Kokoro placeholder is peaky) it's fine. On an SFX hit, turn that sound down.
- List every sound and music source with its licence in the change log.
