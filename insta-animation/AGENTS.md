# Felt Sense production

> **Canvas trial, 2026-12-20 to 2027-01-19.** New Felt Sense reels use the canvas source from the Codex handoff. Start at `D:\Felt-Sense-Designs\2026-12-19\outputs\Production\CLAUDE.md` and its `00-Start-here.md`. Batches go in `D:\Felt-Sense-Designs\Batches\YYYY-MM-DD\`. Locked choices, including the end sound, are in [decisions](../felt-sense-growth/decisions.md). Everything below is for revivals and reels made before the trial, and is the fallback if the trial is dropped on 2027-01-19.

Before the trial, new Felt Sense reels used [engine-lab](engine-lab/), [projects](projects/) for work in progress and [videos](videos/) for packaged reels. Open the named project's own files.

| Task | First stop |
|---|---|
| Write or revise a script | [Current script rules](SCRIPT-RULES.md) and the project's `script.json`. From this folder, check with `python engine-lab/tools/lint.py "<absolute project folder>" --script`. Preserve the recorded method for older reels. |
| Plan visuals or troubleshoot a scene | The project's `scenes.json` and the [scene catalog](engine-lab/catalog.json). Use the [concept pilot](CONCEPT-STAGE.md) for concept work. |
| Review Wren or design plates | [Design lab](design-lab/README.md), then the chosen designer's notes and review folder. The owner selects what goes into the live engine. |
| Pick a series or apply a locked visual decision | [Series](../felt-sense-growth/SERIES.md) or [locked decisions](../felt-sense-growth/decisions.md) |
| Find an export, check a posting slot or send it to the phone | [Packaged reels](videos/), [Content OS](../content-os/AGENTS.md) or [Telegram](../content-os/TELEGRAM.md) |
| Trace why a production rule changed | [Felt Sense changes log](../FELT-SENSE-CHANGES_LOG.md) |

The [engine guide](engine-lab/MAKE-A-VIDEO.md) includes inherited studio paths. The current `new.py` and the publish step of `make.py` also calculate destinations at the workspace root. Check output paths against the intended project or video folder before using either step. The first `studio/` engine is frozen.
