"""storyboard.jpg + STORYBOARD.md from shots.json and the shot PNGs."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
H = Path(__file__).resolve().parent.parent
J = json.loads((H/'shots.json').read_text(encoding='utf8')); L = J['shots']
F = lambda n, s: ImageFont.truetype(str(H/'assets/fonts'/n), s)
fb, fl, fn, ft = F('Inter-Black.otf', 34), F('Inter-ExtraBold.otf', 27), F('Inter-ExtraBold.otf', 23), F('Inter-Black.otf', 56)
cw, iw, ih, g, cols, th = 460, 440, 782, 26, 6, 330
rows = -(-len(L)//cols); W = cols*cw+(cols+1)*g; HH = 130+rows*(ih+th+g)+g
S = Image.new('RGB', (W, HH), '#FEF2E1'); d = ImageDraw.Draw(S)
d.text((g, 34), 'SHORT 1   Why IShowSpeed is everywhere you look', font=ft, fill='#050505'); d.text((W-g, 58), f"{len(L)} shots, {J['total']:.0f} seconds", font=fb, fill='#B3020E', anchor='ra')
def wrap(t, f, w):
    out, cur = [], ''
    for x in t.split():
        if d.textlength((cur+' '+x).strip(), font=f) > w: out.append(cur); cur = x
        else: cur = (cur+' '+x).strip()
    return out+[cur]
tm = lambda s: f'{s:.1f}'
for i, s in enumerate(L):
    x, y = g+(i % cols)*(cw+g), 130+(i//cols)*(ih+th+g)
    im = Image.open(H/s['file']).convert('RGB').resize((iw, ih), Image.LANCZOS); d.rectangle((x-4, y-4, x+iw+4, y+ih+4), fill='#050505'); S.paste(im, (x, y))
    yy = y+ih+14; n = str(s['n']); d.rounded_rectangle((x, yy, x+62, yy+46), 10, fill='#050505'); d.text((x+31, yy+23), n, font=fb, fill='#FCDC04', anchor='mm'); d.text((x+76, yy+23), f"{tm(s['t0'])} to {tm(s['t0']+s['d'])} s", font=fl, fill='#5B5349', anchor='lm')
    yy += 58
    for ln in wrap('"'+s['line']+'"', fl, iw): d.text((x, yy), ln, font=fl, fill='#050505'); yy += 33
    yy += 6
    for ln in wrap(s['moves'], fn, iw): d.text((x, yy), ln, font=fn, fill='#B3020E'); yy += 28
    if yy > y+ih+th+g: print('text overflow', s['id'], yy-(y+ih+th))
S.save(H/'storyboard.jpg', quality=90); print(S.size)
o = ['# Storyboard: Why IShowSpeed is everywhere you look', '', f"{len(L)} shots, {J['total']:.1f} seconds. Times follow the voice in `../preview1/timeline.json`. The pictures are in `storyboard.jpg`.", '', '| Shot | Time | Spoken line | Framing | What moves | Mascot | Source label | Sound | Into the next shot |', '|---|---|---|---|---|---|---|---|---|']
for s in L:
    m = s['mascot']; mt = 'absent' if m['absent'] else m['where']+(', '+' + '.join(m['costume']) if m['costume'] else ', plain')
    o.append(f"| {s['n']} | {s['t0']:.1f} to {s['t0']+s['d']:.1f} s | {s['line']} | {s['camera']} | {s['moves']} | {mt} | {s['source'] or 'none'} | {s['sound']} | {s['transition']} |")
(H/'STORYBOARD.md').write_text('\n'.join(o)+'\n', encoding='utf8')
