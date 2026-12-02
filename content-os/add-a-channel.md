# Adding (or switching on) a channel

Content OS reads `config.json` at start. A channel or platform with `"active": false` stays in the file but is
switched off: it is not scanned, has no slots, no warnings, no challenge target, and its videos stay in the ledger
but are hidden. Setting it back to `true` (and restarting) brings everything back.

Switched off now (30 Nov 2026):
- `night-atlas`: quit. Its 2 videos stay in the ledger, hidden.
- `felt-sense` / platform `youtube` (Felt Sense YouTube Shorts): never started.
- `yt-new`: the placeholder for the next YouTube channel.

## Switching on the new YouTube channel (`yt-new`)

1. **Engine folder.** Make the channel's engine folder (on D:). Content OS only reads it.
2. **Adapter.** Pick how Content OS reads that folder:
   - `nextword`: one folder per video with a `status.json` (the ytvideos layout). Ticks write back to status.json
     when `write_back` is true.
   - `studio`: finished videos in `videos/new` and `videos/old` (plus `extra_shelves` for a flat `videos/` folder).
   - Anything else needs a small new adapter in `app/adapters/` (a coding job).
3. **Edit `config.json` → `channels.yt-new`:**
   - rename the key if you like (it becomes the id; video ids start with `id_prefix`, e.g. `yt:`),
   - `name`, `color`, `root` (the folder from step 1), `adapter`,
   - `platforms.youtube.slots` (times are in `tz`, New York now) and `ahead_target`,
   - `youtube_upload.enabled`: true only after the channel is connected (the YouTube button in the top bar),
   - remove the `note` line and set `"active": true`.
4. **Challenge.** Add its target(s) under `challenge.targets`, with `from` = the first posting day, e.g.
   `{ "channel": "yt-new", "platform": "youtube", "kind": "short", "per_day": 2, "from": "2026-12-15", "bonus": true }`.
   Leave out `"bonus": true` only if missing it should break the 100-day streak.
5. **Restart** Content OS (Stop OS, then OS). Kill every `python -m app.server` first if two are running.
6. **Connect YouTube** from the top bar (one sign-in per channel; the token lands in `data/youtube/<id>.json`).

## The 100-day challenge rule

A day is done when every target **without** `"bonus": true` is met. Today that is only the Felt Sense main reel
(1 a day). Trials (4 a day) and Next Word (2 Shorts a day, 2 long a week) are bonus: they show on the day but never
break the streak.
