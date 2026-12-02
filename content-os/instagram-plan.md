# Instagram in Content OS: build plan (instagram-plan.md)

Written 2026-11-20 by Claude (Opus) for the coding agents. The owner starts each job by hand and pastes its brief. The owner's setup steps are in `instagram-setup.md`.

**Goal:** Felt Sense's Instagram numbers come into Content OS by themselves (week 1, Job IG-A). Then reels can be posted from Content OS as trial or main posts (week 2, Job IG-B). An optional bridge feeds the numbers into Reel Lab (Job IG-C).

**Timeline:** IG-A between Sat 21 and Thu 26 Nov, so numbers flow when the Reel Lab strategy starts on **Fri 27 Nov**. IG-B the week after, once IG-A has run cleanly for a few days. The FS-001 trials (27-29 Nov) are posted by hand either way.

> **Status 2026-11-21: Job IG-A is BUILT (by Claude Opus, at the owner's request) and running.** It differs from §2-§3 below, after a live test of the owner's real token:
> - The token is a **never-expiring system-user token** from "API setup with Unified login" (a configuration made from Meta's template plus `instagram_manage_insights`). It works only on **https://graph.facebook.com/v24.0**, not graph.instagram.com, and needs `instagram_api.ig_user_id` (17841440022996315) in config. There's no refresh code because it doesn't expire.
> - **Trial reels ARE returned** by `/{ig}/media`. `is_shared_to_feed` is **false for a trial** and true for a main post, so matching picks the platform from it. A trial that turns `true` later was shared to the profile, so the main post is ticked as "graduated".
> - Reel metrics that work: views, reach, likes, comments, saved, shares, total_interactions, ig_reels_avg_watch_time (ms), ig_reels_video_view_total_time. `follows` and `profile_visits` are **not** supported for reels.
> - Code: `app/igstats.py` (token import, matching, runner), wired into `/api/stats/status` and `/api/stats/refresh`, plus `GET /api/instagram/unmatched` and a background loop (2 a day, 6 h apart; manual refresh every 10 min or more). Tests: `tests/test_igstats.py` (10). UI: the Posted view shows "from Instagram", has IG main / IG trial filters, and the refresh line shows the Instagram status.
> - Not built from §3: connect/disconnect UI (the token comes from `data/instagram/felt-sense-token.txt`, which is imported and deleted), the manual link UI (unmatched reels only show as a count), and the follower-growth display (rows are saved in `data/cache/ig-account.json`).
> - Publishing quota checked: 100 per 24 h. **IG-B (posting) is next**, using the same token and host.

---

## 1. Rules for every agent (same as `plan.md` §2, plus these)
1. Read `prd.md`, `logic.md`, `production.md`, then this file. Model the code on `app/youtube.py` (token storage, `http_request` seam) and `app/ytstats.py` (runner, run limits, loop).
2. Work only inside `D:\cluade-animations\content-os`. Never touch `studio/`, `ytvideos/` or `reel-lab/`, **except** Job IG-C, which runs `lab.py` and never edits Reel Lab files directly.
3. **Official API only:** `https://graph.instagram.com` (Instagram API with Instagram Login) and `https://rupload.facebook.com` (IG-B upload). No scraping, no browser automation, no unofficial endpoints, no instagram.com HTML.
4. **Standard library only** for HTTP (`urllib`), as in `youtube.py`. No new dependencies.
5. All network calls go through one module-level `http_request(method, url, headers=None, data=None, timeout=...)`, so tests replace it. **No test makes a real network call.**
6. **The token is a secret.** Never log it, never return it in an API response, never write it into `ledger.json`, `log.jsonl` or `server.log`. Mask it in errors. Store it only in `data/instagram/<channel>.json`.
7. Pin the Graph API version in one constant (`API_VERSION = "v24.0"` or the newest version listed in Meta's changelog when you build). Read Meta's current docs for every endpoint below before coding. Where the docs disagree with this file, follow the docs and note it in your report.
8. Every existing test keeps passing (today: 256 pass, 2 known failures `test_ready_no_slot_per_channel` and `test_empty_slot_grouped_per_platform`). Add tests for everything new.
9. When done: add one dated line to `memory.md`, and report what you built, what you couldn't verify, and the exact steps the owner must test.

## 2. Shared facts (checked 2026-11-20; re-check the live docs)
- **Auth:** the owner generates a long-lived **Instagram User access token** in the App Dashboard (`instagram-setup.md` Step 3). It's valid for 60 days. Refresh with `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=<token>`. The token must be at least 24 h old and not expired; each refresh gives 60 days more. No app secret is needed for refresh, so **we don't store the app secret**. There is no OAuth redirect flow in this plan: Meta wants HTTPS redirect URIs, and the dashboard token avoids that.
- **Who am I:** `GET /me?fields=user_id,username,account_type,followers_count,media_count`.
- **Media list:** `GET /me/media?fields=id,caption,media_type,media_product_type,timestamp,permalink,thumbnail_url&limit=50`, then follow `paging.next`.
- **Reel insights:** `GET /<media-id>/insights?metric=views,reach,likes,comments,saved,shares,total_interactions,ig_reels_avg_watch_time,ig_reels_video_view_total_time`.
  - `ig_reels_avg_watch_time` and `ig_reels_video_view_total_time` come back in **milliseconds** (third-party docs say so; confirm against a live reply).
  - `impressions`/`plays` are deprecated; `views` replaces them.
  - If Meta rejects one metric for a media item, retry once without that metric rather than failing the whole item.
  - `follows` / `profile_visits` may be available for reels. Request them in a separate call and ignore the error if they're not.
- **Not available through the API:** skip rate, the retention curve, audience split. Those stay manual (screenshots → Reel Lab).
- **Trial reels:** publishing has supported them since Meta's 3 Dec 2025 changelog ("Supporting Trial Reels in the Content Publishing API") via `trial_params: {"graduation_strategy": "MANUAL" | "SS_PERFORMANCE"}` on a REELS container. **Graduation (share to followers) is not in the API**; it's done in the app. **Unknown until tested:** whether trial reels appear in `/me/media` and can be read with `/insights`. IG-A must handle both answers (see §3.4).
- **Limits:** about 200 calls per hour per account for reads; 100 API-published posts per 24 h (`GET /<ig-user-id>/content_publishing_limit`). A stats run for about 60 reels is about 1 + 60-120 calls, well inside the limit.

---

## 3. Job IG-A: Instagram numbers (week 1)

### 3.1 Config
Add a channel-level block to `felt-sense` in `config.json` (not inside a platform, because the trial and main posts share one Instagram account):
```json
"instagram_api": { "enabled": true, "stats_per_day": 2, "stats_gap_hours": 6, "fetch_days": 90 }
```
- `store.py` validation: `enabled` is a bool; the numbers are positive ints. A channel without the block has no Instagram features.
- `fetch_days`: only media from the last N days get insights calls.

### 3.2 Token store: new `app/instagram.py`
- `data/instagram/<channel>.json` = `{token, user_id, username, account_type, connected_at, expires_at, refreshed_at}`. File permissions as for the YouTube tokens.
- `connect(channel, token)`: call `/me`. On success, save the token with `expires_at = now + 60 days` and return `{username, account_type}`. On failure, return the API's error message with the token masked.
- **Import file:** if `data/instagram/<channel>-token.txt` exists at start-up, `connect` with it, then delete the file (the owner may set up before the feature exists).
- `refresh_if_due(channel)`: if the token is older than 24 h and less than 10 days from expiry → refresh. Runs at start-up and in the stats loop. A failed refresh shows the warning "Instagram token expires on <date>: reconnect (instagram-setup.md Step 3)".
- `disconnect(channel)`: delete the file.
- `status(channel)`: `{connected, username, expires_at, days_left, last_run, next_run, problem}`.

### 3.3 Stats runner: new `app/igstats.py` (copy the shape of `ytstats.py`)
- At most `stats_per_day` runs per IST calendar day, at least `stats_gap_hours` apart. Runs are recorded in `data/cache/ig-stats-runs.json`. **Refresh now** ignores the limit but still waits at least 10 minutes between runs.
- One run:
  1. `refresh_if_due`.
  2. `/me` → append `{taken_at, followers_count, media_count}` to `data/cache/ig-account.json`, at most one row per run. This is for a follower-growth line later.
  3. List media from the last `fetch_days` days.
  4. **Match** each media item to a ledger post (§3.4). Store the link on the post as `post["instagram"] = {"media_id", "permalink", "matched_by", "matched_at"}`, in the same style as `post["youtube"]`.
  5. For each matched post with status `posted`: fetch insights and append one stats row via `model.add_stats(..., by="instagram")`:
     `views ← views`, `likes`, `comments`, `saves ← saved`, `shares`, `avg_watch_s ← ig_reels_avg_watch_time / 1000` (1 decimal), `follows` if present, plus the new keys `reach` and `total_watch_s`. Add both new keys to `model.STATS_KEYS`; the stats POST accepts them too.
  6. Unmatched media → `data/cache/ig-unmatched.json` (id, timestamp, caption's first 80 characters, permalink), shown in the UI (§3.5).
- A post that was matched before is never re-matched automatically. The owner can change or clear a link.
- `run()` returns `{fetched, matched_new, unmatched, errors}` and writes one line to `log.jsonl` (no token).

### 3.4 Matching rules (`app/igmatch.py`, pure functions, heavily tested)
For each media item (newest first), candidates = Felt Sense posts on `instagram` **or** `instagram_trial` with status `posted` (or `scheduled`/`planned` within ±2 h of the media timestamp), and no `post.instagram.media_id` yet.
1. **Exact:** a post already holding this `media_id` → keep it.
2. **Time + caption:** same IST calendar day as `posted_at`/`at`, **and** the caption's first line matches the item title or the first line of its `caption.txt` (lowercase, letters and digits only, the first 40 characters compared, or a similarity ratio ≥ 0.8 with `difflib`). If several match, take the one with the closest time.
3. **Time only:** the post's `at` within ±20 min of the media timestamp, and exactly one candidate → match with `matched_by: "time"` (flagged for review in the UI).
4. Otherwise → unmatched.
- **Platform:** a media item matched to an `instagram_trial` post stays there. If the app shows the item on the grid later (shared to profile), that's the same media item: do **not** create a second link. Reel Lab's "share to profile" is recorded by the owner ticking the main post.
- **If trial reels don't appear in `/me/media` at all:** show one line in the Instagram panel: "Trial reels aren't returned by Instagram's API, so record their numbers by hand (Reel Lab)." Matching just never sees them.

### 3.5 Server and UI
- `GET /api/instagram/status` → status per channel (never the token).
- `POST /api/instagram/connect` `{channel, token}` → connect. The token arrives only in this POST body.
- `POST /api/instagram/disconnect` `{channel}`.
- `POST /api/instagram/refresh` → run stats now (respecting the 10-minute guard).
- `GET /api/instagram/unmatched` and `POST /api/instagram/link` `{media_id, item_id, platform}` / `{item_id, platform, clear: true}` → manual link or unlink.
- **Top bar:** an **Instagram** button next to **YouTube**, opening **Instagram accounts**: connection, `@username`, days until the token expires, last and next run, **Fetch numbers now**, **Connect / Reconnect / Disconnect**, and the unmatched list with a "link to…" picker (posts of the same day first).
- **Post card (`instagram`, `instagram_trial`):** stats rows marked "from Instagram". If `post.instagram.permalink` exists, show an **Open on Instagram** link. A small "matched by time, check" badge appears when `matched_by == "time"`.
- **Warnings** (logic.md warnings list): `ig_token_expiring` (≤ 10 days left), `ig_disconnected` (enabled but no token), `ig_unmatched` (≥ 1 unmatched media in the last 7 days).
- The server starts the runner loop in a thread exactly like `ytstats` (checks hourly, runs when allowed).

### 3.6 Tests (all offline; `http_request` replaced)
- Token: connect ok, bad token, import file deleted after import, refresh due and not due (under 24 h old, more than 10 days left), refresh failure → warning, token never in responses or logs (assert across all API replies and `log.jsonl`).
- Runner: twice a day plus the gap, the 10-minute guard, paging across 2 pages, one metric rejected → retried without it, ms → s conversion, unknown fields ignored.
- Matching: exact, caption + day, time-only, two candidates on one day (closest time wins), never re-matched, manual link and unlink, trial vs main platform.
- Config validation for `instagram_api`.

### 3.7 Done when
- With a fake API, `Fetch numbers now` links the 18 Felt Sense posts already in the ledger (13-20 Nov) where the fake media match, and adds one stats row each.
- **Owner check:** after `instagram-setup.md` Steps 3-5, a real fetch shows real numbers on at least 5 posted reels. The owner tells Claude whether trial reels appear, and `memory.md` records the answer.

---

## 4. Job IG-B: posting from Content OS (week 2, after IG-A has worked for 3 days)

### 4.1 What it does
A **Send to Instagram** button on `instagram_trial` and `instagram` posts of Felt Sense items (like **Send to YouTube**). It uploads the local `.mp4`, makes a container, waits until Instagram has processed it, and publishes it, either **now** or **at the post's slot time** while Content OS is running.

### 4.2 API sequence (check each call in the live docs)
1. `POST /<ig-user-id>/media` with `media_type=REELS`, `upload_type=resumable`, `caption=<caption.txt body>`, `share_to_feed=true`, `thumb_offset=<cover_t × 1000 from the video's script.json, default 2000>`, and for trial posts `trial_params={"graduation_strategy":"MANUAL"}` (the owner can choose `SS_PERFORMANCE` per post: "share to followers automatically if it does well"). The reply holds the container `id` and an upload `uri`.
2. Upload the file: `POST <uri>` (rupload.facebook.com) with headers `Authorization: OAuth <token>`, `offset: 0`, `file_size: <bytes>`, and the raw bytes as the body. For files over about 50 MB, use chunks with `offset`. Use a long timeout. **No public URL or hosting is needed.**
3. Poll `GET /<container-id>?fields=status_code,status` every 10 s, for up to 10 min, until `FINISHED` (`ERROR` or `EXPIRED` → fail with Meta's message).
4. `POST /<ig-user-id>/media_publish` with `creation_id=<container-id>` → the media id.
5. `GET /<media-id>?fields=permalink` → save `post.instagram = {media_id, permalink, published_by: "content-os", published_at}`. Tick the post `posted` at the real publish time.
- Before step 1: `GET content_publishing_limit` must show quota left.
- **Which file:** `source.video` (the main mp4 with our own music, as the current Instagram checklist says). The API can't add a trending sound; say so in the confirm box.

### 4.3 Publishing at a time
- Instagram's API has no "publish later". A post can be set to **Auto-post at its time**: status `scheduled`, `post.instagram.auto = true`.
- A publisher loop (every minute) publishes auto posts whose `at` ≤ now and ≥ now − 30 min. Start the upload about 15 minutes early so processing finishes by the slot; publish at the slot.
- **More than 30 minutes late** (PC was off) → don't publish. Show the warning `ig_missed_slot` ("Missed 08:00 trial for FS-001A1: post now or pick a new time").
- Never publish a post twice. Lock per post, and before publishing again check that `post.instagram.media_id` is empty.
- Respect `max_per_day` and `min_gap_hours` of the platform. Refuse with a clear sentence instead of breaking a rule.

### 4.4 Main posts (Reel Lab winners)
- A main post of a winner is the **same media** as its trial: the owner does "share to profile" in the app. So **Send to Instagram is hidden** on an `instagram` post when that item's `instagram_trial` post is `posted`. The card says instead: "Winner: open the trial on Instagram → Share to profile, then tick Posted". Use the trial's permalink as the link.
- Revivals are new re-cut items and post normally with `share_to_feed=true`, no trial params.

### 4.5 Tests and done
- Offline tests for the whole sequence: resumable upload headers, polling until FINISHED/ERROR, publish, permalink saved, the quota check, the auto-post window (on time, late under 30 min, missed), the double-publish lock, trial_params present only on trial posts, button hidden for a graduated winner.
- **Owner check:** one real trial reel at a harmless slot. Confirm in the Instagram app that it's a trial reel, the caption is right, the cover frame is acceptable, and it went out at the right time.

---

## 5. Job IG-C (optional, after IG-A): numbers into Reel Lab
- After each IG stats run, for every `instagram_trial` post whose video folder name contains a Reel Lab variant id (`fs-001a1` → `FS-001A1`) and whose trial is 24 h or 72 h old (±6 h), run:
  `python %USERPROFILE%\.claude\skills\reel-lab\lab.py record felt-sense FS-001A1 --at 72h --views … --watch … --len <duration_s> --share <shares/views×100> --save <saves/views×100> --like <likes/views×100> --follows …`
  Leave out `--skip`, which the API doesn't give. Reel Lab's score works without it, and the owner can add it from a screenshot.
- Record each call in `log.jsonl`. Never run it twice for the same variant and window.
- This is the only place Content OS calls Reel Lab. Turn it on with `"reel_lab": {"enabled": true, "page": "felt-sense"}` in the channel config.

## 6. Suggested models
IG-A and IG-C: Sonnet (plumbing, close to `ytstats.py`). IG-B: Sonnet, then a review pass by Opus before the first real post, because it's the only job that publishes.
