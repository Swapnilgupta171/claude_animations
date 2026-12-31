"""SCRIPT-v1.md -> SCRIPT-v2.md (v1 is only read). Every edit must match exactly once."""
from pathlib import Path
S = Path(__file__).resolve().parents[3] / 'script'
t = (S / 'SCRIPT-v1.md').read_text(encoding='utf-8')

def sub(old, new):
    global t
    assert t.count(old) == 1, (t.count(old), old)
    t = t.replace(old, new)

def drop_line(start):
    global t
    ls = t.split('\n'); hit = [i for i, l in enumerate(ls) if l.startswith(start)]
    assert len(hit) == 1, (start, hit)
    del ls[hit[0]]; t = '\n'.join(ls)

def set_line(start, new):
    global t
    ls = t.split('\n'); hit = [i for i, l in enumerate(ls) if l.startswith(start)]
    assert len(hit) == 1, (start, hit)
    ls[hit[0]] = new; t = '\n'.join(ls)

sub('# SCRIPT v1:', '# SCRIPT v2:')
sub('Draft 1, 2026-12-22. Full spoken script for the owner to read and mark up.',
    'Draft 2, 2026-12-22. Full spoken script. v1 approved by the owner with one change (no mention of a next video); changes and fact checks are listed below.')
set_line('Target: about 9 minutes.', 'LENGTHLINE')

sub('The spoken spellings ("G T A six") go into `lines.py` at the build; here the text is written to be read.',
    'The spoken spellings ("GTA six", "Mister Beast") are in `../newcut/full/src/lines.py`; here the text is written to be read.')
