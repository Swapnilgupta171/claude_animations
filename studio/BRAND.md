# Brand kit: Felt Sense

The empath / intuition shorts page, for Instagram Reels and YouTube Shorts.
This page is separate from **Next Word** (@next_word666, the tech-horror channel in `D:\ytvideos`). The table at the end lists the differences.

## 1. Name and promise

**Name: Felt Sense** (confirmed by the user, 2026-11-12)
- The name is a double meaning. *Felt* is the material every frame is made of. *Felt sense* is a real psychology term (Eugene Gendlin) for the quiet, bodily knowing the page is about.
- **Handle: `@the_felt.sense_studio`.** Use the same handle on Instagram and YouTube. YouTube handles allow underscores and dots, so it should fit as-is; if it's taken there, use the nearest free variant.
- **Display name:** Felt Sense

**Promise:** honest, research-backed understanding for people who feel everything, the light side and the dark side. It shows the pain (and the shadow: going cold, losing control, seeing through people), explains why it happens, and always ends with the viewer seen.

**Tagline:** *For people who feel everything.*

## 2. Bios

**Instagram** (fits the 150-character limit):
> For people who feel everything 🧵
> Empaths · HSP · intuition, in felt paper.
> Soft truths, warm endings. New reel every day.

**YouTube** (channel description):
> Felt Sense makes short, hand-crafted felt-paper stories for empaths, highly sensitive people and anyone who reads a room before they walk into it. Each short takes one feeling you thought only you had, shows what psychologists know about it, and ends somewhere warm. No diagnoses, no "psychic powers": just you, understood.

## 3. Look

| Element | Rule |
|---|---|
| Style | Soft Paper Cut only: felt and cardstock sheets, soft shadows, no outlines, no photos, no stock footage |
| Hero / mascot | **"Wren"**: the long-haired girl in the scarf, with a small cream star of light in her chest. She is "me" in every reel. The star is the logo mark. |
| Signature colour | Brand red `#C94C50` with cream `#F6D9C5` and deep wine `#5A2026` (profile picture, highlights, banners) |
| Episode palettes | Each reel opens in a cool tone and turns warm (see the series table). Never open two reels in a row with the same palette and scene. |
| Type | **Fraunces Bold** for captions and covers (uppercase, one underlined key word). Instrument Serif for small text. Both are in `skills/soft-papercut-engine/engine/fonts/`. |
| Captions | Cream felt tag in the lower third, 1–4 words per chunk, one highlighted word |
| Cover | A frame from the first 2 s with the title on a torn paper banner, 3–6 words, one word underlined (made by `tools/cover.py`) |
| Profile picture | `brand/profile-picture.jpg`: Wren in brand red with her light on and her boundary ring. Built for a circle crop. |

## 4. Voice and writing

- **Narrator:** `af_heart` (soft, warm, female) on every reel. One voice is part of the brand.
- **Address:** talk to "you", like a friend sitting across the table. Full sentences, no list-speak, no shouting.
- **Arc:** hook question → what it feels like → the hidden cost → a psychology fact or reframe → what helps → a warm last line that echoes the hook.
- **Light and shadow (owner's rule, 2026-11-15):** "warm" is the *tone*, not a limit on the *topic*. The page also shows the empath's dark side: losing control, going cold, the door slam, seeing straight through people's acts, empathy used as a weapon. These viewers are part of the community too. Say the dark part plainly, without shaming the viewer and without softening it into advice; the last line still sees and validates her.
- **Never:** claim psychic powers as fact, give medical advice, or use rage-bait. Sad and dark are fine; hopeless is not.
- **Music:** our own felt piano bed on YouTube. On Instagram, a trending sound at low volume over the voice-only version (see `UPLOAD-KIT.md`).

## 5. Series (the clear lines between the works)

Every reel belongs to one series. Its key (`why_you` …) goes in `script.json` as `"series"`; the engine (`engine/series.js`) then sets the palettes, the opening scenes and the signature picture, and `topics.md` lists the subtopics of each series. The series sets the hook pattern, the palette pair, the hashtags and a small cover tag, so a viewer can tell the series apart at a glance.

| Series | Cover tag | What it covers | Hook pattern | Palette turn | Reels so far |
|---|---|---|---|---|---|
| **Why You…** `why_you` | `WHY YOU` | everyday empath experiences explained | "Why does everyone…?" / "Do you find it hard to…?" | rose or dusk → amber/red | Why Does Everyone Tell YOU Their Problems? · Why You Can't Hate People Who Hurt You |
| **Gentle Boundaries** `boundaries` | `BOUNDARIES` | saying no, discernment, self-respect | a statement that stings a little ("There's a rare kind of person…") | teal or ink → amber/rose | Why Empath Boundaries Aren't Walls · Empathy Without Boundaries Isn't Love · The Self-Sabotaging Empath · The Cold Empath |
| **Two Hearts** `two_hearts` | `TWO HEARTS` | comparisons (men/women, then/now, them/you) | "Two empaths walk into…" | plum → red | Male vs Female Empaths: Same Gift, Different Rules |
| **You Just Know** `intuition` | `INTUITION` | moments of intuition, reading people (including the dark side: seeing through people's acts) | "Ever seen a stranger… and just known?" / "There's a kind of empath who…" | dusk → red | You Just Know Why She's Crying · The Empath Who Sees Through You |
| **Body Knows** `body_knows` | `BODY KNOWS` | the body side of feeling (blushing, chills, gut) | "Ever notice your…?" | olive/amber → red | Why Your Cheeks Turn Red in the Cold · Why You Need Days Alone After a Fun Night |

**Order rule:** don't post two reels from the same series back to back. A good weekly rhythm is Why You → Boundaries → Intuition → Body Knows → Why You → Two Hearts → Boundaries.

## 6. Captions and hashtags

**Caption pattern** (Instagram and YouTube):
```
<one warm sentence that finishes the reel's thought>

<a question that invites a comment: "Which one are you?" / "Who taught you to explain it away?">

<5 hashtags>
```
- **Instagram hashtags:** keep to 5. Use 2 brand tags (`#feltsense #empath`) plus 3 topic tags taken from the reel's `caption.txt`.
- **YouTube Shorts:** the title is the reel title plus `#shorts`. The description is the caption, the sources and 3 hashtags.

## 7. Posting

- **Cadence:** 1 reel a day, or at least 4 a week. Post the same video to YouTube Shorts the same day.
- **Files:** Instagram gets `*_voice-only.mp4` plus the trending sound. YouTube gets the full mix (our own music, so no copyright claims).
- **Pin the three best reels** to the Instagram grid, one from each of the first three series.
- **Account type:** use an Instagram **Creator** account, not a Business account. Business accounts lose most of the popular-music library.

## 8. Felt Sense vs Next Word: keep them apart

| | **Felt Sense** (this page) | **Next Word** (@next_word666) |
|---|---|---|
| Genre | warm empath / intuition reassurance | rules-horror about phones and AI |
| Format | 9:16 Shorts/Reels, 35–48 s | 16:9 long-form, 4–6 min |
| Look | felt paper, warm palettes, Wren | pictograms + phone UI, dark, one creepy AI face |
| Narrator | `af_heart`, a friend | the AI assistant itself |
| Feeling at the end | warm, understood | unsettled |
| Files | `D:\cluade-animations\studio\` | `D:\ytvideos\` only |
| Accounts | own handle, email and YouTube channel | its own; never cross-post or cross-link |

Never reuse a Next Word thumbnail style, font or voice here, and never reuse these there.
