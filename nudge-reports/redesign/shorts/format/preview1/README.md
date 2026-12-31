# Short 1 preview: "Why IShowSpeed is everywhere you look"

`short1-preview.mp4` (1080x1920, 30 fps, about 47.7 s, -15 LUFS) and `sheet.jpg` (one timestamped frame per second).
Voice: the owner's ElevenLabs take, `shorts/voice/01-speed.mp3`.

## New voice take: the one step
Drop the new file at `shorts/voice/01-speed.mp3` (one mp3 for the whole Short, lines in script order), then run, in Git Bash from this folder:
```
export TMP=$PWD/tmp TEMP=$PWD/tmp PYTHONDONTWRITEBYTECODE=1
VO=/d/faceless-shorts-home/venv/Scripts/python.exe ; PW=/d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe
$VO src/retime.py              # voice -> assets/voice.wav + timeline.json (word times, mouth shapes, shot starts, emotion tags)
python src/shots_json.py       # timeline -> assets/shots.json (shot lengths, word-locked cues for motion and sound)
python src/ghosts.py           # mascot frames with the new lip sync (about 3.5 min, 5 processes)
$PW src/render.py all          # every video frame -> frames/ (about 80 s, 4 Chrome processes)
python src/mix.py              # music bed + SFX on the cues + voice, -15 LUFS, encode -> short1-preview.mp4 (about 1 min)
python src/sheet.py            # sheet.jpg, one frame per second
```
Nothing else needs editing: captions pop on each word's time, shots cut on the first word of their line, sounds and
actions sit on word cues, the mouth follows the visemes. `retime.py` prints each shot's length and flags any over 5 s.
Check stills before a full render: `$PW src/render.py 3.2 10.9 25.9` writes `tmp/s_NNNN.jpg`.

How the words are timed: local faster-whisper hears the take with word timestamps; its letters are matched to the
script's letters, so captions always use the script's spelling ("IShowSpeed", "Digiday", "MrBeast"), even when whisper
hears "eyeshows speed". Missed words are spread between neighbours, then each word start is moved onto the nearest
loudness rise. Whisper runs about 0.15 s early (`SHIFT` in retime.py); against hand-read times on the old Kokoro take,
the median word-start error after correction was 0.06 s. Emotion tags (`[whispers]`) are read from
`shorts/VOICE-SCRIPTS.md` into `timeline.json` "tags" for acting only; they never reach captions.
Old timings are kept in `tmp/timeline.before-retime.json` and `tmp/voice.before-retime.wav`.
`retime.py some.wav --test` writes only `tmp/timeline.test.json` (for comparing takes).

## Starting Short 2 (or any new one)
Copy this whole folder to `format/previewN/` (same depth, so the relative paths hold) and change only the per-Short parts:
| Per Short | File | What |
|---|---|---|
| Script lines and ids | `src/voice.py` `L` | id, exact script words (captions use these), respelling for the old Kokoro stand-in, speed |
| Voice file | `src/retime.py` `VOICE`, `SECTION` | e.g. `voice/02-oceanspray.mp3`, `## 02-oceanspray.mp3` |
| Which lines each shot carries | `src/retime.py` `SHOTS` | shot id -> line ids |
| Captions | `src/short.js` `SAY` | the line split into 1-3 word groups, `*` marks the yellow key word |
| Shots | the new storyboard's `src/shots.js` + `shots.json`; `src/shots_json.py` `BASE`, `CUES` | drawing per shot; cue = (word, offset) |
| Mascot acting | `src/ghosts.py` `S` | pose, look, brows, blinks per shot, timed by words |
| Sound | `src/mix.py` `CUES`, `bed()`, `OUT` | sound per cue; music arc around the turn |
| Photos | `photo/cutout.py` (one function per photo), `src/photo.js` `PHOTO.files`, `PHOTO.credit`, and per-shot placements | real people only as cut-outs, cards, posters |
| Preview-only drawing fixes | `src/patch_shots.py`, `src/patch_photos.py` | run on fresh copies of the storyboard's shots.js / scenes.js |
Reusable engine, no per-Short content: `src/draw.js`, `scenes.js` (copies of the approved look), `render.py`, `page.html`, `grid.py`, `sheet.py`, `photo/grid_view.py`, and the machinery in `retime.py`, `shots_json.py`, `mix.py`, `photo.js`.

## Photos (`photo/`)
`photo/cutout.py` makes paper-sticker cut-outs by hand-traced polygons (traced on `photo/grid_view.py` crops) or a colour
key on a plain wall: torn bottom edge cut above every logo, pin, flag and crest; bystanders outside the shape; a cream paper
border and ink line forgive the edges; background showing between curls is darkened. `check_*.jpg` are the full-size checks.
`src/photo.js` places them: clip tiles everywhere show the real face (one tile in eight uses the 2021 arcade photo),
s02 the photo rises out of the phone, s03 floats over the skyline with a LIVE tag, s10 a MrBeast poster drops in and pins
itself to the corner, s16 rides a spring out of the parcel, s17 sits on the big phone. Real faces are never animated
(no mouths, eyes or invented actions); the drawn streamer body was removed where it stood in for him. Every frame with a
photo carries its credit slip, top right (author, licence, "cut out"). Put the full credits in the video description:
see `shorts/photos/CREDITS.md`; the CC BY-SA photo (Chin Yu Chu) stays CC BY-SA in its edited form.

## Refreshing the drawings from the storyboard
`cp ../story1/src/shots.js ../story1/src/scenes.js src/ && python src/patch_shots.py && python src/patch_photos.py`
(patch_shots: neutral "SHHH" clipboard, founder's chair turned away so his face is never shown; patch_photos: photo placements).
Whisper model: `base.en` from `D:\cluade-animations\models` (small.en is used automatically if it is ever added there).
