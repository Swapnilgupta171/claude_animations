"""Storyboard sheet from real frames of the HTML preview. Capture first:
  papercraft python -B src/capture.py frames <times...>   then   python -B src/sheet.py"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
B = [  # time, heading, what moves / holds, where the eye goes, what is heard
 (1.0,  'Real clip, full frame', 'Only the footage moves. A source tag, nothing else.', 'Speed, centre.', 'His own Mandarin audio, then "You\'ve seen this."'),
 (5.9,  'Cutaway: the real tower', 'A 1.5 s tilt up a real photo.', 'The spire.', '"...eleven hundred feet above Shanghai"'),
 (8.4,  'Back to the clip', 'The clip\'s own cut to the glass walkway.', 'His feet on the glass.', '"...opening his stream in Mandarin."'),
 (11.45, 'Swipe up, like a feed', 'The whole frame scrolls up to the next post.', 'Follows the scroll.', 'A soft swipe.'),
 (15.0, 'GTA 6 dog, kept vertical', 'Real clip in its own shape, blurred copy behind.', 'Dog on the jet ski.', 'Game audio under "stranded way out at sea..."'),
 (21.0, 'Both, side by side', 'Two clips play. Nothing on top.', 'Left, then right.', '"You know both of these."'),
 (23.7, 'Freeze. The ghost cuts in', 'Clips stop and turn grey. Ghost pops up big.', 'Ghost, centre.', 'Tape-stop, then "Okay. Be honest."'),
 (27.6, 'The stream, measured', 'Bar fills, counter runs to 5:39:54.', 'Left to right along the bar.', '"It ran five hours and forty minutes." Beat starts.'),
 (30.4, '"You saw a few seconds"', 'Bar zooms ~150x to the sliver you saw.', 'The yellow sliver.', 'Zoom whoosh. Ghost peeks, bottom right.'),
 (32.6, 'Never played GTA 6', 'Real game frame holds. Ghost talks to camera.', 'Ghost, then the frame.', '"And most of you have never played GTA 6."'),
 (36.6, '"I don\'t own a PS5"', 'The one talking-head beat. Punch-in on the joke.', 'The ghost\'s face, then the footnote.', 'Small hit on "PS5".'),
 (39.4, 'Why do you know them?', 'Two real headlines drop and hold.', 'Headline, headline, little ghost.', 'Paper slides. "...already know them?"'),
 (43.6, 'Title, held still', 'Only a slow push. Big words land on the voice.', 'IShowSpeed, then GTA 6.', 'Slam, then the beat drops to a drone.'),
 (47.6, '"I\'m your hunch"', 'Title steps back. Ghost and name tag come in.', 'Ghost, centre bottom.', '"The little voice that goes: wait..."'),
 (50.6, '"Let\'s find out"', 'Poof: fedora and magnifier. Then it leaves.', 'The hat.', 'Poof, beat comes back.'),
 (56.3, 'Cut the loudest seconds', 'Waveform peak, two yellow cut lines.', 'The yellow peak.', 'Scissors on "cuts".'),
 (60.7, 'Everyone posts it', 'The one busy moment: 21 posts pop in.', 'The whole wall.', 'A ripple of pops and notification blips.'),
 (63.3, '"...called clippers"', 'Wall dims. One word holds, marker loop.', 'The word.', 'A soft boom.'),
 (68.4, 'The receipt', 'Real article, slow push, highlighter, MrBeast photo.', 'Headline, then the photo.', 'Drums out. "Bloomberg reported..."'),
 (72.2, 'The marketplace\'s own page', 'Real page drops in and holds.', 'Its headline.', '"GTA 6 got the same treatment."'),
 (84.6, 'Numbers land on their words', 'Each figure appears or counts on the word that says it.', 'Top to bottom of the card.', 'Count-ups, number lands.'),
 (90.6, 'Who paid. Not Rockstar.', 'Cards drop one per word. Rockstar is crossed out.', 'Left to right, then the red X.', 'Card taps, marker.'),
 (95.8, '"I didn\'t find one"', 'Case note types itself, then the stamp.', 'The stamp.', 'Typing, a heavy latch, drums out.'),
 (98.9, 'Villains to distributors', 'Strike, then the new word stamps in.', 'VILLAINS, then DISTRIBUTORS.', '"So no, clippers aren\'t villains."'),
 (103.0, 'Real soda machines', 'Photo holds with a slow push. Ghost pops in wearing a cap.', 'Machines, then the cap.', '"It\'s a job." A comic pop.'),
 (111.7, 'The turn: you can\'t tell', 'Music drops. One post on black. Questions land in one spot.', 'The post, then the question.', 'Low drone, heartbeat pulse.'),
 (114.1, 'The old kind of ad', 'A cursor skips it.', 'The Skip button.', 'Click.'),
 (118.4, 'The new kind: logo + can', 'Our own cartoon streams. A logo, then a can, each circled.', 'Corner, then desk.', '"...the logo in the corner. Or the can on the desk."'),
 (124.9, 'The game, teased', 'Cards deal, a 3 s timer, two answers slam in.', 'Cards, timer, buttons.', 'Playful sting, timer, two hits.'),
 (128.2, 'Hand-off to the game', 'Ghost holds, then fade to black.', 'The ghost.', '"Let\'s see how good your hunch really is."'),
]
if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'times':
    print(' '.join(str(b[0]) for b in B)); sys.exit()
F = lambda n, s: ImageFont.truetype(f'C:/Windows/Fonts/{n}', s)
fh, fb, fm = F('arialbd.ttf', 26), F('arial.ttf', 21), F('consolab.ttf', 22)
COLS, CW, CH, TH, PAD = 5, 560, 315, 150, 18
rows = (len(B) + COLS - 1) // COLS
W, H = COLS * (CW + PAD) + PAD, 150 + rows * (CH + TH + PAD) + PAD
S = Image.new('RGB', (W, H), (16, 16, 18)); d = ImageDraw.Draw(S)
d.text((PAD, 28), 'Why the Algorithm Keeps Showing You IShowSpeed and GTA 6: first 2 minutes, new direction', font=F('arialbd.ttf', 40), fill=(242, 234, 219))
d.text((PAD, 86), 'Real frames from preview-2min.html. Each cell: time, beat, MOVES/HOLDS · EYE · HEARD. Voice is a stand-in.', font=F('arial.ttf', 24), fill=(160, 160, 160))
def wrap(txt, font, w):
    out, line = [], ''
    for word in txt.split():
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=font) <= w: line = t
        else: out.append(line); line = word
    return out + [line]
for i, (t, head, mv, eye, heard) in enumerate(B):
    x, y = PAD + (i % COLS) * (CW + PAD), 150 + (i // COLS) * (CH + TH + PAD)
    im = Image.open(P/'frames'/f't{t:07.2f}.jpg').convert('RGB').resize((CW, CH), Image.LANCZOS); S.paste(im, (x, y))
    d.rectangle([x, y, x + 92, y + 32], fill=(232, 56, 46)); d.text((x + 8, y + 4), f'{int(t // 60)}:{t % 60:04.1f}', font=fm, fill='white')
    ty = y + CH + 8; d.text((x, ty), head, font=fh, fill=(255, 212, 59)); ty += 32
    for lab, txt, col in (('', mv, (225, 225, 225)), ('EYE ', eye, (170, 200, 255)), ('HEARD ', heard, (180, 180, 180))):
        for j, ln in enumerate(wrap(lab + txt, fb, CW)[:2]):
            d.text((x, ty), ln, font=fb, fill=col); ty += 24
S.save(P/'storyboard.jpg', quality=86); print(P/'storyboard.jpg', S.size)
