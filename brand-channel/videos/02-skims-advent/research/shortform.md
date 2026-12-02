# Skims $148 Accessories Advent Calendar: short-form posts (workstream C)

Research date: 2026-12-02. Scope: TikTok, Instagram and X posts that drove the November 2026 backlash.

## Method and limits

- WebSearch returned news coverage, not the posts themselves. Most TikTok video URLs were not present in any source I could open.
- Several outlets were unreachable from the fetch tool (Daily Beast, Dexerto, Mediaweek, Cheatsheet, HollywoodLife, IBTimes, Creative Bloq, Blue Win). For those, figures come from search-result summaries and are marked as such.
- yt-dlp was run on the two TikTok profile URLs I could identify. Both failed (see table notes). yt-dlp was not run on any single TikTok video because no video URL was found. No video was downloaded.
- X posts were read through the articles that embed them. yt-dlp was not run on them.
- Price varies by outlet ($148, $150, $180; UK £158). $148 is the most consistent figure.

## 1) Post table

| platform | URL | creator handle | creator name (if public) | role | date | views | likes | duration | metadata via | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| TikTok | Not found in any source | Not confirmed (handle not found) | Kayla Ryan | Original unboxing (the video most outlets credit with starting the backlash) | Not stated. Coverage runs Nov 3 to Nov 9, 2026 | 18.9M+ (FashionUnited, fetched). 26M+ across Instagram and TikTok (Daily Beast, search summary only) | 1.7M+ (FashionUnited) | Unknown | article (FashionUnited, fetched) | Her quote: she called it "the worst Advent calendar to ever exist" (search summary). One outlet spells her name "Kyla." Her handle could not be confirmed. |
| TikTok | https://www.tiktok.com/@wetsloppyswollen (profile only; no video URL found) | @wetsloppyswollen | Not public | Original unboxing (the 65M video in Mediaweek's attribution) | Not stated | 65M+ "in three days" (search summary of Mediaweek). Daily Wire (fetched) gives 65M+ for one purchaser's TikTok but does not name her | Not found | Unknown | article (search summary). yt-dlp profile run failed | Attribution is disputed. Dexerto's 68M figure is tied to Kayla Ryan in one summary and is unclear in others. See the attribution section. |
| TikTok | https://www.tiktok.com/@natviolette (profile only; no video URL found) | @natviolette | Not public | Viral unboxing review ("a whole bunch of knickknacks and doodads fr") | Not stated | ~6.1M (The Mary Sue, fetched) | Not found | Unknown | article (The Mary Sue, fetched). yt-dlp profile run failed | Video is a review-style unboxing. The Mary Sue gives no like count or post date. |
| X | https://x.com/principessaemi/status/2118713735401619618 | @principessaemi | Princess Emilia | Critic (embedded in The Tab article) | Nov 6, 2026 | Not shown | Not shown | n/a | article (The Tab, 2026-11-09, fetched) | Mocks paying "$150 just to get this." Contains a t.co link. |
| X | https://x.com/KiaraGP44/status/2119411878011257169 | @KiaraGP44 | Kiara | Critic (embedded in The Tab article) | Nov 8, 2026 | Not shown | Not shown | n/a | article (The Tab, 2026-11-12, fetched) | Post text not confirmed in the fetch. |
| Instagram | https://www.instagram.com/p/Dfm_VETmLqG/ | @emmagrede | Emma Grede | Official (SKIMS co-founder) response | Not shown | Not shown | Not shown | n/a | article (The Tab, 2026-11-12, fetched) | The Tab says her quote ("I don't worry about the haters") was not in this post. It was given to TMZ. |
| X | https://x.com/TMZ/status/2120316863431205083 | @TMZ | TMZ (media outlet) | Media: video clip of Emma Grede | Nov 11, 2026 | Not shown | Not shown | Clip length not known (not downloaded) | article (The Mary Sue, fetched) | Grede: "I don't worry about the haters. It's a new day!" |
| TikTok | Not found | n/a | Unnamed purchaser | Original unboxing (Daily Wire's "one purchaser ... of herself opening the trinkets") | Monday before the Daily Wire article | 65M+ "as of Monday" (Daily Wire, fetched) | Not found | Unknown | article (Daily Wire, fetched) | Likely the same video as @wetsloppyswollen, but no source links them directly. |
| Official Skims post | Not found | n/a | SKIMS | Official response | Early to mid Nov 2026 | n/a | n/a | n/a | article (search summaries citing Entertainment Weekly and a spokesperson statement) | Found only as a press statement: "aware of the feedback some customers have shared about the SKIMS Advent Calendar, and we've listened carefully." No Skims social post URL was found. |
| Official Kim Kardashian post | Not found | n/a | Kim Kardashian | Official | n/a | n/a | n/a | n/a | none | No post by Kim Kardashian was found in any source. |

Defenders (Glamzilla and others): none found. The Glamzilla searches returned no link between her and Skims. She is a UK beauty creator (Stephanie Valentine, search summary), and her profile lists no Skims partnership. No article names a creator who defended the calendar. The one "defense" mentioned (The Mary Sue) is commenters defending Grede's "haters" remark, not the product. Daily Wire says some commenters argued buyers could have checked the product details. Those commenters are not named.

Stitches and duets: none found in any source. The "wetsloppyswollen" and Kayla Ryan TikTok URLs are not in the articles I could open, so stitches of them could not be located from here.

### yt-dlp results

- https://www.tiktok.com/@wetsloppyswollen: failed. "Could not resolve host" warning, then "account is either private or has embedding disabled" and "Unable to extract secondary user ID." Profile extraction did not return video metadata.
- https://www.tiktok.com/@natviolette: failed with the same host-resolution error and the same secondary-user-ID extraction error. Profile extraction did not return video metadata.
- No single TikTok video URL was available, so no per-video metadata was pulled.

## 2) Which view count belongs to whom

The sources disagree. Here is what each source actually attributes.

| Figure | Attributed to (per source) | Source | Confidence |
|---|---|---|---|
| 18.9M+ views, 1.7M+ likes | Kayla Ryan's TikTok unboxing only. The page attributes no counts to any other creator. | FashionUnited, 2026-11-09 (fetched directly) | High for the attribution. The count is "more than 18.9M" as of the article date. |
| 26M+ views across Instagram and TikTok | Kayla Ryan's video (Daily Beast, per search summary) | Daily Beast (not fetchable; search summary only) | Medium. Different total from FashionUnited for the same video, probably because of cross-platform counting or a later date. |
| 65M+ views in three days | @wetsloppyswollen (Mediaweek, per search summary) | Mediaweek (not fetchable; search summary only) | Medium. Daily Wire (fetched) says "more than 65 million views as of Monday" but attributes the video to an unnamed purchaser on TikTok, without a name. |
| 65M+ views | Unnamed purchaser, "herself opening the trinkets" | Daily Wire (fetched) | High for the figure, but no handle given. |
| 68M views | Dexerto, per a search summary. One summary ties it to Kayla Ryan, another to the 65M video. | Dexerto (not fetchable; search summary only) | Low. The attribution is unclear. |
| ~6.1M views | @natviolette, "a viral unboxing review" | The Mary Sue (fetched) | High for the figure, Medium for the platform (TikTok). |

Bottom line: the only figure with a clear creator attribution from a page I actually read is 18.9M for Kayla Ryan (FashionUnited). The 65M figure is most likely @wetsloppyswollen's video, as Mediaweek says, but Daily Wire's account matches it without naming her, so this is probable, not confirmed. The 26M and 68M figures are the least reliable. Do not publish any of these as settled until the posts are opened on TikTok and the counts are read directly.

## Open items for the next pass

1. Find the TikTok video URL for Kayla Ryan and for @wetsloppyswollen (open their profile in a browser, or ask the user). Then run yt-dlp on each video URL.
2. Confirm the 65M and 68M attributions by opening the Mediaweek and Dexerto pages in a browser (both failed the fetch here).
3. Check the Daily Beast 26M claim against the post itself.
4. Locate the KiaraGP44 post text and any Glamzilla post directly on X or TikTok (no article linked either).
