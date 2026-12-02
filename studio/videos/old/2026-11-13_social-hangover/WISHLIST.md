# Wishlist

What this video needed but the engine could not do, and QA problems left after 2 fix rounds.

- QA: 0 problems on the first draft; no fix rounds were needed.
- **olive palette:** the scarf is tone-on-tone with the wall. Every palette does this (house style), and it read fine in the frames. Left as is.
- ~~**details:** the `clock` icon read as a plain cream disc.~~ Fixed 2026-11-13: the hands were invisible and are now drawn.
- ~~**voice-only cut:** `make.py` didn't build `*_voice-only.mp4`.~~ Added to `make.py` publish on 2026-11-13. It was made by hand: `mix.py` on a copy with `"music": "none"`, then ffmpeg muxed that track over the video. Worth adding as a `make.py` step.
- ~~**missing beat:** a sink / lie-down beat for "went silent for days" (S3).~~ Added 2026-11-13: `slump` (and the other body beats).
