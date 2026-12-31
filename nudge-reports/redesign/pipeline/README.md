# Nudge Reports production pipeline

Start here for any video. Saved 2026-12-23. Paths below are inside `nudge-reports/redesign/` unless they start with a drive letter.

| Open | For |
|---|---|
| [VIDEOS.md](VIDEOS.md) | Every video: status, files, what is next |
| [STYLES.md](STYLES.md) | The looks, colours, type, motion, sound |
| [MASCOT.md](MASCOT.md) | Nudge: art, rig, costumes, sizes |
| `kit/` | A frozen copy of the approved styles, mascot and engine code |
| `../CHANNEL-DIRECTION.md` | The permanent direction: theme, audience, tone |

## Stages for every video

| # | Stage | Output | Gate |
|---|---|---|---|
| 1 | Topic | a row in `VIDEOS.md` | owner agrees |
| 2 | Sources | `research/...` notes, outlet and date for each claim | no source, no claim |
| 3 | Script | `shorts/SCRIPTS.md` or `script/`, each line tagged with its source | owner reads it first |
| 4 | Voice | one wav per line + `voice.json` (word times, mouth shapes) | stand-in is Kokoro `am_fenrir`; final is ElevenLabs |
| 5 | Build | the video's own folder, browser preview | |
| 6 | Owner review | timed notes and frame marks in the review page | **no render before the owner confirms** |
| 7 | Render | 1080x1920 (Short) or 1920x1080 (long), 30 fps, -15 LUFS | check peaks and watch it once |
| 8 | Post text | title, description with sources, pinned comment, hashtags (5 at most on Instagram) | `shorts/POSTS.md`, `profile/PROFILE.md` |
| 9 | Posted | date in `VIDEOS.md` | the owner posts; agents never publish |

## Starting a new Short

**Default look (Archive Wall with Nudge):** follow section 9 of `D:\cluade-animations\nudge-reports\research\animated-doc-style\doc-nudge\STYLE-GUIDE.md`. The steps below are for the cartoon and Comic Collage looks.

1. Make `shorts/format/short<N>/` with `preview.html`, `review/` and `src/` copied from `kit/shorts-look/`.
2. Write `src/lines.py` (the script) and `src/shots.js` (one drawing per line). The copies in the kit are Short 6's, as the example.
3. Voice: `src/voice.py` with `D:/faceless-shorts-home/venv/Scripts/python.exe`. Mascot sprites: `python -B src/sprites.py`.
4. Preview: `python D:\cluade-animations\studio\editkit\preview\serve.py` (port 8800), then `.../short<N>/review/`.
5. Stills and sound check: `src/capture.py` with `D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe`.

The kit copies are for safekeeping. They use relative paths and have not been run from inside `kit/`.

## Gaps to close

- **No video render step yet for the newer preview engine** (Shorts 6 to 8, AI-women) **or for the long video.** Shorts 1 to 5 use the older engine (`kit/shorts-render/`), which does render mp4.
- **ElevenLabs API key** is not set up. It goes in `D:\cluade-animations\research\.env`; never paste or print it.
- **Music** is not chosen; previews use a bed made in code. **SFX** are the CC0 Wyzowl kit at `D:\cluade-animations\studio\sfx\wyzowl`.
- **Backup:** `redesign/` is not in git.

## Rules

Preview first. Never delete or overwrite the owner's files. Everything on D:. Downloads need the owner's OK. US and Canadian references; no price or cost breakdowns. Allegations are called allegations.
