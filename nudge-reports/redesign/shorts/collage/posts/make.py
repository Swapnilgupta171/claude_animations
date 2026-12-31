"""Post text for every collage reel: topic, Instagram caption, YouTube title + description. Writes <n>.txt files (Instagram caption = what goes to the phone)."""
from pathlib import Path
H=Path(__file__).parent
V='Voice made with ElevenLabs (elevenlabs.io).';VS='Voice: AI narration.'
SP='IShowSpeed by Chin Yu Chu (CC BY-SA 2.0, our cut-out shared under the same licence)';JP='by James Parker (CC BY 2.0)';MB='MrBeast by Tyren Redd (CC BY 4.0)'
R=[
('1','preview1','Why IShowSpeed is everywhere you look','clipping: people paid to flood your feed',
 'You never searched for IShowSpeed. So why do you know his face?',
 'He streams for hours. Clippers cut out the loudest few seconds and post them everywhere. You didn’t find him. You got delivered.\n\nWhere did you first see him: a stream, or a clip you never asked for?',
 f'Sources: Digiday (May 2025), Bloomberg (Oct 2025), the stream on YouTube.\nPhotos, cut out from the originals, via Wikimedia Commons: {SP} and {JP}; {MB}.\nNot affiliated with or endorsed by anyone shown. {V}',
 '#ishowspeed #clipping #influencermarketing #viralmarketing #marketing'),
('2','short2','He Drank Juice on a Skateboard... and Got a Truck','how Ocean Spray answered a viral video',
 'His car broke down, so he took a skateboard and a bottle of juice. Then the brand showed up with a truck.',
 'The first video was his. So whose was the second?\n\nWhat did a brand do that actually made you like them? (No trucks required.)',
 f'Source: ABC7 (Oct 2020).\nNot affiliated with or endorsed by anyone mentioned. {V}',
 '#oceanspray #fleetwoodmac #viralmarketing #brandstrategy #marketing'),
('3','short3','The new way brands are buying streamers','Expedia x IShowSpeed: a sponsored stream with no script',
 'Expedia sponsored a 12-hour IShowSpeed livestream and gave him no script. Sounds insane, right?',
 'The stream isn’t the ad. The stream is the mine. The clips are the gold.\n\nIf there’s no script, is it still an ad? Argue below.',
 f'Sources: Hotel Dive and Digiday (May 2026).\nPhotos, cut out from the originals, via Wikimedia Commons: {SP} and {JP}.\nNot affiliated with or endorsed by anyone shown. {V}',
 '#ishowspeed #expedia #influencermarketing #brandstrategy #marketing'),
('4','short4','Nobody Tells You It’s an Ad','affiliate links nobody mentions',
 'About 9 in 10 YouTube videos with affiliate links didn’t say so in the description.',
 'Princeton researchers went through half a million videos to find out. It’s 2017 data, and they only read the text, so some may have said it out loud.\n\nCheck the last video that made you buy something. Did it say?',
 f'Sources: Mathur, Narayanan and Chetty, Princeton (arxiv.org/abs/1803.08488); FTC, Disclosures 101.\nNo affiliate links here. {V}',
 '#affiliatemarketing #influencermarketing #consumerpsychology #medialiteracy #advertising'),
('5','short5','How To Make An Ad That Doesn’t Look Like One','the Polymarket lawsuit (allegations, nothing proven)',
 'Want to make an ad that doesn’t look like an ad? A lawsuit claims there were instructions.',
 'These are allegations. Nothing has been proven in court, and the case is still open. Polymarket says it’s auditing its promotional content.\n\nWould you have spotted it? Honest answers only.',
 f'Sources: the complaint, NACA v. Polymarket, D.C. Superior Court (consumeradvocates.org); Front Office Sports (26 Jun 2026). Checked 23 Dec 2026.\n{V}',
 '#polymarket #clipping #influencermarketing #medialiteracy #advertising'),
('6','short6','Why TikTok Figures You Out in 2 Hours','how the feed learns you from what you slow down on',
 'A hundred bots joined TikTok. None of them said what they liked. It worked them out in under two hours.',
 'They didn’t tell it anything. They just slowed down.\n\nWhat’s the weirdest thing your feed thinks you’re into?',
 f'Source: The Wall Street Journal’s 2021 test, as reported by Tubefilter (21 Jul 2021). TikTok said bots aren’t like real people.\nNot affiliated with TikTok. {VS}',
 '#tiktok #algorithm #socialmedia #medialiteracy #consumerpsychology'),
('7','short7','The Truth Behind The Viral Stanley Cup Car Fire','the Stanley reply: luck, or marketing?',
 'Her car burned down. Her Stanley cup still had ice in it. Then the company’s president replied.',
 'I found nothing that says her video was paid for. The reply, though? That’s marketing.\n\nLuck or marketing? Pick one.',
 f'Sources: ABC7 (20 Nov 2023), Scripps, Marketing Dive (Nov 2023), CNBC (23 Dec 2023).\nNot affiliated with or endorsed by anyone mentioned. {VS}',
 '#stanleytumbler #stanleyquencher #viralmarketing #brandstrategy #marketing'),
('8','short8','This MrBeast Clip Had One Weird Rule','the game playing under the clip',
 'MrBeast dares a comedian to dunk. But look under the clip.',
 'The little game playing underneath wasn’t random. Bloomberg reports that putting it there was a requirement.\n\nHow many of these have you scrolled past?',
 f'Source: Bloomberg (28 Oct 2025). The story doesn’t say whether it was labeled as an ad.\nPhoto, cut out from the original, via Wikimedia Commons: {MB}. The game character is our own drawing.\nNot affiliated with or endorsed by anyone shown. {VS}',
 '#mrbeast #druski #clipping #viralmarketing #marketing')]
A='# Comic Collage reels: post text\n\nInstagram allows 5 hashtags. Tags chosen 2026-12-23 from best-hashtags.com (counts there are from 2024-25).\n'
for k,n,title,topic,hook,body,src,tags in R:
    c=f'{hook}\n\n{body}\n\n{src}\n\n{tags}';assert len(c)<=2200 and tags.count('#')==5
    (H/f'{n}.txt').write_text(c,encoding='utf8');(H/f'{n}.head.txt').write_text(f'REEL {k}: {title}\nTopic: {topic}',encoding='utf8')
    A+=f'\n## {k}. {title}\nTopic: {topic}. File: `reels/{n}/{n}.mp4`\n\n```text\n{c}\n```\n'
(H/'POSTS.md').write_text(A,encoding='utf8');print([len((H/f'{r[1]}.txt').read_text(encoding="utf8")) for r in R])
