"""Rig proof video: rig-proof.mp4 (1920x1080, 30 fps, ~11 s).
Needs proof/vo/visemes.json from:  venv python ../lipsync.py lines.json vo
Run:  python proof.py            (full render + mix)
      python proof.py stills 1.0 4.4 ...   (check frames to proof/stills)
Shows: lip-sync with M/B/P closures, eyes viewer -> card, blinks, pointing hand, two costume
changes (detective with a held magnifier, magician with a held wand), idle float, tail sway.
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from rig import Rig, place, scene_to_canvas, canvas_to_scene, ease

W, H, FPS, DUR = 1920, 1080, 30, 11.0
SCALE = 0.66
R = Rig(scale=SCALE)
VIS = {v['id']: v for v in json.load(open(HERE / 'vo' / 'visemes.json'))}
LINE_AT = {'p1': 0.45, 'p2': 4.45, 'p3': 6.45, 'p4': 8.45}
CHAR_X, CHAR_Y = 620, 1035          # scene point for the tail tip anchor
FONT = HERE.parents[1] / 'preview' / 'work' / 'fonts' / 'Inter-ExtraBold.otf'
INK = (16, 14, 14, 255); CREAM = (253, 243, 228, 255); PAPER = (240, 232, 216, 255); TEAL = (64, 170, 160, 255)
T_CARD, T_LOOK, T_POOF1, T_POOF2, T_END_POSE = 3.45, 3.75, 6.05, 8.05, 10.25
CARD_C = (1420, 470)


def font(s):
    return ImageFont.truetype(str(FONT), s)


# ---------------------------------------------------------------- static art
def backdrop():
    im = Image.new('RGBA', (W, H), PAPER)
    d = ImageDraw.Draw(im)
    for x in range(0, W, 60): d.line([(x, 0), (x, H)], fill=(228, 218, 200, 255), width=1)
    for y in range(0, H, 60): d.line([(0, y), (W, y)], fill=(228, 218, 200, 255), width=1)
    d.text((40, 1030), 'RIG PROOF · placeholder art · internal', font=font(22), fill=(150, 140, 125, 255))
    return im


def card_img():
    w, h = 620, 420
    im = Image.new('RGBA', (w + 20, h + 20), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([14, 16, w + 14, h + 16], 28, fill=(0, 0, 0, 60))
    d.rounded_rectangle([4, 4, w, h], 28, fill=CREAM, outline=INK, width=8)
    d.rounded_rectangle([4, 4, w, 80], 28, fill=TEAL, outline=INK, width=8)
    d.rectangle([12, 60, w - 8, 80], fill=TEAL); d.line([(4, 80), (w, 80)], fill=INK, width=8)
    d.text((32, 18), 'PLACEHOLDER CARD', font=font(36), fill=INK)
    for i, v in enumerate((0.35, 0.6, 0.95)):
        x0 = 70 + i * 170; bh = int(250 * v)
        d.rounded_rectangle([x0, 380 - bh, x0 + 110, 380], 10, fill=(255, 200, 40, 255) if i == 2 else (220, 210, 190, 255), outline=INK, width=6)
    return im


BG = backdrop(); CARD = card_img()


def poof(scene, cx, cy, u):
    """u: 0..1 progress. Puffy ink-outlined cloud that swells then breaks up."""
    if u <= 0 or u >= 1: return
    rng = np.random.default_rng(7)
    S = 2
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    big = Image.new('RGBA', (W // S, H // S), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
    grow = ease(min(1, u / 0.35)); fade = 1 - ease((u - 0.45) / 0.55)
    puffs = []
    for i in range(14):
        a = 2 * math.pi * i / 14 + rng.uniform(-.2, .2)
        rr = rng.uniform(170, 280) * grow
        drift = 1 + 0.5 * ease((u - 0.4) / 0.6)
        x = cx + math.cos(a) * rr * drift; y = cy + math.sin(a) * rr * 0.8 * drift
        r = rng.uniform(95, 150) * grow * (0.4 + 0.6 * fade)
        puffs.append((x / S, y / S, r / S))
    puffs.append((cx / S, cy / S, 240 * grow * fade / S))
    for x, y, r in puffs:
        if r > 1: d.ellipse([x - r - 5, y - r - 5, x + r + 5, y + r + 5], fill=INK)
    for x, y, r in puffs:
        if r > 1: d.ellipse([x - r, y - r, x + r, y + r], fill=CREAM)
    big = big.resize((W, H), Image.LANCZOS)
    a = np.asarray(big).copy(); a[..., 3] = (a[..., 3] * max(0, fade)).astype(np.uint8)
    scene.alpha_composite(Image.fromarray(a))
    # sparkles
    dd = ImageDraw.Draw(scene)
    for i in range(6):
        ang = i * 1.05 + 0.3; rr = 300 * ease(u)
        x, y = cx + math.cos(ang) * rr, cy + math.sin(ang) * rr * 0.8
        s = 18 * (1 - u)
        if s > 1:
            dd.polygon([(x, y - s), (x + s * .3, y - s * .3), (x + s, y), (x + s * .3, y + s * .3), (x, y + s), (x - s * .3, y + s * .3), (x - s, y), (x - s * .3, y - s * .3)], fill=(255, 200, 40, 255), outline=INK)


# ---------------------------------------------------------------- timeline
def mouth_at(t):
    for lid, t0 in LINE_AT.items():
        v = VIS[lid]
        if t0 <= t < t0 + v['dur']:
            lt = t - t0
            for a, b, m in v['visemes']:
                if a <= lt < b: return m
            return 'closed'
    return None


def speaking(t):
    return any(t0 <= t < t0 + VIS[l]['dur'] for l, t0 in LINE_AT.items())


def blink_at(t):
    for tb in (1.55, 4.35, 7.95, 9.9):
        u = (t - tb) / 0.2
        if 0 <= u <= 1:
            return 1.0 if 0.3 < u < 0.5 else (u / 0.3 if u <= 0.3 else 1 - (u - 0.5) / 0.5)
    return 0.0


def state(t):
    """Everything the rig needs at time t."""
    s = dict(pose='front', costume='plain', hands={}, brow=0.0, look='viewer', mouth=None)
    if t >= 1.7: s['pose'] = 'reveal'
    if t >= 3.5:
        s['pose'] = 'neutral'
        s['hands'] = {'R': dict(shape='pointing', at=(1000, 700), rot=-8)}
    if t >= T_POOF1 + 0.14:
        s.update(pose='skeptical', costume='detective', hands={'L': 'relaxed'})
    if t >= T_POOF2 + 0.14:
        s.update(pose='aha', costume='magician', hands={})
    if t >= T_END_POSE:
        s.update(pose='reveal')
    # eyes: viewer -> card, back to viewer for the magician
    card_canvas = scene_to_canvas(R, CARD_C[0], CARD_C[1], CHAR_X, CHAR_Y)
    P = R._pose(s['pose'])
    v_card = R._look_vec(P, {'at': card_canvas}, 'L')
    v_view = (0.0, 0.05)
    k = ease((t - T_LOOK) / 0.4)
    if t >= T_POOF2 + 0.14: k = 1 - ease((t - (T_POOF2 + 0.6)) / 0.35)
    s['look'] = (v_view[0] + (v_card[0] - v_view[0]) * k, v_view[1] + (v_card[1] - v_view[1]) * k)
    # brows on emphasis words
    for tb, amt in ((0.45 + 1.15, 0.8), (6.45 + 0.0, 0.6), (8.45, 1.0)):
        u = (t - tb) / 0.6
        if 0 <= u <= 1: s['brow'] = amt * math.sin(math.pi * u)
    m = mouth_at(t)
    s['mouth'] = m if m else (None)
    return s


POSE_CHANGES = [1.7, 3.5, T_POOF1 + 0.14, T_POOF2 + 0.14, T_END_POSE]


def frame(t):
    sc = BG.copy()
    # card
    if t >= T_CARD:
        u = ease((t - T_CARD) / 0.45)
        x = int(CARD_C[0] - CARD.width / 2 + (1 - u) * 900); y = int(CARD_C[1] - CARD.height / 2)
        sc.alpha_composite(CARD, (x, y))
    s = state(t)
    im = R.render_frame(pose=s['pose'], mouth=s['mouth'], eyes=dict(look=s['look'], blink=blink_at(t), brow=s['brow']),
                        costume=s['costume'], hands=s['hands'], t=t)
    # idle float + pose-change bounce + shrink through each poof
    bob = 10 * math.sin(2 * math.pi * t / 2.4)
    rot = 1.5 * math.sin(2 * math.pi * t / 3.3)
    k = 1.0
    for tc in POSE_CHANGES:
        u = (t - tc) / 0.3
        if 0 <= u <= 1: k *= 1 + 0.035 * math.sin(math.pi * u) * (1 - u) * 2.2
    for tp in (T_POOF1, T_POOF2):
        u = (t - tp) / 0.32
        if 0 <= u <= 1: k *= 1 - 0.18 * math.sin(math.pi * u)
    place(sc, im, R, CHAR_X, CHAR_Y + bob, rot=rot, scale=k)
    for tp in (T_POOF1, T_POOF2):
        px, py = canvas_to_scene(R, 650, 560, CHAR_X, CHAR_Y)
        poof(sc, px, py, (t - tp + 0.05) / 0.75)
    return sc.convert('RGB')


def render():
    out = HERE / 'video_only.mp4'
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                          '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', str(out)],
                         stdin=subprocess.PIPE)
    n = int(DUR * FPS)
    for i in range(n):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 30 == 0: print('frame', i, '/', n, flush=True)
    p.stdin.close(); p.wait()


SFX = Path(r'D:\cluade-animations\studio\sfx\wyzowl\sounds')


def mix():
    idx = {q.stem: q for q in SFX.rglob('*.wav')}
    cues = [(0.05, 'pop-medium-in', -10), (1.7, 'pop-small-in', -12), (3.45, 'whoosh-fast-soft', -10),
            (3.5, 'pop-small-in', -12), (T_POOF1, 'appear-poof', -6), (T_POOF1 + 0.15, 'shimmer-short-sparkle', -12),
            (T_POOF2, 'appear-poof', -6), (T_POOF2 + 0.15, 'shimmer-short-sparkle', -12), (T_END_POSE, 'pop-small-in', -12)]
    inputs, filters, labels = [], [], []
    k = 0
    for lid, t0 in LINE_AT.items():
        inputs += ['-i', VIS[lid]['wav']]
        filters.append(f'[{k}:a]aresample=48000,adelay={int(t0 * 1000)}|{int(t0 * 1000)}[a{k}]'); labels.append(f'[a{k}]'); k += 1
    for t0, name, db in cues:
        if name not in idx: print('missing sfx', name); continue
        inputs += ['-i', str(idx[name])]
        filters.append(f'[{k}:a]aresample=48000,volume={db}dB,adelay={int(t0 * 1000)}|{int(t0 * 1000)}[a{k}]'); labels.append(f'[a{k}]'); k += 1
    filters.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR},loudnorm=I=-15:TP=-1.5:LRA=11[out]")
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', *inputs, '-filter_complex', ';'.join(filters),
                           '-map', '[out]', '-ar', '48000', '-ac', '2', str(HERE / 'mix.wav')])
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(HERE / 'video_only.mp4'), '-i', str(HERE / 'mix.wav'),
                           '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', str(HERE.parent / 'rig-proof.mp4')])
    print('wrote', HERE.parent / 'rig-proof.mp4')


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'stills':
        (HERE / 'stills').mkdir(exist_ok=True)
        for a in sys.argv[2:]:
            frame(float(a)).save(HERE / 'stills' / f't{a}.png'); print('still', a)
    elif len(sys.argv) > 1 and sys.argv[1] == 'mix':
        mix()
    else:
        render(); mix()
