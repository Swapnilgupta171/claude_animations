# Redo after the first batch run (2026-12-20)

- TP01T, TP02M, TP02T: voiced before the per-voice pace (TP01T 60 s too slow; TP02 pair ~2.9 words/s too quick). Rebuild with build.py --force --only TP01T,TP02M,TP02T,TP03M,TP03T,TP04M,TP04T, delete their data/ and renders/, rerun run_batch.sh.
- TP03M, TP03T: af_kore read ~3.0 words/s at 1.04; kore now 0.92. Redo like the others.
- TP04M, TP04T: af_bella ~3.0 words/s at 1.04; bella now 0.92. Redo.
- TP01M: prep failed on the old scene rule; already rebuilt, rerun picks it up.
