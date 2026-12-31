# Preview Desk

Watch any video from the three channels, look at its picture and sound layers one by one, and say what should change.

Start it by double-clicking `start.bat`, or run `python preview-desk/desk.py` and open http://127.0.0.1:8777. It only runs on this computer.

## Asking for a change

1. Pick a video and pause where something is wrong.
2. Click the picture to point, drag to draw a box, press **Draw** to sketch, or click a clip in the layers below. For a stretch of time, drag along the ruler.
3. Write what should change in plain words. If the layer has values (caption text, music level, zoom), type the new one next to it.
4. Press **Send**, and paste the copied line into a Claude Code chat.
5. Each change turns green when it is done. Check it, then press **Approve** or **Not right yet**. Once a new version is rendered, **Show before** switches between the two.

## Layers

- **Finished video** is the real file. **Live layers** draws the project files now, so each picture layer can be hidden. It can be newer than the finished file.
- **Mute**, **Solo** and the level sliders work on voice, music and effects. "Ask for this" turns a level you like into a change.
- Videos over two minutes separate their sound only when you press the button (under a minute).

| Channel | Live layers | Separate sound |
|---|---|---|
| Felt Sense (canvas and lab engines) | yes | yes |
| Next Word Shorts with a `short.json`, long videos | yes | yes |
| Other Next Word Shorts (S41 to S45, S50) | no | voice only |
| Nudge Reports, Archive Wall and proof reels | yes | yes |
| Nudge Reports, collage reels | no | no |

## For agents

Work from `data/handover/<video>/CHANGES.md`; it explains itself. Commands:

```
python preview-desk/desk.py list
python preview-desk/desk.py show  "<video key>"
python preview-desk/desk.py fixed "<video key>" <number> "<what changed>"
python preview-desk/desk.py ask   "<video key>" <number> "<question>"
```

The desk only reads production folders. Everything it writes is in `preview-desk/data/` (not in git): notes, marked pictures, handovers and a sound cache capped at 600 MB.

`desk/adapters.py` turns each engine's files into layers, `desk/live.py` adds layer switches to the engines' own pages in memory, `desk/stems.py` runs each engine's own mixer to get separate sound, `desk/notes.py` holds the changes, `web/` is the page. A new engine or reel format needs a new adapter.
