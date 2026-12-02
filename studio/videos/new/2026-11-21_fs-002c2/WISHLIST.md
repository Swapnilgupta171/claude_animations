# Wishlist (FS-002C2, hook variant of FS-002C1)

Same body as FS-002C1 (lines 1-9, shots S1-S9 unchanged; line 10 dropped). Only line 0 / shot S0 / hook card / cover / title changed.

- **Car interior scene** (`car`): hands on the wheel at night, the lit house window through the windscreen (should glow brighter on "inside"), a dashboard clock set to 9:41. Used `portrait` with `night: true` as the stand-in. `room` was not allowed: lint ERROR, it would open exactly like the last reel (FS-002C1: room, teal), and the palette has to stay the same as the base.
- **Clock symbol with a set time / digital face** (dashboard clock 9:41): the `clock` symbol only races or stops.
- **Window-glow beat** ("the house window glows brighter on 'inside'"): no beat for it; used `slump` on "inside".
- **Portrait has little free wall for symbols**: a `card` "parked car" next to the clock overlapped it (QA round 1), and pinning them `left`/`right` put both over her face (QA round 2), so the card was dropped. Only the clock is left.
- The clock appears on "minutes" (~0.4 s) partly under the hook card (shown to 2.2 s); it can be read, but a symbol that waits for the hook card to finish would be cleaner.
- QA: none left.
