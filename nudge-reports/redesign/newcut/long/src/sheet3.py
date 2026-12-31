"""Storyboard sheet from real frames of the HTML preview. Capture first:
  papercraft python -B src/capture.py frames <times...>   then   python -B src/sheet.py"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
B = [  # time, heading, what moves, where the eye goes, what is heard (v3)
 (1.0,  'Real clip, its own sound', 'Full frame. Clip audio only until the voice starts at 2.3 s.', 'Speed, centre.', 'His Mandarin, a riser, then a hit on "You\'ve seen this."'),
 (5.5,  'Real tower + sticker', 'Tilt up the real photo, "1,100 ft up" slams.', 'The spire, the sticker.', '"...eleven hundred feet above Shanghai."'),
 (7.0,  'Punch into the harness', 'Hard zoom on "safety harness", eases out.', 'The harness.', 'Boom hit. Beat running.'),
 (10.5, 'Swipe up to GTA 6', 'Feed swipe. Live blurred copy behind.', 'Dog on the jet ski.', 'Swipe. Clip audio stays muted.'),
 (14.6, 'Facts as stickers', '"GTA 6", "dog · jet ski · rescue" slam in.', 'Stickers, then the dog.', 'Hit on "dog".'),
 (17.3, '"Seen it" x2', 'Both clips slide in; a stamp on each.', 'Left stamp, right stamp.', 'Two latch clicks.'),
 (19.5, 'Freeze + flash', 'Grey, flash, punch. Ghost pops up big.', 'Ghost.', 'Tape stop, heavy hit, "Okay. Be honest."'),
 (21.3, '"Never watched it"', 'Stamp on the stream half.', 'The stamp.', 'Hit.'),
 (23.5, 'The stream, measured', 'Whip in. Stream plays live, bar fills to 5:39:54.', 'The counter.', 'Whoosh, progress, number lands.'),
 (25.2, '"A few seconds"', 'Bar zooms ~150x to the sliver.', 'Yellow sliver.', 'Zoom, hit.'),
 (27.2, 'Never played it', 'Whip. Game clip plays live; stamped.', 'Stamp, then ghost.', 'Whoosh, hit.'),
 (30.8, '"I don\'t own a PS5"', 'Talking head, sunburst turning, punch on PS5.', 'Ghost face.', 'Hit on "PS5".'),
 (33.2, 'Headlines slam in', 'Over the two clips, blurred and still moving.', 'Headline, headline.', 'Paper slams.'),
 (37.9, 'Title', 'Flash; each name slams with a drum hit.', 'IShowSpeed, then GTA 6.', 'Riser, slam, two drum hits.'),
 (40.2, '"I\'m your hunch"', 'Title steps back; ghost and name tag.', 'Ghost.', 'Groove back in.'),
 (46.0, 'The stream, cut', 'Whip. Live stream thumbnail, waveform, the peak.', 'Yellow peak.', 'Whoosh.'),
 (48.3, '"The loudest few seconds"', 'Sticker; scissors cut; chunk flies up.', 'The chunk.', 'Scissors, post blip.'),
 (50.4, 'One post, then another', 'Camera close on the posts, live clips in them.', 'The two posts.', 'Pop.'),
 (54.6, 'Everyone posts it', 'A live wall of 21 reposts, two waves, camera pulls back.', 'The whole wall.', 'Two ripples of pops.'),
 (56.6, '"It\'s a paid job"', 'Wall dims, "clippers" + loop, stamp.', 'Word, stamp.', 'Boom, hit.'),
 (59.0, 'The receipt', 'Whip. Real article (ad cropped out), highlighter.', 'Headline.', 'Highlighter, "Bloomberg reported..."'),
 (60.6, '"Paid by the view"', 'Push into the headline, MrBeast slides in, sticker.', 'Sticker.', 'Hit.'),
 (62.9, 'Same treatment', 'Flash. GTA clip + six reposts fly in.', 'Sticker.', 'Hit, pops.'),
 (64.0, 'Who says it', 'Whip to the marketplace\'s own page, over the live clip.', 'The page.', 'Whoosh.'),
 (69.0, 'Numbers on their words', '13, then a count to 13,494.', 'The card.', 'Tick, count-up, land.'),
 (73.6, '153.9M', 'Flash. Full screen over a live wall of the clip.', 'The number.', 'Riser, drum, count, slam.'),
 (79.0, 'Not Rockstar', 'Cards slam per word over the page, blurred. Rockstar crossed.', 'Red X.', 'Card hits, marker.'),
 (84.2, '"I didn\'t find one"', 'Case note types, stamp slams.', 'Stamp.', 'Typing, heavy latch.'),
 (86.95, 'Distributors', 'Strike, then the word slams.', 'DISTRIBUTORS.', 'Marker, hit.'),
 (89.6, 'Real soda machines', 'Whip to the photo, slow push, ghost in a cap.', 'Machines, cap.', '"It\'s a job." Pop.'),
 (92.4, 'The turn: one screen', 'Music drops. The real clip in a phone, a line-up wall.', 'The phone.', 'Boom drop, drone.'),
 (95.8, 'Who posted this?', 'Three silhouettes step in on "can\'t tell".', 'Header, silhouettes.', 'Pops, pulse.'),
 (97.6, 'Fan? Clipper? Brand?', 'Each suspect is lit on its word; dashed line to the post.', 'The lit suspect.', 'Spotlight clunks.'),
 (99.6, 'The old kind of ad', 'An ad in the same phone; the cursor skips it; it drops.', 'Skip button.', 'Click, swish.'),
 (101.6, 'The new kind', 'Feed swipes to our made-up stream; logo circled; brand suspect lit.', 'Logo, suspect 3.', 'Swipe, pop, marker.'),
 (103.7, 'The can on the desk', 'Can slides in, circled.', 'The can.', 'Glass slide.'),
 (107.6, 'The game, teased', 'Flash, sunburst on the beat, cards deal, timer.', 'Cards, timer.', 'Sting, card slides, timer.'),
 (110.0, 'Organic or marketing?', 'Two answers slam in.', 'Buttons.', 'Two hits. Fade to black.'),
]
if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'times':
    print(' '.join(str(b[0]) for b in B)); sys.exit()
F = lambda n, s: ImageFont.truetype(f'C:/Windows/Fonts/{n}', s)
fh, fb, fm = F('arialbd.ttf', 26), F('arial.ttf', 21), F('consolab.ttf', 22)
COLS, CW, CH, TH, PAD = 6, 480, 270, 150, 18
rows = (len(B) + COLS - 1) // COLS
W, H = COLS * (CW + PAD) + PAD, 150 + rows * (CH + TH + PAD) + PAD
S = Image.new('RGB', (W, H), (16, 16, 18)); d = ImageDraw.Draw(S)
d.text((PAD, 28), 'Why the Algorithm Keeps Showing You IShowSpeed and GTA 6: first 2 minutes, v3 (more energy)', font=F('arialbd.ttf', 40), fill=(242, 234, 219))
d.text((PAD, 86), 'Real frames from preview-2min-v3.html. Each cell: time, beat, MOVES/HOLDS · EYE · HEARD. Voice is a stand-in.', font=F('arial.ttf', 24), fill=(160, 160, 160))
def wrap(txt, font, w):
    out, line = [], ''
    for word in txt.split():
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=font) <= w: line = t
        else: out.append(line); line = word
    return out + [line]
for i, (t, head, mv, eye, heard) in enumerate(B):
    x, y = PAD + (i % COLS) * (CW + PAD), 150 + (i // COLS) * (CH + TH + PAD)
    im = Image.open(P/'frames3'/'b'/f't{t:07.2f}.jpg').convert('RGB').resize((CW, CH), Image.LANCZOS); S.paste(im, (x, y))
    d.rectangle([x, y, x + 92, y + 32], fill=(232, 56, 46)); d.text((x + 8, y + 4), f'{int(t // 60)}:{t % 60:04.1f}', font=fm, fill='white')
    ty = y + CH + 8; d.text((x, ty), head, font=fh, fill=(255, 212, 59)); ty += 32
    for lab, txt, col in (('', mv, (225, 225, 225)), ('EYE ', eye, (170, 200, 255)), ('HEARD ', heard, (180, 180, 180))):
        for j, ln in enumerate(wrap(lab + txt, fb, CW)[:2]):
            d.text((x, ty), ln, font=fb, fill=col); ty += 24
S.save(P/'storyboard-v3.jpg', quality=86); print(P/'storyboard-v3.jpg', S.size)
