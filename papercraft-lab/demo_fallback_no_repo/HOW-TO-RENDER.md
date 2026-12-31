# Render the fallback film

Requires Node.js with global `fetch` and `WebSocket` (Node 22+), Google Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`, and ffmpeg on PATH. Run from the project root in PowerShell:

```powershell
New-Item -ItemType Directory -Force .cache/tmp,.cache/chrome,demo/frames | Out-Null
$env:TEMP="$PWD\.cache\tmp"; $env:TMP=$env:TEMP
node demo/src/render.cjs
ffmpeg -y -i demo/seasons.webm -an -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -r 30 -movflags +faststart demo/papercraft_seasons.mp4
```

The script uses a hidden headless Chrome instance, a temporary profile in `.cache/chrome`, and debugging port 9224. It records in real time for about 40 seconds and saves six PNGs. Change the Chrome path in `src/render.cjs` if necessary. The intermediate WebM may be removed after conversion. This is a self-contained Canvas approximation because the upstream repository could not be cloned; it does not use the upstream library or reproduce its 3D hinge system. Recording uses the browser clock and may drop frames on a slow machine; ffmpeg produces a constant 30 fps output.
