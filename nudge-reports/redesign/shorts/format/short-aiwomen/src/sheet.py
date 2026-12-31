"""Storyboard: one frame per beat with time, words and what happens. -> ../storyboard.jpg
Needs frames first: papercraft python src/capture.py tmp/board <the BEATS times>  (this script prints that command when frames are missing)
python -B src/sheet.py"""
import json, sys, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
F = Path(__file__).resolve().parent.parent
TL = json.load(open(F / 'assets' / 'timeline.json'))
BEATS = [(.6, 'Hook: her own video, full screen. Credit slip names the poster.'), (1.25, '"bad hair day": a rain cloud pops over her head.'),
 (2.6, 'Freeze on "days": grey, halftone, panel drops onto yellow.'), (3.4, 'Stamp: AI.'), (4.05, 'The frozen panel flies into tile 1.'),
 (5.2, 'Woman 1 says the line, her own sound. Karaoke strip lights each word.'), (7.3, 'Woman 2 pops in, same line. ×2.'),
 (9.3, 'Women 3 and 4 say it together. ×4.'), (11.3, 'Freeze: four women. Numbers bounce.'), (12.9, '"Same hands": red marker rings on the hands.'),
 (14.0, '"Same metal bottle": yellow rings + red string (3 of 4 have it in shot). Camera pushes.'), (15.0, 'Our typeset card of the creator\'s page, source named. Nudge as detective.'),
 (17.5, '"script ... hair oil ad": push in, highlighter, AD stamp.'), (18.7, 'One text box types the line; GENERATE.'), (20.3, 'No camera, no actor: red X on each.'),
 (21.8, 'Quote card, word for word: "Looks like a real TikTok, not an ad."'), (24.0, 'The AD sticker peels off on "not an ad".'),
 (26.3, 'At least two: ONE TEXT PROMPT tags on our identical drawn figures.'), (28.0, 'The other two: sketch + "?". Nudge shrugs.'),
 (29.7, 'Back to your feed: swipe to a stranger in her bedroom (our drawing).'), (32.0, '"tried everything" bubble. Detective Nudge side-eyes.'),
 (33.1, 'Big detective: the magnifier finds the pixels. "existing".'), (34.9, 'He turns the lens on us. End.')]
d = F / 'tmp' / 'board'
missing = [t for t, _ in BEATS if not (d / f't{t:06.2f}.jpg').exists()]
if missing: print('capture first:', 'src/capture.py tmp/board ' + ' '.join(str(t) for t, _ in BEATS)); sys.exit(1)
def say(t):
    for l in TL['lines']:
        if l['t0'] - .15 <= t < l['t0'] + l['dur'] + .35: return '“' + l['text'] + '”'
    c = TL['clip']
    if c['t0'] <= t < c['t1']: return '(the women) “Humidity has declared war on my hair”'
    return ''
cols, tw = 6, 300; th = tw * 16 // 9; cap = 150; head = 90
rows = (len(BEATS) + cols - 1) // cols
im = Image.new('RGB', (cols * (tw + 16) + 16, head + rows * (th + cap + 16)), (16, 17, 19)); dr = ImageDraw.Draw(im)
def font(n, bold=False):
    for f in (['arialbd.ttf'] if bold else []) + ['arial.ttf']:
        try: return ImageFont.truetype(f, n)
        except Exception: pass
    return ImageFont.load_default()
dr.text((16, 18), "Short: She Isn't Real. She's a Hair Oil Ad.  Storyboard of the browser preview (" + f"{TL['total']:.1f}" + " s). Nothing rendered.", fill=(255, 212, 59), font=font(30, True))
dr.text((16, 56), 'Stand-in voice. Frames from preview.html. Our cards and drawings are labelled as ours on screen.', fill=(170, 170, 170), font=font(20))
for i, (t, note) in enumerate(BEATS):
    x, y = 16 + (i % cols) * (tw + 16), head + (i // cols) * (th + cap + 16)
    im.paste(Image.open(d / f't{t:06.2f}.jpg').resize((tw, th)), (x, y))
    dr.rectangle((x, y, x + 74, y + 28), fill=(0, 0, 0)); dr.text((x + 6, y + 4), f'{t:.1f}s', fill=(255, 255, 255), font=font(18, True))
    yy = y + th + 6
    for ln in textwrap.wrap(note, 34)[:3]: dr.text((x, yy), ln, fill=(235, 235, 235), font=font(17, True)); yy += 21
    for ln in textwrap.wrap(say(t), 38)[:3]: dr.text((x, yy), ln, fill=(255, 212, 59), font=font(16)); yy += 19
im.save(F / 'storyboard.jpg', quality=86); print(F / 'storyboard.jpg', im.size)
