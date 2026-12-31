# Render the forest horror short

From the workspace root, in PowerShell, with local Chrome, ffmpeg and the supplied `.venv`:

```powershell
New-Item -ItemType Directory -Force .cache/tmp | Out-Null
$env:TEMP="$PWD\.cache\tmp"; $env:TMP=$env:TEMP; $env:TMPDIR=$env:TEMP
.\.venv\Scripts\python.exe repo/skills/papercraft/scripts/capture.py demo3/src "papercraft_forest_horror:timeline=40,30" --size reel --out ..
.\.venv\Scripts\python.exe demo3/src/render_foley.py
.\.venv\Scripts\python.exe demo3/src/render_ambience.py
ffmpeg -y -i demo3/papercraft_forest_horror.mp4 -i demo3/src/ambience.wav -i demo3/src/foley.wav -filter_complex "[1:a]volume=0.8[a];[2:a]volume=1.8,volume=enable='between(t,37.2,37.4)':volume=0[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.95[out]" -map 0:v -map "[out]" -c:v copy -c:a aac -b:a 192k -movflags +faststart demo3/mixed.mp4
Move-Item -Force demo3/mixed.mp4 demo3/papercraft_forest_horror.mp4
```

The capture uses a local loopback server and headless Chrome; the scene imports the local three.js. The generated sheet and extracted PNGs are under `src/assets`. `render_foley.py` uses the skill's offline paper sound module; `render_ambience.py` synthesizes the wind and hit. The stills are extracted from the final video at 1, 8, 16, 25, 32 and 37.4 seconds. The scare overlay is one rendered frame.
