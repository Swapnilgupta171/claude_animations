# Lessons - ChatGPT/Codex bridge

Mistakes and what fixed them. Newest first. Claude reads this before sending jobs and adds a line
whenever a job fails, wastes time, or gives a result that had to be redone.

Format: `YYYY-MM-DD | what went wrong | fix / rule now`

- 2026-11-29 | Images were left on C: in `~/.codex/generated_images` (C: nearly full) | bridge now MOVES them into the job folder on D:
- 2026-11-29 | Codex image job reported "could not save test.png: permission denied" | don't ask Codex to save images; the bridge collects them itself
- 2026-11-29 | First job failed: `gpt-6.2-astra` not allowed on ChatGPT Plus (it is the default in `~/.codex/config.toml`) | bridge always passes `gpt-6.1-terra`; on a model error run `cx.py models`
- 2026-11-29 | Renaming a thread right after starting it failed (record still empty) | bridge names the thread after its first item completes

## Efficiency notes

- Several images in one style -> ONE job (or `send` follow-ups in the same thread); keeps the look consistent and reuses context.
- Recurring character -> pass the character board / an earlier frame with `--ref`.
- Ask for 9:16 in the prompt for Shorts/Reels (comes back 941x1672).
- One image costs well under 1% of the 5-hour Plus limit (two images with a reference: ~1%, about 1.5 min).
