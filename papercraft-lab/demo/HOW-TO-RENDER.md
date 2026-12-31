# Render the film

Run in PowerShell from the workspace root. Python, Playwright, numpy and Pillow are installed in `.venv`; Chrome and ffmpeg must be available. All scratch files are directed into the workspace.

```powershell
New-Item -ItemType Directory -Force .cache/tmp,demo/frames | Out-Null
$env:TEMP="$PWD\.cache\tmp"; $env:TMP=$env:TEMP; $env:TMPDIR=$env:TEMP
.\.venv\Scripts\python.exe -u repo/skills/papercraft/scripts/capture.py demo/src "papercraft_seasons:timeline=40,30" --size reel --out ..
```

This produces `demo/papercraft_seasons.mp4` with the reference capture script. It serves `demo/src` locally and starts headless Chrome. The project carries local copies of Papercraft's harness and libraries plus local three.js, so the page itself needs no internet. `repo/` is a read-only reference. The upstream capture script uses WebCodecs when available and falls back to PNG frames if it cannot verify the encoder. Render time depends heavily on the GPU. The film intentionally has no audio.

The six PNGs in `demo/frames/` are samples of summer, autumn, rain, winter, night and a seasonal transition. `scene.js` contains the paper spec, palette, layout, cues and camera. The demo is a simplified interpretation: its animals are flat cutouts, weather and snow are stylised, and the deep-blue night is lighting over the ground rather than a visible sky.
