# Creator funnel study · plan (started 2026-12-17)

## Goal (user's words, summarised)
For 5 creators whose content our audience relates to, learn:
- how their best reels work, and which of those suit our page. Their best reel is often a remake of another creator's reel.
- their funnel: top (reach), middle (trust / follow), bottom (the ask: link, product, YouTube, DMs).
- what problem they solve, and why people follow them.

Deliverable: `sheets/creator-funnels.xlsx`, with one worksheet per creator listing their last 100 reels, plus a Summary sheet.

## Creators
| Handle | Seed reel |
|---|---|
| @psykeeu | 7 links from 2026-12-04 |
| @quinlanwalther | DSnBIATjQGa |
| @hayleygracepoetry | DeoEmYPROCI |
| @drewbthecreator | DeKPcOHvubs |
| @rochelle.okoye | DgMAuJvM5uI |

## Method (built to save tokens)
1. **Grid pull (browser pane, burner account).** Open `/<handle>/reels/`, scroll at a normal pace, and read each tile's link and view count with one short DOM read per scroll. Save to `reels/<handle>/grid.json`. This is cheap: no screenshots.
2. **Profile pull.** Read the bio, link, highlights, pinned reels and follower count. Save to `reels/<handle>/profile.json`.
3. **Detail pull (local, no Claude tokens).** `tools/fetch_meta.py` runs yt-dlp on every reel for its caption, likes, comments and date, and adds them to `meta.json`.
4. **Watch the winners (local).** Download the top 10 by views per creator plus 3 average ones. Transcribe with faster-whisper (`small`, CPU) and grab 4 frames each. Claude reads only the transcripts and a contact sheet.
5. **Funnel read.** For each creator, look at the captions' CTAs (comment-keyword, "follow for", link in bio), the pinned reels, the highlights ("Start Here"), the bio link (YouTube, course, app) and the series names. Classify each reel as TOFU, MOFU or BOFU.
6. **Workbook.** `tools/build_xlsx.py` builds one sheet per creator with these columns: rank, link, date, views, likes, comments, views vs the creator's median, duration, hook (first line), topic, format, funnel stage, CTA, and why it works (top reels only). The Summary sheet covers each creator's problem solved, why people follow, their TOFU/MOFU/BOFU, the best hook patterns, and what suits our page.

## Windows (each about 5 h of Claude usage)
- **Window 1 (today, morning):** steps 1–2 for all 5 creators, then start step 3 in the background.
- **Window 2:** steps 4–5: read the transcripts and write each creator's funnel notes in `notes/<handle>.md`.
- **Window 3 (if needed):** step 6, a check pass, and the report for the user (who is back at 7 PM IST).

If a window runs out, the next one starts from `memory.md` (the last line says where we stopped).

## Not doing
- No "warm-up" scrolling or mass-liking with the burner account. Making an account act human to avoid Instagram's bot detection is something Claude won't do. The account is used only to view the 5 profiles at a normal pace.
- No vidIQ credits spent (memory: vidIQ is for keyword research only).
