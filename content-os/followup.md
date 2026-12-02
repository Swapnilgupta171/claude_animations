# Content OS: open questions for the owner

## Answered (now in the documents)
- Posted times: The Self-Sabotaging Empath 13 Nov 5:30 PM IST; The November Theory 13 Nov 11:30 PM IST; Why You Need Days Alone 14 Nov 9:00 AM IST; Stop Explaining 14 Nov 6:00 PM IST.
- Instagram: 2 reels a day, 9:00 AM and 6:00 PM IST.
- Felt Sense on YouTube: from 16 Nov 2026, 2 a day.
- Next Word: 2 Shorts a day and 2 long videos a week.
- Sources lines are never part of the caption.
- Scheduled and Posted tick boxes on both platforms; ticks update Next Word's status.json.
- Cross-posting: Felt Sense → YouTube only.
- One folder: a junction to D:\ytvideos, not a copy.
- The 100-day challenge is the home screen (Day 1 = 13 Nov 2026).

## Suggested by Claude, change if you disagree
1. **Felt Sense YouTube times: 6:30 AM and 6:30 PM IST** (8 PM and 8 AM in New York). A starting guess, since there are no YouTube numbers for this channel yet. Review after two weeks.
2. **Next Word long videos: Tuesday and Friday, 2:00 PM New York.** Tuesday was already the plan's day; Friday is the second.
3. **Next Word in the challenge:** 1 Short a day for 14–15 Nov (what was scheduled), 2 a day and 2 long videos a week from 16 Nov.

