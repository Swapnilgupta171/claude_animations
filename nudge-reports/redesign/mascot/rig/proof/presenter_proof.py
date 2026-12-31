"""Presenter-mode proof: the mascot small, at the bottom of the frame, over placeholder footage.
Writes ../presenter-proof.mp4 (1920x1080, 30 fps, ~6.8 s). Uses vo/visemes.json from the rig proof.
  python presenter_proof.py            full render + mix
  python presenter_proof.py stills 1.0 2.0 ...
Shows: absent state, slide-in bottom-right at 28 % height, eyes on a card in the content area,
pointing hand, drop-out exit, pop-in 'peeking' bottom-left (cropped by the frame), pop-out exit.
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from rig import Rig, Presenter, ease

W, H, FPS, DUR = 1920, 1080, 30, 6.8
VIS = {v['id']: v for v in json.load(open(HERE / 'vo' / 'visemes.json'))}
FONT = HERE.parents[1] / 'preview' / 'work' / 'fonts' / 'Inter-ExtraBold.otf'
INK = (16, 14, 14, 255); CREAM = (253, 243, 228, 255)

A = dict(pr=Presenter('bottom-right', height=0.28), enter=(0.7, 'slide'), exit=(3.05, 'drop'), line=('p2', 1.35),
         hands={'L': dict(shape='pointing', rot=6)}, pose='neutral', target=(760, 430))
B = dict(pr=Presenter('bottom-left', height=0.36, peek=0.32), enter=(3.75, 'pop'), exit=(6.25, 'pop'), line=('p3', 4.4),
         hands={}, pose='skeptical', target=(1060, 380), costume='detective')
for s in (A, B):
    s['R'] = Rig(scale=s['pr'].rig_scale)


def font(n):
    return ImageFont.truetype(str(FONT), n)


def footage(t):
    """Placeholder 'b-roll': drifting diagonal stripes in muted colours + label. No real footage."""
    im = Image.new('RGB', (W, H), (70, 84, 98))
    d = ImageDraw.Draw(im)
    off = int(t * 40) % 160
    for x in range(-H - 160, W + 160, 160):
        d.polygon([(x + off, 0), (x + off + 80, 0), (x + off + 80 + H, H), (x + off + H, H)], fill=(78, 93, 108))
    d.text((40, 36), 'B-ROLL / FOOTAGE PLACEHOLDER', font=font(30), fill=(150, 165, 180))
    im = im.convert('RGBA')
    # a content card in the main area
    cw, ch = 560, 300
    cx, cy = 760, 430
    u = ease((t - 0.2) / 0.4)
    c = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); dc = ImageDraw.Draw(c)
    dc.rounded_rectangle([0, 0, cw - 1, ch - 1], 24, fill=CREAM, outline=INK, width=7)
    dc.text((28, 22), 'CARD IN THE CONTENT AREA', font=font(30), fill=INK)
    dc.rounded_rectangle([28, 90, cw - 28, 140], 12, fill=(255, 200, 40, 255), outline=INK, width=5)
    dc.rounded_rectangle([28, 160, cw - 160, 200], 12, fill=(225, 215, 195, 255), outline=INK, width=5)
    dc.rounded_rectangle([28, 220, cw - 260, 260], 12, fill=(225, 215, 195, 255), outline=INK, width=5)
    c.putalpha(c.getchannel('A').point(lambda v: int(v * u)))
    im.alpha_composite(c, (cx - cw // 2, cy - ch // 2))
    # second card for the peeking shot
    if t > 3.5:
        u2 = ease((t - 3.5) / 0.4)
        c2 = Image.new('RGBA', (420, 240), (0, 0, 0, 0)); d2 = ImageDraw.Draw(c2)
        d2.rounded_rectangle([0, 0, 419, 239], 24, fill=(64, 170, 160, 255), outline=INK, width=7)
        d2.text((26, 24), 'PAID?', font=font(64), fill=INK)
        c2.putalpha(c2.getchannel('A').point(lambda v: int(v * u2)))
        im.alpha_composite(c2, (1060 - 210, 380 - 120))
    return im


def mouth(lid, t0, t):
    v = VIS[lid]; lt = t - t0
    if 0 <= lt < v['dur']:
        for a, b, m in v['visemes']:
            if a <= lt < b: return m
        return 'closed'
    return None


def blink(t, times):
    for tb in times:
        u = (t - tb) / 0.2
        if 0 <= u <= 1:
            return 1.0 if 0.3 < u < 0.5 else (u / 0.3 if u <= 0.3 else 1 - (u - 0.5) / 0.5)
    return 0.0


def frame(t):
    sc = footage(t)
    for s in (A, B):
        pr, R = s['pr'], s['R']
        if not pr.visible(t, s['enter'], s['exit']): continue
        lid, t0 = s['line']
        tgt = pr.scene_to_canvas(R, *s['target'])
        k = ease((t - (s['enter'][0] + 0.35)) / 0.3)        # glance at the viewer first, then at the card
        P = R._pose(s['pose'])
        vc = R._look_vec(P, {'at': tgt}, 'L'); vv = (0.0, 0.05)
        look = (vv[0] + (vc[0] - vv[0]) * k, vv[1] + (vc[1] - vv[1]) * k)
        im = R.render_frame(pose=s['pose'], mouth=mouth(lid, t0, t), eyes=dict(look=look, blink=blink(t, (s['enter'][0] + 0.9,))),
                            costume=s.get('costume'), hands=s['hands'], t=t)
        pr.composite(sc, im, R, t, s['enter'], s['exit'])
    return sc.convert('RGB')


def render():
    out = HERE / 'presenter_video.mp4'
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                          '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', str(out)],
                         stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); p.wait()
    sfx = {q.stem: q for q in Path(r'D:\cluade-animations\studio\sfx\wyzowl\sounds').rglob('*.wav')}
    cues = [(A['line'][1], VIS['p2']['wav'], 0), (B['line'][1], VIS['p3']['wav'], 0),
            (A['enter'][0], str(sfx.get('move-spring', '')), -10), (A['exit'][0], str(sfx.get('whoosh-fast-soft', '')), -12),
            (B['enter'][0], str(sfx.get('pop-medium-in', '')), -10), (B['exit'][0], str(sfx.get('pop-small-out', '')), -10)]
    ins, fl, lb = [], [], []
    for i, (t0, f, db) in enumerate([c for c in cues if c[1]]):
        ins += ['-i', f]; ms = int(t0 * 1000)
        fl.append(f'[{i}:a]aresample=48000,volume={db}dB,adelay={ms}|{ms}[a{i}]'); lb.append(f'[a{i}]')
    fl.append(f"{''.join(lb)}amix=inputs={len(lb)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR},loudnorm=I=-15:TP=-1.5[out]")
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '[out]',
                           '-ar', '48000', '-ac', '2', str(HERE / 'presenter_mix.wav')])
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(out), '-i', str(HERE / 'presenter_mix.wav'),
                           '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', str(HERE.parent / 'presenter-proof.mp4')])
    print('wrote', HERE.parent / 'presenter-proof.mp4')


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'stills':
        (HERE / 'stills').mkdir(exist_ok=True)
        for a in sys.argv[2:]:
            frame(float(a)).save(HERE / 'stills' / f'pres_{a}.png'); print('still', a)
    else:
        render()
