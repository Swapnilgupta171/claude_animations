# Content OS: product requirements (prd.md)

> Read order for any agent: `plan.md` → this file → `logic.md` → `production.md` → `userexperience.md` → `direction.md`.
> If two files disagree, the more specific one wins: `logic.md` for behaviour, `production.md` for names and shapes, `userexperience.md` for screens, `direction.md` for looks. Anything none of them covers goes in `followup.md` as a question. Do not guess.

## 1. What it is
A local app on the owner's Windows PC that is the one place to see and run all publishing:
- every finished video from both video engines,
- what is ready, planned, scheduled and posted, on each platform,
- the exact file, cover and text to upload,
- a calendar,
- a 100-day posting challenge as the home screen.

The owner uploads by hand from the PC. The OS prepares and tracks; it never uploads.

## 2. Who and what
| Channel | Made in | Platforms | Content |
|---|---|---|---|
| **Felt Sense** | `D:\cluade-animations\studio` (the "studio engine") | Instagram reels, and from 16 Nov 2026 the same reels on YouTube Shorts | empath / intuition reels, 20–60 s |
| **Next Word** | `D:\ytvideos` (reached as `D:\cluade-animations\ytvideos`) | YouTube Shorts and long videos | tech rules-horror |

One owner, one PC, no other users.

## 3. The problem
- Publishing state lives in four places (two calendar documents, YouTube Studio, the owner's memory) and they have drifted apart.
- Each upload means hunting for the file, the cover and the caption.
- Nothing shows at a glance whether today's posts are done, or whether the coming days are filled.

## 4. Locked decisions (the owner, 15 Nov 2026)
| Topic | Decision |
|---|---|
| Uploading | By hand, from the PC. No automatic uploading, ever, in this build. |
| Instagram (Felt Sense) | 2 reels a day: **9:00 AM IST** and **6:00 PM IST**. Nothing between 11 PM and 7 AM IST. |
| YouTube (Felt Sense) | Cross-post every reel as a Short. 2 a day from **16 Nov 2026**: **6:30 AM IST** and **6:30 PM IST** (a starting suggestion: 8 PM and 8 AM in New York; review after two weeks of numbers). |
| YouTube Shorts (Next Word) | 2 a day: **11:00 AM** and **5:00 PM New York time**. |
| YouTube long (Next Word) | 2 a week: **Tuesday and Friday, 2:00 PM New York time**. |
| Cross-posting | Felt Sense → YouTube only. Next Word never goes to Instagram. |
| Captions | The `Sources:` lines in caption.txt are never part of what is copied. |
| Status | Every post has a **Scheduled** tick box and a **Posted** tick box, on both platforms. |
| Next Word status file | Ticking Scheduled or Posted on a Next Word video updates that video's `status.json`. Nothing else in either engine is ever written. |
| One folder | Everything is reached under `D:\cluade-animations`. `D:\ytvideos` is linked in with a directory junction, not copied. |
| 100 days | Day 1 = Fri 13 Nov 2026. Day 100 = Sat 20 Feb 2027. It is the home screen. |

## 5. Features
| ID | Feature | Must do |
|---|---|---|
| F1 | **Sync** | Find every finished video in both engines; add new ones; refresh titles and files; never lose what the owner has set. |
| F2 | **Ledger** | One file with every video and, per platform, its status, time, link, notes and numbers. Backed up before each change. |
| F3 | **Upload card** | For any video: cover, playable preview, the upload file and cover with "Show in folder", one Copy button per text field, a checklist, the two tick boxes, link, notes. |
| F4 | **Calendar** | Week and month views in IST across all channels; drag a ready video onto a slot; move it; see gaps. |
| F5 | **100-day challenge (home)** | Day number and date, streak, today's plan per platform with tick boxes, a 100-tile grid of past and coming days. |
| F6 | **Warnings** | Tell the owner when a plan breaks a posting rule or something is overdue, missing or unconfirmed. |
| F7 | **Library** | Every video in a filterable table. |
| F8 | **Posted** | What is live, with links and numbers; add numbers by hand. |
| F9 | **CALENDAR.md** | A text file rewritten on every change so AI sessions in either engine can read what is scheduled. |
| F10 | **Write-back** | Next Word `status.json` follows the Scheduled and Posted ticks. |
| F11 | **First fill** | Load the known history (section 7) once. |

## 6. Not in this build
- Automatic uploading, platform APIs, logins, scraping.
- Phone layout. Accounts. Cloud. Any database server. Any npm package or build step.
- An ideas backlog, charts, "what to make next" (later phases).
- Editing scripts, captions or videos. The OS shows them; the engines make them.

## 7. Known history (for the first fill)
| Video | Platform | State |
|---|---|---|
| The Self-Sabotaging Empath (`2026-11-12_self-sabotaging-empath`) | Instagram | posted 13 Nov 2026, 5:30 PM IST |
| The November Theory (`2026-11-13_november-theory`, in `videos\old`) | Instagram | posted 13 Nov 2026, 11:30 PM IST |
| Why You Need Days Alone After a Fun Night (`2026-11-13_social-hangover-v2`) | Instagram | posted 14 Nov 2026, 9:00 AM IST |
| Stop Explaining How Much They Hurt You (`2026-11-14_stop-explaining-the-hurt`) | Instagram | posted 14 Nov 2026, 6:00 PM IST |
| Called Crazy the One Time You React (`2026-11-14_called-crazy-once`) | Instagram | scheduled 15 Nov 2026, 6:00 PM IST |
| Next Word S01, S02, S03, S04, S05 | YouTube | scheduled at 5:00 PM New York; the dates come from each `status.json` and stay "not confirmed" until the owner ticks them |

## 8. Success checks
1. From opening the app, the owner can copy a caption and reach the upload file in under 15 seconds.
2. The home screen answers three questions without a click: what day is it, what must go out today, is it done.
3. After the owner ticks Posted, the calendar, the 100-day grid, `CALENDAR.md` and (for Next Word) `status.json` all agree.
4. A full session leaves both engine folders untouched apart from those `status.json` updates.
5. The app works with no internet.

## 9. Later phases
- **Phase 2:** charts of the numbers; a parser for pasted Instagram insights; a cover maker for Shorts (a frame picked from the video).
- **Phase 3:** an ideas backlog; "what to make next" from the numbers; a weekly review page.

## 10. Words used
- **Item:** one video.
- **Post:** one item on one platform. A Felt Sense item has two posts (Instagram, YouTube).
- **Slot:** a time a channel posts at on a platform (for example Instagram 9:00 AM IST).
- **Shelf:** for Felt Sense, `new` (fit to post) or `old` (failed the hook audit or replaced).
- **Target:** how many posts the challenge expects per day or per week on one platform.