## Still open
1. **(Settled 15 Nov: read from the channel.) YouTube dates of S01–S05.** They come in from each status.json marked "not confirmed". Tick them in the app once it runs.
2. **The duplicate "Skinwalker Becomes Your Sister" draft** in YouTube Studio: delete it there; the OS cannot.
3. **Supply.** 2 long videos a week and 4 Shorts a day across both channels is far more than is rendered now (Next Word has 3 long videos ready or near ready). The app will show the gaps as empty slots and a runway warning; the making has to keep up.
4. **Shape of a warning (Job A).** `production.md` does not name the keys. The backend returns `{ level, code, message, items, at }`: `level` is `error`, `warn` or `info`; `message` is the full sentence; `items` is a list of item ids (empty for group warnings such as `empty_slot` and `runway`); `at` is an ISO time or null. Warnings are sorted errors first.
5. **Posted history and the warnings (Job A).** `quiet_hours`, `missing_file` and `off_slot` skip posts already `posted`, and `double_slot`, `gap` and `too_many` fire only if at least one post involved is not yet posted. Otherwise the real 11:30 PM post of 13 Nov would show as an error forever. Say if you want the literal rule instead.
6. **Covers of S01-S05 (Job B).** Their covers are `renders/<id>-cover.png`, a name `logic.md` 4.3 does not list (`cover.jpg`, `cover.png`, `thumbnail.*`). I followed the document, so those five show "no cover" and raise `no_cover` warnings. Adding `<id>-cover.png|jpg` in `renders/` to the adapter's list is a one-line change; say if you want it. **Done in Job D:** the adapter now also finds `renders/<folder>-cover.png|jpg`.
7. **Next Word `upload.md` has two shapes (Job B).** S06 onward and the long videos use `- **Title:**` bullets; S01-S05 use plain `**Title:**` lines with the description un-indented. The parser accepts both (bullet optional; the description ends at the next `- **` or column-0 `**` line).
8. **API audit and quota (Send to YouTube).** As far as I know, YouTube locks videos uploaded through `videos.insert` to Private when the Google Cloud project has not passed YouTube's API compliance audit (projects created after July 2020). If that applies, a video would stay Private even after its `publishAt` time. Test with one throwaway upload first, and apply for the audit if the video does not go public by itself. Also, an upload costs about 1,600 of the 10,000 free daily quota units, so roughly 6 uploads a day per Google project. 4 Shorts a day plus long videos is near that limit; the quota can be raised by request. **Claude's check (15 Nov, Google's own videos.insert page):** uploads now cost 1 unit in a separate "Video Uploads" bucket of 100 calls a day, so the quota is not a problem; and the page says videos uploaded from unverified API projects are *not* restricted to private. Third-party guides still say the opposite, so the first test upload in `youtube-setup.md` step 6 settles it.
9. **Public link form.** After an upload the link is stored as `https://youtu.be/<id>` for every video, Shorts included. Say if you prefer `youtube.com/shorts/<id>` for Shorts.
10. **When the owner changes the time during an upload.** The video goes public at the time it was uploaded with, so when the upload finishes the post's time is set to that time. A time edit made while the upload runs is overwritten.
11. **Skipped posts.** The send is refused for a post marked Skipped (unskip it first). "Upload again" (force) skips the already-scheduled check but not the 15-minute rule.
12. **Same Google account on both channels.** Connecting Felt Sense and Next Word to the same YouTube channel is not blocked; the channel name in the confirm dialog and in "YouTube accounts" is the only guard. Say if the app should refuse it.
13. **Running server.** The server started by the desktop shortcut keeps the old code until it is restarted (Stop OS, then OS).
14. **Sent back unchanged (move).** `videos.update` returns the status with read-only fields too (`uploadStatus`, `madeForKids`, and so on). I send every field back as the brief says. If YouTube ever rejects that, drop the read-only ones. Not tried against the real API.
15. **After "Yes, make it plain Private".** The post goes back to Planned but keeps its video id, so a later Schedule updates that same video's time instead of uploading a second copy. Say if you would rather have it forget the video.
16. **Same title on two videos.** A title that matches two YouTube videos is never matched by title (warning only); a video already matched by its id is still checked. The warnings from Check YouTube live in memory until the next check (the server start runs one).
17. **Thumbnail text.** `youtube-setup.md` "Good to know" still describes custom thumbnails for long videos; uploads no longer set any cover. Not edited (the brief allowed only the step 5 note).
18. **`by` values.** `production.md` section 6.1 lists `owner`, `sync`, `seed`, `write_back`. The store now also accepts `youtube` and refuses any other name.
19. **(Redesign 15 Nov) Restart and first look.** The running server keeps the old page and has no poster route until Stop OS / OS. The first open of Library makes ~20 frames with ffmpeg (two at a time), so posters fill in over a few seconds once; after that they come from `data/cache/posters/`.
20. **(Redesign) Which frame becomes the poster.** A video with no cover gets a frame about 20% in (between 0.5 and 4 s), picked by ffmpeg's `thumbnail` filter. If a Short opens on a black frame, add a cover file or say which second to use.
21. **(Redesign) Felt Sense YouTube lane is folded** in the calendar while its sending is switched off and nothing is lined up there. Press "Show the slots" (or the chevron) to plan Felt Sense Shorts by hand anyway; the choice is remembered.
22. **(YouTube numbers) First real run.** Nothing was fetched from YouTube in this session. After the restart the server fetches once at start (if Next Word is connected) and then checks hourly; at most 2 runs a day (IST), 6 hours apart. Only posted posts with a video id are read (Live videos Content OS uploaded or matched by Check YouTube). Say if you want likes/comments dropped, or a different limit.
23. **(YouTube numbers) Rows pile up.** Each run adds one row per live video (about 2 a day each), so the trend line has real points. Say if older rows should be thinned later.
24. **(Redesign) Words on the status control.** The card buttons read "Scheduled it" and "It's live" to fit narrow calendar cards; the full labels ("Mark scheduled", "Mark posted", "Mark live") are in the upload card and in the screen-reader labels. Say if you prefer other words.
25. **(2026-11-20, Sonnet) Skinwalker batch scheduled.** Asked: replace the old schedule with the new Shorts, starting at "today's 9:30", 3 Shorts a day, remove the long video. I took "9:30" as **9:30 PM IST** (9:30 AM had passed). Unscheduled on YouTube (now plain Private, `ready` here): S12 group-chat, S15 family-dog, long 003 wrapped-day. Uploaded and scheduled (all Private until publish): S19 Fri 20 Nov 9:30 PM IST (11:00 AM ET); S21 Sat 21 Nov 3:30 AM IST (5:00 PM ET); S22 Sat 21 Nov 9:30 AM IST (11:00 PM ET); S23 Sat 21 Nov 9:30 PM IST (11:00 AM ET). Check these:
    - **3 a day.** The config has only 2 short slots (11:00, 17:00 ET). I used your extra 9:30 AM IST (11:00 PM ET, a quiet hour for US viewers) on Sat only, so I did not change `config.json`. Add a third slot there if it should repeat; the app may show these as "off slot".
    - **Only 4 Shorts exist.** S20 is unrendered (bedroom framing problem, see the batch memory), so Sat has 3 and nothing is lined up after S23. Add S20 when it is rendered.
    - **Old videos.** S12, S15 and 003 are Private on YouTube with no date; they are `ready` again, so reschedule them later. S12 and S15 had slots today that already passed or would clash.
    - **Listen to all five** (S19-S23) before they go live: I cannot hear audio. S19 goes public in a few hours (9:30 PM IST today).
