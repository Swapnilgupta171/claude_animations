# Video 02: Skims advent calendar (perceived value vs brand premium). Research plan

Status (2026-12-02): owner said GO. Skims goes before Alo. ScrapeCreators was approved (signup via GitHub).
Research is running. Nothing has been downloaded yet.

## 0. Owner's video structure (mapped to Kallaway's script framework, https://www.youtube.com/watch?v=7I50PECz7SU)
| # | Part | Kallaway step | ~time |
|---|---|---|---|
| 1 | Documentary cold open: famous creators' clips + news headlines | Click confirmation | 0:00-0:40 |
| 2 | "Is it really that bad, or did other brands get away with the same thing? Let's find out." | Common belief, contrarian take, proof, plan | 0:40-1:15 |
| 3 | Timeline, then where things stand now. Short, with ONE new twist drama channels missed | Body point 1 | 1:15-3:00 |
| 4 | Concept: brand premium vs perceived value (animation) | Body context | 3:00-4:15 |
| 5 | Rehook with big brands' crazy-expensive simple products, success or fail. Order: second-best case first, best case second, then descending. Each case gets context, application, framing | Body points + rehooks | 4:15-8:30 |
| 6 | Verdict: why it failed for Skims (and others) and worked for others. A simple test | Body payoff | 8:30-10:15 |
| 7 | High-note outro | Outro | 10:15-11:00 |

Research must therefore deliver: (a) cold-open footage and headlines with creator names, (b) twist candidates
for the timeline, (c) 6-8 parallel cases with price, outcome, evidence and showable footage, mixing
successes and failures.

## 1. The video in one line
A $148 box of hair ties, and what it teaches about **brand premium**: the extra money people pay for
a logo, and the moment perceived value snaps. Skims is the story. The concept is the lesson.

Length target: 10-12 min. The incident alone carries only about 3-4 min. The rest comes from:
- the concept (brand premium, perceived value, price as a quality signal)
- 3-4 parallel cases where a premium held or broke
- the business behind Skims (about $5B valuation, the Nike deal, stores)
- a "use it" section: how to spot when a premium is earned

Framing rule (owner rule: no consumer-trick topics): this is a business-strategy story, not "brands are
scamming you".

## 2. What we already know (needs confirming in research)
- The $148 / £158 "Accessories Advent Calendar", with 12 days of hair ties, bobby pins and keychains.
- Viral unboxing by Kayla Ryan: about 18.9M TikTok views (FashionUnited). A second unboxing by
  @wetsloppyswollen is reported at 65-68M views. Outlets mix the two up, so check both.
- Skims statement: "didn't meet expectations"; refund or store credit; customers contacted personally (around Nov 8-9).
- Emma Grede (co-founder) called critics "haters".
- Some influencers defended the calendar (Glamzilla), which caused a second wave of backlash.
- Calendar is listed as sold out or waitlisted.
- Reaction videos: Tea Spill 658k, Jen Luv 468k, The Story Bee 265k, Spill 232k, Lauren Mae Beauty 75k.

## 3. Research workstreams (who does what)

| # | Workstream | Who | Output file |
|---|---|---|---|
| A | Timeline + news: every dated event, the first post, the peak, Skims' replies, Grede's quote, refund terms, restock status | Sonnet subagent | `research/timeline.md` |
| B | YouTube sweep: every video on the incident (views, channel, date), transcripts, quotable lines with timestamps | Haiku subagent (yt-dlp; vidIQ search only) | `research/youtube-videos.md` + `research/transcripts/` |
| C | TikTok/Instagram/X: the original unboxings, the defenders, the stitches and duets. URL, handle, views, date. Metadata only, no downloads | Haiku subagent (web search + `yt-dlp --dump-json`) | `research/shortform.md` |
| D | Concept + parallel cases: brand premium, Veblen goods, price-quality heuristic, plus cases (Supreme brick, Apple polishing cloth, Balenciaga trash pouch, Tiffany items, Stanley). Each case needs a source | Sonnet subagent | `research/concept-cases.md` |
| E | Competitor teardown: which angles existing videos took, what is missing, title patterns | Haiku subagent + `/yt-viral` | `research/teardown.md` |
| F | Community voice: last30days run on the incident, fed with the URLs from C | Opus (me) | `research/last30days-skims.md` |
| G | Independent cross-check of the timeline + a skeptic's read | ChatGPT via codex-bridge (text job). Deep research by hand if the owner wants | `research/chatgpt-crosscheck.md` |
| H | Synthesis: fact log, clip shortlist, rights check, research pack page | Opus (me) | `sources.md`, `clip-manifest.md`, research pack page |

