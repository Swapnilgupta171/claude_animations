# Progress: hooded-ghost layered rig

- [x] Read the brief, the preview notes, CHECK.md and the gen/ README. Reviewed the assets.
- [x] `tools/cc.py`: labelling, hole fill and hull helpers (no scipy).
- [x] `tools/build_layers.py`: canonical void, body/tail, per-pose eyes, brows, rest mouth and hands, plus per-pose baked bodies. Seam fixed.
- [x] `tools/mouths.py`: 9 mouths × (3q, front). Sheet checked.
- [x] `tools/build_hands_wardrobe.py`: hand library (stick removed, grip points) and wardrobe crops with ring back/front halves.
- [x] `tools/make_rigjson.py` → `rig.json` (pose table, anchors, wardrobe, outfits).
- [x] `rig.py`: `render_frame`, eyes/lids/brows, mouths, hands and props, tail sway, sticker rim, `place` helpers.
- [x] Sheets: poses vs original, mouths, eyes, hands, dark background, wardrobe, outfits, hats on poses, small sizes. All reviewed and fixed.
- [x] `lipsync.py`: Kokoro or an existing wav → Whisper words → espeak phonemes → visemes (M/B/P closures).
- [x] `rig-proof.mp4` (11.0 s, 1080p30, −15 LUFS).
- [x] Presenter mode (owner's direction: small at the bottom, enter/exit, absent) → `presenter-proof.mp4` (6.8 s).
- [x] `Sequence` / `render_sequence` and the CLI (`frame`, `sequence`, `list`), tested with `proof/seq_example.json`.
- [x] README.md and NOTES.md written.

Status: done (2026-12-22).
