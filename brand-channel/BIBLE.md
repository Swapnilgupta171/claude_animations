# Channel Bible (working name: TBD)

Version 0.1, drafted 2026-11-29. This is the single source of truth for what the channel is.
Every script, storyboard and thumbnail is checked against it. Change it on purpose, not by drift.
Research behind it: `D:\cluade-animations\research\niche-report.html`
(published: https://claude.ai/artifact/M5PuXmuo8sirw9YS2YVBbi).

---

## 1. The promise

**The brands you scroll past every day, taken apart to show the business idea that made them work.**

Every video teaches one named business or marketing concept. The brand is the hook; the concept is
the payoff. A viewer should leave able to say the concept's name, explain it in one sentence and
spot it in another brand.

## 2. Who we talk to

One person, not "Gen Z":

> **Maya, 21, in the US.** In college or her first job. Spends 2-3 hours a day on TikTok and
> Instagram. Knows Alo, rhode, Stanley and Erewhon because her feed is full of them, and has bought
> at least one thing because "everyone had it". She has never heard the words "positioning" or
> "Veblen good". She is curious, a little cynical about being sold to, and thinks she might start a
> small brand, a side hustle or a marketing job one day.

Second audience: early-career marketers and founders who want examples they can use.

What Maya needs from us: the feeling of "oh, *that's* why", explained without jargon or a lecture,
in under 15 minutes, with something she can repeat to a friend.

## 3. What we are, and what we are not

| We are | We are not |
|---|---|
| A concept explained through one brand | Brand news or launch coverage |
| Curious and fair: admire the craft, name the trade-offs | Brand worship, or brand bashing |
| Built on sourced facts | Gossip about founders or influencers |
| About how a business works | Stock tips, revenue speculation, financial advice |
| For people who buy these things | "Tricks stores use on you" exposés |

## 4. Topic rules

A brand gets a video only if all five are true:

1. **Demand:** at least ~20k US YouTube searches a month (vidIQ), or clearly rising.
2. **Gap:** no strong video on it in the last 12 months from the big business channels
   (Wendover, Half as Interesting, MagnatesMedia, Business Insider, The Philosophy Of Marketing).
3. **Relevance:** the brand lives in Gen Z / chronically online culture.
4. **A nameable concept:** we can write "This is a video about ___" with a real business term.
5. **Sources:** at least three solid sources for the key facts.

Current queue (from research): **Alo Yoga** (pilot), rhode, Hermès Birkin, Erewhon, Glossier.

Avoid for now (already covered this year): Crumbl, Owala/Stanley, Labubu, Trader Joe's,
Chick-fil-A, Prime.

## 5. The long-form format

Target 10-14 minutes, about 1,500-2,000 spoken words at ~150 words a minute.

| Part | Time | Job |
|---|---|---|
| Hook | 0:00-0:15 | Confirm the title, open a question the viewer can't close, prove the payoff exists. |
| The turn | 0:15-0:45 | Say what the video will show. Name the concept out loud. No channel intro, no subscribe ask. |
| Mechanisms | 0:45-~10:00 | 3-4 parts. Each is a claim, the evidence, a visual and a mini-payoff. Something changes on screen every 3-5 seconds; the section style changes every 30-60 seconds. |
| The Moat Test | ~1 min | Could a competitor copy the product? The price? The feeling? (Recurring segment.) |
| Use it | ~1 min | One concrete way a small brand or creator could use this concept tomorrow. |
| Close | 15-30 s | One ask. Tease the next brand. |

Scripts go through `/yt-script` (hooks scored with `hookscore.py`), packaging through `/yt-package`.

## 6. Recurring devices (the channel's fingerprints)

These make us recognisable without a face:

- **The Concept Card.** When the concept is named, a card appears: concept name, one-line
  definition, "Seen in: Alo Yoga". Same design every video. Over time the cards become a collected
  "deck": Shorts, a playlist, later a free download.
- **The Moat Test.** The same three questions near the end of every video, with the same visual.
- **Receipts.** Every number on screen carries a small source tag ("Source: Business of Fashion,
  2024"). It builds trust and protects the channel.
- **Brand ≠ product.** Where it fits, show what the brand *sells* next to what it *makes*.

## 7. Packaging rules

- Title under 60 characters; the brand name in the first four words.
- Thumbnail text: three words at most, never repeating the title.
- The thumbnail shows the brand's world (an object, a colour, a silhouette) plus one tension.
- No fake shock faces, no red arrows, no AI-generated photos of real people.
- Write 10 title + thumbnail pairs, lint them with `/yt-package`, keep two.

## 8. Facts and sources

- Every video has `sources.md`: each claim, its link, and the date checked.
- Any number on screen needs one strong source, or two weaker ones.
- Unconfirmed things are said as unconfirmed ("reportedly", "according to ___").
- Never invent a number, a quote or an insider detail.
- Nothing about influencers' or founders' private lives that isn't about the business.

## 9. Rights and assets (not legal advice; fair use is judged case by case)

- Brand logos and product shots: OK when we are commenting on that brand.
- Clips from brand ads or influencer videos: short (aim for 5-8 seconds), always with our narration
  over them, framed and annotated by us, never their music. Never a whole ad.
- Prefer our own illustrations and motion graphics; brand footage appears only as evidence.
- Music: only royalty-free or properly licensed tracks. SFX from the CC0 kit at `studio/sfx/wyzowl`.
- No AI-generated realistic images of real people. If we ever use realistic AI scenes, set YouTube's
  altered-content disclosure.
- Narration is the owner's own cloned voice, which YouTube does not require us to disclose.

## 10. Narration

- Voice: the owner's AI-cloned voice (tool still to choose; it must allow commercial use).
- Delivery: rhythmic, with per-line speed and deliberate pauses, never flat (see `voice.md`).
- Every video has a pronunciation list (Alo = "AH-loh", Hermès = "air-MEZ", Erewhon = "AIR-wan").
- How we speak: `voice.md` in this folder. The yt-* skills read it.

## 11. Visual identity

**Decided 2026-11-29: Shelf Talk is the base, with two guest modes.** The sketches are in
`style/style-options.html` (https://claude.ai/artifact/G83LqxtDyBhn4GpCWgDPyr).

### 11.1 The three modes and when to use each

| Mode | Share of a video | Use it for | Never use it for |
|---|---|---|---|
| **A · Shelf Talk** (base) | Most of it, ~70-80% | Hook, the turn, mechanisms, every number (receipt), the Concept Card (shelf label), the Moat Test, the close | n/a; when in doubt, use A |
| **C · Feed** (guest) | Short bursts, when it peaks | Things that really happen online: a trend, a search, a viral post, comments, follower or search growth | Concepts or numbers that aren't about the internet |
| **B · Moodboard** (guest) | One section, ~1-2 min | Comparing aesthetics: the "Alo girl" look vs other brands' looks, what makes an aesthetic, why others can't copy it | Data, prices, the Concept Card |

Rule of thumb: **A explains, C proves it happened online, B compares how brands look and feel.**

### 11.2 What holds the three together (confirmed for v1 on 2026-11-29; review after the first video)

- **One ink and one accent everywhere.** Navy ink `#0F1F38` and price-tag orange `#FF5A1F` appear in
  all three modes. In C the notification colour is the orange (not pink); in B the marker is navy
  and the highlighter swipes are orange at low opacity, with yellow kept only for one key word.
- **One headline font.** Barlow Condensed (800) for big headlines in every mode. DM Mono for all
  sources, labels and receipts. Guest fonts stay inside their mode: Inter for C's interface text;
  Instrument Serif italic and Caveat for B's board notes only.
- **The source tag looks the same in every mode:** DM Mono, small, bottom left.
- **Background floors:** A is concrete grey `#D7DBDF`; B's board is a warmer grey-lilac `#E6E2EE`;
  C's phone sits on A's grey wall (we don't switch the whole screen to cobalt). This keeps C as a
  device on our shelf instead of a different channel.

### 11.3 Moving between modes

- **A → C:** a phone slides onto the shelf and the camera pushes into its screen. C → A: the camera
  pulls back out and the phone slides off.
- **A → B:** a barcode-scan wipe reveals the board (the board is "the brand's world behind the label").
  B → A: the board's photos fold down into a single shelf label.
- Inside A: barcode-scan wipes between sections; labels slide along the shelf; receipts print line
  by line with a till sound.

### 11.4 Moodboard asset rule

B shows **illustrated stand-ins**, not brand or influencer photos: flat illustrated "photos" in each
brand's real colours and silhouettes (an Alo-style neutral set vs a Lululemon-style one, etc.).
At most one real brand image per board, framed as evidence with a source tag. No AI-photoreal
people.

### 11.5 Fixed for every mode

- 16:9, 1920x1080, readable on a phone at feed size.
- It must look different from the usual business-explainer look (dark backgrounds, stock footage,
  3D renders).
- **Motion graphics** carry data and concepts (numbers, comparisons, the Concept Card, the Moat Test).
- **Illustration and animation** carry the story (people, places, moments).
- **Brand footage and photos** appear only as framed evidence.
- One fixed palette, two fonts, one transition language, chosen once and written here.

## 12. Shorts

- 3-5 Shorts cut from each long video (`/yt-shorts`), each with a new first line.
- Concept Card Shorts: one concept, one brand, about 40 seconds. Used to test topics before a long
  video.

## 13. Cadence

Start with one long video every two weeks while the pipeline is being built; aim for one a week once
it runs. The owner's time per video is about 2 hours, including study.

## 14. Open decisions

- [ ] Channel name and handle
- [x] Visual direction: A Shelf Talk base, C Feed for online moments, B Moodboard for aesthetic comparisons (2026-11-29)
- [ ] Voice-clone tool (commercial licence required)
- [ ] Music source
- [ ] Logo, banner, About text
