# Private canvas engine for the trial reels (2026-12-27)

A copy of `../engine-canvas` made for the four follow / New Year trial reels, so the shared engine stays as it was.

What differs from the shared engine:

- `engine/canvas/trial/scene.js`: eight new drawings (`TR-PROOF`, `TR-TIRED`, `TR-FILM`, `TR-BENCH`, `TR-PAGES`, `TR-TEST`, `TR-DOOR`, `TR-YEAR`).
- `engine/canvas/bridge.js`, `canvas-catalog.json`: they call and list those drawings.
- `engine/main.js`: loads pictures listed under `images` in a project's `scenes.json`.
- `tools/lint.py`: allows series `tr` (no numbered tag, no end piano).
- `tools/make.py`: reads the voice model cache from `../engine-canvas/.runtime/hf`.

Rebuild one reel from this folder:

```powershell
& 'C:\Users\Lenovo\AppData\Local\Python\pythoncore-3.14-64\python.exe' -B tools/make.py ..\projects\2026-12-28_tr-a2-just-tired
```
