# Shorts plan: four Shorts, 23 to 26 Dec 2026 (draft for the owner, nothing started)

Written 2026-12-22. Nothing below has been built, scored or downloaded. Only this file exists.

## 1. Goal
Post four Shorts by Saturday 26 Dec, one a day, in the chosen look: cream ghost mascot as a small presenter at the bottom, a new picture or card every 2 to 4 seconds, key-word captions. Titles come from vidIQ data. Scripts follow the shape we found working in the 14 Shorts (`STYLE-GUIDE.md`).

## 2. The four Shorts (your pick: "your top four")
| Day | # | Short | Why this order |
|---|---|---|---|
| Wed 23 | 6 | You Never Searched for Speed (how clipping puts one streamer in every feed) | States the channel idea, no accusation, fewest legal risks |
| Thu 24 | 5 | Expedia named Speed its Official Travel Partner, then clipped his streams itself | Real, announced, sourced; shows the brand doing the clipping |
| Fri 25 | 1 | A lawsuit alleges paid "fan" clips told to avoid looking like ads (Polymarket) | The "soft marketing" payoff; needs the most careful wording ("alleges") |
| Sat 26 | 4 | Her car burned. Her Stanley cup still had ice in it. | Warm, familiar story; ends on "marketing met it halfway" |
Order can change. Day 1 is the one we build the format on, so the first date is the tightest.

## 3. What I will not do
- No third-party footage in these four (no Speed clips, no TikTok screenshots): everything on screen is our own cards, type and the mascot. That keeps the clip-approval and licence questions out of the Shorts week.
- No fact without a source line in the file. Allegation stays "alleges". Stanley stays "nothing reported shows the video was paid". Expedia stays "announced a partnership", no deal size.
- Nothing is uploaded or posted by us. You upload.

## 4. Pipeline per Short, with who does it
| Step | What happens | Model | Output |
|---|---|---|---|
| A. Titles | From vidIQ data: run `generate_titles` on the topic, take the title patterns that already won in the 14 Shorts, score the best two with `score_title`, lint with `yt-package` (length, thumbnail text not repeating the title). I show you the top three with scores. | me (Sonnet 5.5) | `titles.md` per Short |
| B. Script | Five beats (hook, story, turn, proof, kicker), 130 to 150 words, each line tagged with its source. Checked by a script: word count, hook length, every number has a source tag, "alleges" present where needed. You read it before anything is built. | me, then a Sonnet checker | `script.md` + source tags |
| C. Direction and visuals | One-time vertical format design, then a storyboard per Short: card per beat, mascot state per beat, costume, caption colour, SFX cues. | **Opus** | `format-spec.md`, `storyboard-N.md` |
| D. Build | Vertical 1080x1920 rig mode, cards rendered, mascot lip-sync, captions. | Sonnet (Opus only if the vertical rig needs new art logic) | frames/clips |
| E. Voice and sound | Kokoro stand-in voice, per-line speed and pauses, Wyzowl SFX, quiet bed, mix to -15 LUFS. | Sonnet | `mix.wav` |
| F. QC | Contact sheet every 3 s, lip-sync drift, caption timing, length, loudness, fact check against the source lines. | Sonnet checker, then me | `qc.md` |
| G. Package | Title, description with sources, pinned comment with source links, hashtags. | me | `package.md` |