A to E run in parallel (they don't depend on each other). F waits for C's URLs. G runs after A. H comes last.
Cheaper models do the collecting. I do the judging, fact-checking and writing.

## 4. Footage plan (the "real footage" layer)
- Real footage appears only as **framed evidence**, using visual mode C (Feed: phone frame on the
  grey wall), per BIBLE §9 and §11.
- Clips are **5-8 s each**, always muted with our narration on top, credited on screen as
  "@handle on TikTok" or "Channel on YouTube". Never their music.
- Headlines: screenshots of news articles (outlet name visible), saved in `research/screenshots/`.
- Process:
  1. Workstreams B and C collect candidate moments (URL, creator, in/out time, why we need it).
  2. I build `clip-manifest.md`: about 15-25 clips, each with source, creator, timestamps and estimated size.
  3. **The owner approves the manifest.** Nothing is downloaded before that.
  4. yt-dlp downloads only the approved sections to `clips/raw/` (on D:, never C:), and ffmpeg trims
     them to `clips/cut/`.
- Expected gaps: Instagram often blocks logged-out downloads, and we won't use cookies. Some TikToks may
  be deleted or private. Backup: a screenshot plus a citation.

## 5. Risks and what each one affects

| Risk | Affects | How we handle it |
|---|---|---|
| Copyright claims on clips (Content ID, TikTok music) | Monetization and strikes | Short clips, muted, framed, narrated over; fair use is judged case by case (not legal advice) |
| YouTube "reused content" review | Getting into YPP | Keep real footage to about 20% of runtime or less. Our animation and argument carry the video |
| Saying something unfair about real people (Kim, Grede, creators) | Channel trust, legal | Quote exactly with a source, write "reported" or "said", nothing about private lives (BIBLE) |
| News goes stale (incident Nov 7-9) | Views | Title on the concept + Skims, so it still works in January |
| Drama channels already covered it | Click-through | Our angle is the business lesson, not a drama recap (workstream E confirms the gap) |
| C: drive nearly full | Downloads | All clips and transcripts go to D: |
| Owner time (~2 h per video, exams) | Schedule | Research runs without the owner. The owner only approves the manifest and studies the pack |
| Video 01 (Alo) is still in progress | Order of videos | Owner decides: Skims first (fresher) or Alo first |

## 6. Skills and tools used
- `last30days`: community voice (Reddit, YouTube, HN). TikTok only if ScrapeCreators is approved.
- `yt-viral`: competitor and outlier videos on this incident.
- `yt-package`: title + thumbnail, after research.
- `yt-script`: script, after the owner studies the pack.
- `yt-shorts` / `yt-chapters` / `yt-seo`: at the end.
- `codex-bridge`: ChatGPT cross-check (G), and later thumbnail and illustration drafts.
- `deep-research`: not used. Its subagents would duplicate A and D.
- vidIQ: keyword demand and YouTube search only (owner rule).
- yt-dlp + ffmpeg: metadata, transcripts, and the approved clip sections.
- Browser pane: news-headline screenshots.

## 7. Folder
```
02-skims-advent/
  00-research-plan.md      this file
  research/                timeline, youtube-videos, shortform, concept-cases, teardown, ...
    transcripts/           yt-dlp captions
    screenshots/           news headlines, posts
  clips/raw/               approved downloads only
  clips/cut/               trimmed 5-8 s clips
  sources.md               fact log (same format as 01-alo)
  clip-manifest.md         clip list for owner approval
```
