# competitor-intel · memory

- 2026-12-17: Folder created. Seeded with @psykeeu (7 reel links from the 2026-12-04 chat).
- Goal: watch a competitor's last 100 reels and build an Excel sheet explaining why the content works.
- Access: the user has a burner Instagram account. The user signs in to it themselves in the built-in browser pane. Claude never types the password.
- Next: pick the first competitor, then run the last-100 analysis.
- 2026-12-17 (window 1): Grids pulled for all 5 creators (105–111 reels each, views per reel) into reels/<h>/grid.json + profile.json. Background chain started: tools/watch_top.py (top 10 + seed reels: download, whisper, 4-frame sheet) then tools/fetch_meta.py (caption/likes/comments/date for every reel). Log: run_log.txt. Declined: warm-up scrolling and mass-liking on the burner account.
- Next: read link-in-bio pages (BOFU), read transcripts, write notes/<h>.md, then tools/build_xlsx.py.
- 2026-12-17: User approved transcribing ALL ~530 reels. tools/transcribe_all.py (download → whisper small → delete video, resumable, transcripts in reels/<h>/tx/) is queued to start once run_log.txt shows 5 "meta ok" lines. Log: run_log_all.txt. notes/psykeeu.md written (script template: judged behaviour → "Psychology says most people get this wrong" → wound → "Here's the surprising part" → self-respect reframe).
