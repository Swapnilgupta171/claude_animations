# Render the film

From the workspace root in PowerShell, with the local `.venv`, Chrome and ffmpeg available:

```powershell
New-Item -ItemType Directory -Force .cache/tmp | Out-Null
$env:TEMP="$PWD\.cache\tmp"; $env:TMP=$env:TEMP; $env:TMPDIR=$env:TEMP
.\.venv\Scripts\python.exe -u repo/skills/papercraft/scripts/capture.py demo2/src 'papercraft_seasons_v2:timeline=40,30' --size reel --out .. --audio --verify-frames 4
```

The page loads local three.js and Papercraft libraries. The generated magenta sheet and extracted PNG cards are in `src/assets`; `scene.js` builds and animates the world. The scene uses the skill's offline felt-piano renderer and hinge sounds. The PNGs in `frames` are sampled from the finished film.

Image generation: built-in image tool; prompt requested isolated deer, fox, rabbit, owl, frog, goose, butterfly, moon, star and cloud as layered paper/felt on a flat magenta sheet. No image inputs. The extracted pieces are single rigid silhouettes, not independently jointed limbs; the sheet has some soft relief and no separate front and side views for every animal. Four detached raindrops were dropped by the extractor and the scene uses procedural rain instead.
