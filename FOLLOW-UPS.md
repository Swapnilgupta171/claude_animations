# Follow-ups (2026-11-11)

Things left open from the session while you were out. Nothing below blocked the two videos.

## Needs your decision

1. **The ElevenLabs API key is still in your shell environment.** OpenMontage is deleted, so nothing uses the key now. Any tool that reads `ELEVENLABS_API_KEY` could still spend credits. Remove it from your environment variables if you don't need it.
2. **Male character look.** `man`, `boy` and `bearded` were rebuilt from your felt reference: layered tuft hair, mustache, collared shirt, soft face. See `animation_skills/faceless-shorts/styles/soft-papercut/kit-sheet.png`. If you want them closer to the reference (fuller, rounder hair; shorter neck), say what to change.
3. **Narrator voice for male-focused videos.** Both new videos use `af_heart`, the channel voice. For "Same Gift, Different Rules" a male narrator (`bm_fable` or `am_michael`) is a one-line change in `script.json`, followed by voice, words, mix and render (~8 min).

## Optional installs (skipped on purpose)

4. **Scrapling stealth browsers.** `research\.venv\Scripts\scrapling.exe install` downloads Playwright/Camoufox browsers (several hundred MB). Plain HTTP fetching works without them.
5. **Agent-Reach logins.** Not configured. `agent-reach login <site>` copies your Chrome session for that site, so use a secondary account if you do it. Public routes (Reddit, web, GitHub, YouTube subtitles) work without logins.

## Housekeeping

6. **Nothing is committed.** The lemo-opuscar git repo still has the uncommitted Soft Paper Cut and Papercut Diorama additions.
7. **The lemo-opuscar demo film is still "Rosy in the Cold".** The intuition-kit shorts are your own channel videos, not library demos.
8. **Rendered folders are large** (~90 MB master + ~50 MB share copy per video). Delete the `renders/*.mp4` masters you don't need.
