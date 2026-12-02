# Wishlist

What this video needed but the engine could not do, and QA problems left after 2 fix rounds.
One line each: shot, what you wanted, what you used instead. Write "none" if nothing.

- All: the angle's central symbol is two cups (she pours from hers into theirs until empty; at the end a friend pours into hers). Wanted a `cup` symbol with `to` 0-1 fill and a `pour` change toward another slot. Used `inner_window` `transfer` (cold) and `equal` + `hearts` (warm) instead.
- Shot 0: wanted the friends in a row talking with her slightly apart, and the others turning their heads away. Used `circle` with `turn_away` on two friends (whole-body flip, not a head turn).
- Shot 1: wanted a phone glowing on the pillow showing "calling..." with a heart icon, and a wall clock reading 1:52 then 3:50. Used `room` and a racing `clock` symbol.
- Shot 2: wanted her text "rough day today" answered by a single emoji, then a long reply. Bubble labels cannot show emoji; used `details` (friend + phone/cloud windows) and bubbles "aww" then "anyway...".
- Shot 6: wanted typing, deleting and retyping in a message box. Used `split` with a bubble changing "not okay" to "i am fine" plus `cover`.
- Shot 7: wanted a send button press. Used `stage`, `step_in` and a "not okay" bubble.
- Shot 9: wanted a sunny morning cafe in gold light. Used `cafe` with the warm_turn to red.
- Lint: two_hearts usually opens on split/lineup/bench/cafe/memory; kept `circle` because it is the closest match to the B1 opening image. Hook variants B2/B3 can choose their own opener.
- QA left after 2 rounds: S7 (split, line 6) the hanging tag 'NOT OKAY'/'I AM FINE' touches the top of both heads ~20.8-22.8 s (split close-ups leave little wall). S8 (stage, line 7) the 'NOT OKAY' bubble sits on her hair ~26.3-26.8 s. Both are hair-only, faces stay readable. Wanted: auto-place to shrink the symbol or push it higher in split/stage two-shots.