## 5. Opus work (direction and visuals), in detail
**Opus job 1: Vertical format spec (once, before Short 1).** Decides: safe zones (Shorts' own buttons and title cover the bottom and right edge), where the mascot sits and how big (25% of height for talking lines, 18 to 20% for reactions, from the rig notes), where captions sit relative to the mascot, card area size, card families (stat card, name card, timeline, quote-as-text card, "alleged" stamp, source chip), motion rules (a new card every 2 to 4 s, hold never over 5 s), the colours (ink, cream, red, yellow, sky blue), the "trick" orange jolt for twists, costume use per Short. Also whether the current 16:9 rig can be cropped to vertical or needs a vertical presenter mode. Output is a spec plus one proof frame sheet for you.
**Opus job 2: Storyboards (one per Short, after you approve the script).** Per beat: line, card, mascot state, camera move, caption key word, SFX cue. Three-second rhythm. Uses the four picture types we saw (animated cards, presenter with cutaways, evidence cards, quick edits) but only our own art.
**Opus job 3: Final review** of each finished Short against the spec and the source lines before I show you.
Why Opus: these are taste and design calls that shape every later Short. Rendering, mixing and checking are mechanical, so cheaper models do those.

## 6. vidIQ spend (80 credits left, renews 29 Dec)
`generate_titles` 5 per Short x 4 = 20, `score_title` 5 each x about 6 = 30, total about 50, about 30 kept spare. No keyword research needed: the title patterns and demand data are already in hand. I will check the balance before spending.

## 7. Timeline (honest)
| Day | Work | You do |
|---|---|---|
| Tue 22 (today) | Plan agreed. Titles for all four. Scripts for all four. Opus job 1 starts. | Answer the questions below. Read the four scripts. |
| Wed 23 | Vertical format proof. Short 1 storyboard, build, voice, mix, QC. | Approve Short 1 (about 10 min). |
| Thu 24 | Short 2 built. Short 3 storyboard. | Post Short 1 (or Wed night). Approve Short 2. |
| Fri 25 | Short 3 built. Short 4 storyboard. | Post Short 2 or 3. Approve. |
| Sat 26 | Short 4 built. | Post. |
Risk: Short 1 carries the format work. If the vertical proof is not good enough on Wed, Short 1 slips to Thu and the week becomes three Shorts. I will say so on Wed, not hide it.

## 8. Decisions I need from you
1. **Mascot rights (blocks posting).** You found the mascot image yourself and I could not confirm who drew it or on what licence. Posting it on a public channel under that doubt is a risk. Either you confirm where it came from, or we use it for internal tests only and redraw or change it enough before it goes public.
2. **Voice.** The Kokoro stand-in voice (`am_fenrir`) for these four, or wait for your voice clone?
3. **One Short a day** at about 40 s, as in section 2, or a different count?
4. **Order** of the four.
5. **Posting time** for the US/Canadian audience: your call; I will put the upload time in each package.

---

# REVISION 2026-12-22: two Shorts a day (replaces sections 2, 6 and 7 above)

## Eight Shorts, 23 to 26 Dec
| Day | Slot 1 | Slot 2 |
|---|---|---|
| Wed 23 | #6 You Never Searched for Speed | #3 The Brand Came Second (Ocean Spray, his own video) |
| Thu 24 | #5 Expedia x Speed: the brand clips its own creator | #9 Nine in ten affiliate links went undisclosed (Princeton, 2017 data) |
| Fri 25 | #1 A lawsuit alleges paid "fan" clips told to avoid looking like ads | #8 100 bot accounts, one TikTok feed (WSJ test) |
| Sat 26 | #4 Her car burned, the cup had ice in it (Stanley) | #2 The "fan clip" with a required sponsor character (MrBeast/Druski) |
Chosen because all eight already have sources in our files. #2 is last on purpose: its Bloomberg source was not opened and must be reopened first; if that fails we swap in another. The seven topics that "need sourcing" (mere exposure, illusory truth, anchoring etc.) stay out until they have a source.

## What changes
- **A fixed template is now essential.** Eight Shorts in four days only works if Opus designs the format once (spec + card kit + mascot slots) and every Short is then filled in from a short spec, built by Sonnet. No hand-made one-offs.
- **Batching:** scripts for all eight are written first and you read them in one go. Rendering runs in parallel where it can. Voice and mix run per Short.
- **Quality gate stays:** Sonnet QC on every Short plus my fact check against source tags. A Short that fails is not handed over; it is fixed or dropped.
- **Honest risk:** Wed carries the format proof and two Shorts. If the vertical format is not ready by Wed noon, Wed's pair slips a day and the week ends at six. I will tell you on Wed.

## vidIQ credits (80 left)
`generate_titles` for all 8 = 40, `score_title` on the chosen title for 4 Shorts = 20, total 60, 20 spare. The other four get the same pattern-based titles linted with `yt-package` (free), not vidIQ scored. Scoring all eight is possible but uses the full 80 (40 + 40) and leaves nothing spare until 29 Dec.

## Your reading load
Eight scripts of about 140 words each (about 15 minutes), then two Shorts per day to approve (about 10 minutes each batch).

## Update after "Start" (2026-12-22)
- **Owner's new order of work:** show the visuals first (layout, sample scenes, mascot), build nothing until the owner says OK.
- **vidIQ is off** until the owner says to use it again. Use the data already collected.
- **Credits were wrong above:** the balance was 25, not 80 (another session used about 60, the web AI Coach 10, the clips check 5). Titles for four Shorts cost 20. 5 are left; renews 29 Dec.
- Scripts for all eight: `SCRIPTS.md`. MrBeast story confirmed in the Spokesman-Review reprint, so it stays.