sub('## Segment map', '''## What changed from v1

- **Line 109 removed** (the next-video tease). The video now ends on line 108. Segment 7's title, map row, direction and handoff are updated to match.
- **Line 92 removed** (Stanley's company sales figure): the owner's no-money-figures rule.
- **No other spoken line changed.** Line numbers are kept as in v1, so there is no line 92 or 109.

## Fact checks (2026-12-22)

The three points v1 left unconfirmed, then two raised while footage was being gathered. No spoken line was cut or reworded.

**Lines 96a and 96b, Rockstar's 475 million: supported.**
- [Complex, May 8, 2025](https://www.complex.com/pop-culture/a/tracewilliamcowen/grand-theft-auto-vi-new-trailer-half-a-billion-views): Trailer 2 "had hit over 475 million views across platforms as of Wednesday", citing The Hollywood Reporter.
- [Dark Horizons, May 7, 2025](https://www.darkhorizons.com/new-gta-vi-trailer-hits-475-million/): Rockstar, through The Hollywood Reporter: "over 475 million views in its first 24 hours".
- [TechRadar, May 8, 2025](https://www.techradar.com/gaming/the-latest-grand-theft-auto-6-trailer-has-set-a-major-record-by-racking-up-475-million-views-in-just-24-hours): the same figure, all platforms, within 24 hours (without "over").
- Limits: the figure is Rockstar's own, counts every platform and is not independently verified. The Hollywood Reporter page itself was not opened. Don't compare it with Trailer 1's YouTube-only count.

**Line 97, "I think that keeps us pure": supported.**
- Occasion: Take-Two CEO Strauss Zelnick, interviewed by IGN at the iicon games-industry conference in Las Vegas, late April 2026. The write-ups are dated May 1 to 2, 2026; the exact day of the interview was not found.
- [Gaming Instincts, May 2, 2026](https://www.gaminginstincts.com/take-two-ceo-says-grand-theft-auto-6-wont-have-real-life-brands/) quotes him: "we're not even at risk of doing brand partnerships because all the brands are made up" and "And I think that keeps us pure."
- [Hitmarker, May 2, 2026](https://hitmarker.net/news/gta-6-wont-feature-real-world-product-placement-take-two-ceo-says-1703781) and [Kickstart Game, May 2, 2026](https://kickstartgame.com/gta-6-no-product-placement-take-two-ceo/) place the remarks at iicon.
- The quote is about brand partnerships ("we're not even at risk of doing brand partnerships"); the line's "no product placement" is how the coverage headlines it. The [GamesRadar piece](https://www.gamesradar.com/games/grand-theft-auto/gta-6-isnt-even-at-risk-of-having-product-placement-because-all-the-brands-are-made-up-take-two-ceo-says-i-think-that-keeps-us-pure/) is dated May 2, 2026.
- Limit: the [IGN original](https://www.ign.com/articles/dont-expect-product-placement-in-gta-6-the-ceo-of-take-two-says-it-wont-do-real-world-brand-partnerships-because-all-the-brands-are-made-up) could not be fetched. A text fetch of the GamesRadar page returned only its headline; its May 2 date comes from the footage capture (`../newcut/full/media/CREDITS.md`).

**Line 59, NACA v. Polymarket: supported, still undecided.**
- [NACA's case page](https://www.consumeradvocates.org/naca-litigation-project/polymarket/) (D.C. Superior Court, 2026-CAB-004388) lists: complaint June 26, amended complaint Sept 18, the defendants' motion to dismiss Oct 20, NACA's opposition Nov 24. No order is listed, and searches found no ruling or settlement.
- The [amended complaint](https://www.consumeradvocates.org/wp-content/uploads/2026/12/2026-09-18-First-Amended-Complaint.pdf), paragraph 115, alleges clippers were told "Content must feel natural and native to the platform" and "Do NOT make the videos feel like ads or promotions".
- One site, [Fair Gambling](https://www.fairgambling.com/news/polymarket-fake-bet-marketing-suit-federal-court), says this suit moved to federal court on Sept 3. NACA's own page shows its filings under the Superior Court case, and a separate suit (Moeller v. Blockratize) was removed to federal court at about that time, so it looks like a mix-up. No court docket was opened.
- Check the case page once more on publishing day.

**Line 56a, TheWrap: supported.**
- [TheWrap, Mar 27, 2026](https://www.thewrap.com/media-platforms/tv/creators-rise-of-clipping-explained/), read today, in the article body: "so many of the clips are designed to look like fan-made content". `cases.md` C1 recorded the same phrase.
- The footage capture found the article subscriber-only and got the headline alone (a text fetch returned the body). So on screen use our own quote card, not a shot of the paragraph.

**Lines 45 and 46, Zajonc 1968: the line stands, the old source link does not.**
- The University of Michigan PDF that v1 linked appears to be Zajonc's 1965 technical report, not the 1968 journal paper (footage check; the file now returns "403 Forbidden", so it was not re-opened). It is removed as a source and must not appear on screen as the 1968 paper.
- The 1968 paper: "Attitudinal Effects of Mere Exposure", Journal of Personality and Social Psychology 9(2, Pt.2), 1-27, [doi 10.1037/h0025848](https://doi.org/10.1037/h0025848). The paper itself was not opened.
- What it found, from later work that was read: [Mrkva and Van Boven, Journal of Personality and Social Psychology, 2020](https://par.nsf.gov/servlets/purl/10198302): "Exposure increased liking, replicating previous research (Zajonc, 1968)". [Wikipedia](https://en.wikipedia.org/wiki/Mere-exposure_effect) gives the same citation and conclusion.

## Segment map''')

# segment map and headings
sub('| 5 | 5:13 to 7:44 |', '| 5 | 5:13 to 7:35 |')
sub('| 6 | 7:44 to 8:46 |', '| 6 | 7:35 to 8:37 |')
set_line('| 7 | 8:46 to 9:11 |', '| 7 | 8:37 to 8:50 | The question | The ending question | Leave amused and slightly paranoid | Nothing: the video ends on line 108 |')
sub('## Segment 5. The test (5:13 to 7:44)', '## Segment 5. The test (5:13 to 7:35)')
sub('## Segment 6. Back to your feed (7:44 to 8:46)', '## Segment 6. Back to your feed (7:35 to 8:37)')
sub('## Segment 7. The question and the next video (8:46 to 9:11)', '## Segment 7. The question (8:37 to 8:50)')
sub(' The next-video tease is recorded as its own file so it can change at the edit.', '')
sub('- **Handoff:** to the next video.', '- **Handoff:** none. The video ends on line 108: no tease and no next-video tile.')
drop_line('| 92 |')
drop_line('| 109 |')

