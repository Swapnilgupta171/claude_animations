# Lessons - ChatGPT/Codex bridge

Mistakes and what fixed them. Newest first. Claude reads this before sending jobs and adds a line
whenever a job fails, wastes time, or gives a result that had to be redone.

Format: `YYYY-MM-DD | what went wrong | fix / rule now`

- 2026-12-27 | 10-image job on the free plan (`gpt-6-luna`) made nothing: "the built-in image generation tool isn't available in this session" (job still exits 0 with DONE) | no images through the bridge on the free plan: plan other art, or the owner makes them by hand in ChatGPT
- 2026-12-24 | every job failed at once: `gpt-6.1-terra` 'not supported when using Codex with a ChatGPT account' (the plan now reads "free", the Plus month is over) | on the free plan only `gpt-6-luna` and `gpt-5.6-luna` are listed: pass `--model gpt-6-luna`; check planType with `cx.py limits` before a batch
- 2026-12-18 | `--model gpt-6.3-astra` failed at once: "not supported when using Codex with a ChatGPT account" (model_not_in_accessible_catalog) | 6.3 Astra is not reachable through the bridge on Plus; best Astra via the bridge = gpt-6-astra. Re-test when `cx.py models` lists it
- 2026-12-13 | A `send` follow-up ran on gpt-6.1-terra although the thread was started on gpt-6-astra: send does not keep the thread's model | always pass `--model` (and `--effort`) on every `send`, not just on `run`
- 2026-12-13 | Codex (gpt-6-astra) stopped a whole build job because `py -3.14` (a WindowsApps alias) cannot run in its sandbox; the brief said "stop instead of substituting" | give the full interpreter path `C:/Users/Lenovo/AppData/Local/Python/pythoncore-3.14-64/python.exe`, and say which substitutions are fine (tools/paths) vs not (facts/assets). gpt-6.2-astra is still not on Plus; gpt-6-astra works
- 2026-12-07 | (worked) 8 YouTube thumbnail plates in 3 parallel jobs (3+3+2), all usable first time, ~1% of the 5h limit | ask for 'Landscape 3:2 (1536x1024)', 'keep top/bottom 80 px plain (cropped to 16:9)', 'top-left EMPTY for a headline', 'no text/letters/logos'; empty stamp frames and blank tags come back clean, so we add the words ourselves. Objects still start at ~29% of the width, so keep headlines under ~520 px wide at 1920
- 2026-12-07 | "Generic paper banknotes" came back rainbow-coloured (toy-money look), one redo needed | name the colour for money props ("same muted grey-green and cream like classic US paper money, not rainbow")
- 2026-12-07 | (worked) 16 transparent cut-out props in 3 parallel jobs, all real RGBA alpha, ~4 min each, ~3% of the 5h limit total | keep using "TRANSPARENT background (transparent background PNG, isolated object, no backdrop, no floor)" + "fully in frame, generous margin"; for a phone with an empty screen say "screen opaque black, NOT transparent"
- 2026-12-04 | Long multi-file job (6 decodes + template) stopped after 1 file and replied "remaining unfinished" | say "do not end your turn until all N files exist; check with a listing" in the prompt; if it stops, `send` the same thread to continue
- 2026-12-04 | Codex sandbox has NO network: `git clone` of a GitHub repo failed and Codex quietly built a fallback instead of using the real tool | clone/download repos on the Claude side into `--cwd` first, tell Codex the network is off, and tell it to stop and report rather than substitute
- 2026-11-29 | Images were left on C: in `~/.codex/generated_images` (C: nearly full) | bridge now MOVES them into the job folder on D:
- 2026-11-29 | Codex image job reported "could not save test.png: permission denied" | don't ask Codex to save images; the bridge collects them itself
- 2026-11-29 | First job failed: `gpt-6.2-astra` not allowed on ChatGPT Plus (it is the default in `~/.codex/config.toml`) | bridge always passes `gpt-6.1-terra`; on a model error run `cx.py models`
- 2026-11-29 | Renaming a thread right after starting it failed (record still empty) | bridge names the thread after its first item completes

## Efficiency notes

- Several images in one style -> ONE job (or `send` follow-ups in the same thread); keeps the look consistent and reuses context.
- Recurring character -> pass the character board / an earlier frame with `--ref`.
- Ask for 9:16 in the prompt for Shorts/Reels (comes back 941x1672).
- One image costs well under 1% of the 5-hour Plus limit (two images with a reference: ~1%, about 1.5 min).
