# Comic Collage kit (alternative Shorts look; the default is Archive Wall since 2026-12-26)

Turns an approved Short into the torn-paper collage look, with calm, smooth motion (rule: `../../pipeline/STYLES.md`). It reads drawings, words and timing from `../format/<name>/` and changes nothing there.

| Do | Command (from this folder, Python = `D:\cluade-animations\papercraft-lab\.venv\Scripts\python.exe`) |
|---|---|
| Look at it | open `preview.html?r=short2` on the preview server |
| Pictures of every scene | `python kit/shots.py short2 _check/short2.jpg` |
| Pack mascot frames (Shorts 1 to 5 type) | `python kit/pack.py short2` |
| Get the sound mix (Shorts 6 to 8 type) | `python kit/sound.py short6` |
| Make the mp4 | `python kit/render.py short2 4` gives `reels/short2/short2-calm.mp4` (calm motion, the default). Shorts 1 to 5 type first need `python kit/pack.py short2 --30` |
| Old busy motion | add `?busy` to the page or `--busy` to the render; gives `short2.mp4` |
| Check the mp4 | `bash _check/verify.sh short2` |

- `reels/<name>/reel.js`: per-scene choices. `panel` shows the whole old scene as a torn panel, `box` crops it, `ol` outlines light writing, `keep` leaves big shapes in, `credit` adds a photo slip.
- `reels/<name>/mix.wav`, when there, is used instead of the Short's own mix. Short 3 uses its v2 mix.
- `posts/make.py` holds title, topic, caption and hashtags for each reel, and writes `posts/POSTS.md`.
- Short 1 uses the hand-made scenes from the approved sample; the rest are automatic.