# sources
sub('**Re-check the case status before publishing.** (`cases.md` A1.)',
    'Checked again for v2: amended complaint Sept 18, motion to dismiss pending, no ruling (see Fact checks). (`cases.md` A1.)')
sub('company-supplied figures; Starbucks red cup)', 'company-supplied figures, not used in v2; the headline carries one, so keep the headline off screen; Starbucks red cup)')
sub('Date and occasion not confirmed (page truncated). (`cases.md` S5.) **Confirm the date before publishing.**',
    'IGN interview at iicon, Las Vegas, late April 2026 (see Fact checks). (`cases.md` S5.)')
sub('25. Dazed, Lucy Harbron,', '25. (Not used in v2: it backed the removed line 109.) Dazed, Lucy Harbron,')
sub('**Open a readable source before publishing, or cut lines 96a and 96b.**',
    'Readable for v2: Complex and Dark Horizons both give "over 475 million" (see Fact checks).')

# notes
set_line('| 45 |', '| 45 | Back in 1968, a psychologist named Robert Zajonc found that just seeing something again and again tends to make people like it more. | Typeset citation card (no journal scan); chip "Zajonc, 1968". Never show the Michigan PDF as this paper | [13] |')
sub('Quote card; chip "TheWrap, Mar 27, 2026"', 'Our own quote card; chip "TheWrap, Mar 27, 2026"')
sub('Headline card; chip "GamesRadar"', 'Headline card; chip "GamesRadar, May 2, 2026"')
set_line('13. Robert B. Zajonc,', '13. Robert B. Zajonc, "Attitudinal Effects of Mere Exposure", Journal of Personality and Social Psychology, vol. 9, no. 2, part 2, pp. 1-27, 1968, https://doi.org/10.1037/h0025848 (paper not opened). Supporting read: Mrkva and Van Boven, the same journal, 2020, https://par.nsf.gov/servlets/purl/10198302. The Michigan ISR PDF cited in v1 appears to be the 1965 technical report and is no longer used. Later work debates the size and cause of the effect; the line says "tends to", not "always".')
set_line('26. TheWrap,', '26. TheWrap, Kayla Cobb, "Clipping Viral Social Videos Has Become Big Business", Mar 27, 2026, https://www.thewrap.com/media-platforms/tv/creators-rise-of-clipping-explained/: "designed to look like fan-made content" (read word for word for v2). (`cases.md` C1.)')
set_line('- **No price or cost figures** are spoken.',
    '- **No price or cost figures** are spoken. Pay rates per view are left out on purpose, and Stanley\'s sales figure (v1 line 92) is cut. For line 90, show the chip only, not the CNBC headline, which has a sales figure in it.')
set_line('- **Voice budget:**', 'BUDGETLINE')
sub('LENGTHLINE', "Spoken words: 115 lines, about 1,380 words (about 7,700 characters). The stand-in recording runs 7:19 of voice alone (438.6 s, Kokoro am_fenrir), before any gaps, clip holds, timers or reveal pauses, which are the director's. Segment times below are v1's estimates, moved up for the two cut lines; the measured timeline replaces them.")
sub('BUDGETLINE', "- **Voice:** recorded with the local Kokoro stand-in (`../newcut/full/voice/`, one file per line, plus `voice.json`). v2 is about 7,700 characters for a later ElevenLabs pass; check the plan's remaining allowance then.")
(S / 'SCRIPT-v2.md').write_text(t, encoding='utf-8', newline='\r\n')
print('ok')
