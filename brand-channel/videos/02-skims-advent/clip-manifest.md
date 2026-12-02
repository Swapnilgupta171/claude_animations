# Video 02: clip manifest

Batch 1 APPROVED by the owner on 2 Dec 2026. Batches 2 and 3 are not approved yet.

Rules (owner, 2 Dec):
- **US and Canadian creators and outlets only.** It's their region's debate. UK, Indian and Nigerian creators were dropped (Rachel Louise, Robert Reacts, iNabber, MARKIE, James Welsh, The Story Bee, Betty Unfiltered).
- **Keep the creator's voice.** Clips keep their original audio. Our narration goes before or after a clip, not over it.
- **No price breakdown.** The per-item math and Dollar Tree comparison clips were dropped.
- TikTok links can't come from the owner (TikTok is blocked in India). We find them ourselves.

How the download works: yt-dlp fetches only the listed seconds (plus about 1 s of padding) at up to 1080p into `clips/raw/`.
ffmpeg trims each clip to `clips/cut/` and keeps the audio. TikTok and Instagram posts are fetched whole, trimmed, and the full file is deleted.
Everything stays on D:.

Credit on screen: "<creator> on YouTube/TikTok/Instagram", plus the date.

Risks from keeping the audio (not legal advice):
- Content ID can match a creator's voice track, and any music under it. Duck or cut any background music in the edit and keep each clip 5-8 s.
- YouTube's reused-content rule: keep real footage at or under about 20% of runtime (about 2 min of 11), always framed and followed by our own commentary.

## Batch 1: US/CA, timestamps known

| # | Use in video | Creator (country, platform) | Views (2 Dec) | Source URL | In-out | What's said |
|---|---|---|---|---|---|---|
| K02 | Cold open | Kiki Chanel (US, YouTube) | 1.16M | https://www.youtube.com/watch?v=hdiL-4hkiQ4 | 0:00-0:08 | "Holiday essentials... They think we're stupid." |
| K03 | Cold open: the item everyone shared | Haylo Hayley (US, YouTube) | 496k | https://www.youtube.com/watch?v=tOnM7OPwGvI | 2:19-2:27 | "A bra strap repurposed into an elastic band?" |
| K04 | Cold open | Kiki Chanel (US, YouTube) | 1.16M | https://www.youtube.com/watch?v=hdiL-4hkiQ4 | 5:41-5:49 | "two bra straps without a bra. That's cuz they are." |
| K08a | Cold open: national TV picks it up | TODAY (US, YouTube) | 11k | https://www.youtube.com/watch?v=t1hCkbLmULM | 0:35-0:44 | "Kim Kardashian's Skims... went viral for all the wrong reasons" |
| K08b | Timeline: refunds | TODAY (US, YouTube) | 11k | https://www.youtube.com/watch?v=t1hCkbLmULM | 1:19-1:27 | "Skims says it will refund customers who purchased the calendar" |
| K16 | Cold open: "they caved" | anna oop (US, YouTube) | 327k | https://www.youtube.com/watch?v=r1ODKohhc7Q | 0:00-0:10 | "Skims actually caved" |
| K17 | Timeline: the brand admits it | Tea Spill (CA, YouTube) | 658k | https://www.youtube.com/watch?v=JLaAI5QabJ4 | 15:45-15:56 | "the brand itself admitted ... refunding everyone the full cost" |
| K18 | Timeline: the apology email | Spill (CA, YouTube) | check | https://www.youtube.com/watch?v=nz7S4Oly3yQ | 10:46-10:56 | refund email, "we are truly sorry" |
| K06 | Timeline: the "haters" moment | TMZ (US, Instagram) | 2.9M | https://www.instagram.com/reel/DflUoXJpWNj/ | about 6 s around the answer | Emma Grede: "I don't worry about the haters. It's a new day." (Instagram may refuse; fallback is a screenshot plus a quote card) |
| K13 | Twist: "bought before it went viral" | @lodixonn (TikTok) | check | https://www.tiktok.com/@lodixonn/video/7707087622895684878 | 5-6 s of the unboxing | a buyer opening it (country to confirm) |
| K14 | Twist: "Skims" became a verb | @karina_rnbsn (TikTok) | 1.04M | https://www.tiktok.com/@karina_rnbsn/video/7712874214201609485 | TBD after viewing | Black Friday video tagged #skims (country to confirm) |

## Batch 1: timestamps still needed (YouTube is rate-limiting captions)

| # | Use | Creator (country) | URL | Status |
|---|---|---|---|---|
| K01 | Cold open: the biggest voice | penguinz0 (US) | https://www.youtube.com/watch?v=Qu_U6m_F6VA | captions blocked (HTTP 429); retry |
| K07 | Timeline: official statement on TV | E! News (US) | https://www.youtube.com/watch?v=17mqO6CBT9E | captions blocked; retry |
| K12 | The defender, in her own words | GLAMZILLA (CA) | https://www.youtube.com/watch?v=YX_ScrIoBf4 | captions blocked; retry |

## Batch 2: the original viral TikToks (we find the URLs)
| # | Use | Creator | Status |
|---|---|---|---|
| K19 | Cold open, shot 1 | Kayla Ryan's unboxing (18.9M TikTok views) | URL not found yet; searching via ScrapeCreators and news embeds |
| K20 | Cold open | @wetsloppyswollen's unboxing (65-77M views) | profile found, video URL not found yet |

## Batch 3: the comparison cases (after the "why it worked" research; US/CA footage only)
Supreme brick, Apple Polishing Cloth, Stanley x Starbucks/Target, Chanel calendar (US TikToker Elise Harmon), Juicero (Bloomberg), Dior calendar (Jackie Aina, US). Balenciaga and Tiffany as product photos plus US headline screenshots.

## Screenshots (browser pane, on the owner's OK)
US/CA headlines only: Daily Beast "Billionaire Kardashian Suffers Humiliating Backlash...", Fortune 15 Nov, CBC "$276 for hair ties?",
Page Six "scam", Cheat Sheet "Skams", The Mary Sue "haters", TODAY refund story. Plus the r/popculturechat thread with usernames blurred.
