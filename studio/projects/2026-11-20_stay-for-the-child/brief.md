# Brief: "You're Not Staying For Them" (2026-11-20)

Status: script and visual direction agreed in chat; nothing rendered yet.
Series: two_hearts. Hook card (frame 0): YOU'RE NOT STAYING FOR THEM.

## Angle
She sees the unseen child inside a toxic adult (anger = fear, silence = shame, joke = a kid nobody listened to).
Leaving the adult feels like abandoning that child again. Twist: you can love the child and still leave the adult. He was never yours to raise.
No safety line (owner decision, 2026-11-20).

## Script v2 (~34 s, 10 lines)
1. hook  You keep going back to someone who hurts you.
2. cost  Not because you're weak.
3. feel  You see the child hiding inside them.
4. feel  The anger that's really fear. The silence that's really shame. The joke that hides a kid nobody listened to.
5. cost  So leaving feels like abandoning that child all over again.
6. fact  Most of us were taught that love means fixing people.
7. re-hook (~22 s)  But here's what nobody tells you.
8. help  You can love the child, and still leave the adult.
9. help  He was never yours to raise.
10. warm (sign-off, new, loops to line 1)  Stop going back to them. Go back to you.
Share line (caption or last 2 s): send this to the one who always stays.

## Voice: rhythmic and emotional, not flat (owner requirement)
Kokoro af_heart is flat by default. voice.py currently has ONE speed for the whole video and only a per-sentence gap.
Needed (not built yet):
- per-line `speed` override (lint allows 0.85-1.1): hook 1.02, tender lines 0.88-0.92, the turn 0.9, payoff 0.88
- rhythm through gaps: short 0.25 between the triplet tells, 0.6-0.8 before the re-hook and before "He was never yours to raise."
- write for rhythm: short fragments, parallel structure (the anger that's really fear / the silence that's really shame), commas and full stops to force breaths
- optional post-pass: slight volume dip and a softer tail on tender lines
- listen test: 3 renders of the hook with different speeds before locking; judge by ear, not by metric.
Kokoro cannot act; this gets it from robotic to measured, not to human.

## Visuals (existing kit mostly covers it)
- palette: amber (her) vs cool grey/ink (them); `child` preset, `man`/`woman` preset for the toxic adult
- scenes: inner_window / peel (child inside the adult), doorway (leaving), mirror or bench (own inner child at the end), `heart` symbol at `chest`
- tells (line 4): three quick pictures, a fist that opens, a mouth held shut, a laughing face with a small one behind
- line 7: camera push_in to the chest window; line 8: she steps away, one hand stays open; end: she walks on holding her own small self's hand
- sound: paper tear when she sees through the anger, low heartbeat under the child shots, felt-piano note at the snapback, one chime at the letting go
- vary the opening palette/scene/camera from the previous reel (pattern-empath-v2)
