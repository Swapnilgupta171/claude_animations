"""20 s mascot direction preview: frames -> ffmpeg (video only). Audio is made by mix.py.
Usage: python render.py            full render to work/video_only.mp4
       python render.py stills     writes stills/ at a handful of times for checking
"""
import json, math, random, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from rig import Rig, CREAM, INK

HERE = Path(__file__).parent
GEN = Path(r'D:\cluade-animations\nudge-reports\redesign\mascot\gen')
W, H, FPS = 1920, 1080, 30
DUR = 20.3
F_BLACK = str(HERE / 'fonts' / 'Inter-Black.otf')
F_BOLD = str(HERE / 'fonts' / 'Inter-ExtraBold.otf')
F_MONO = str(HERE / 'fonts' / 'FreeMonoBold.ttf')
RED = (230, 52, 40, 255); YEL = (255, 200, 40, 255); TEAL = (64, 170, 160, 255)
ORANGE = (255, 72, 10, 255); PAPER = (253, 243, 228, 255)
T_POOF, T_BOARD, T_CARD, T_JOLT = 7.30, 7.48, 10.0, 13.10
T_CLIP, T_MULTI = 13.95, 16.40

R = Rig()
LINES = json.load(open(HERE / 'lines.json'))


def font(p, s):
    return ImageFont.truetype(p, s)


# ---------------------------------------------------------------- easing
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease_out(x):
    x = clamp(x); return 1 - (1 - x) ** 3


def ease_in_out(x):
    x = clamp(x); return x * x * (3 - 2 * x)


def spring(x, k=7.0, w=15.0):
    """0 -> 1 with overshoot."""
    if x <= 0: return 0.0
    return 1 - math.exp(-k * x) * math.cos(w * x)


# ---------------------------------------------------------------- plates
def plate(name):
    im = Image.open(GEN / 'F-plates' / name).convert('RGBA').resize((1920, 1280), Image.LANCZOS)
    return im.crop((0, 100, 1920, 1180))


P_FEED = plate('01-feed-wall.png')
P_BOARD = plate('03-detective-board.png')
P_SPLIT = plate('02-split-frame.png')


# ---------------------------------------------------------------- drawn props (2x then down for AA)
def outlined_blob(size, circles, line=10, fill=CREAM):
    """circles: list of (cx, cy, r) in px of the final size."""
    S = 2; w, h = size
    im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for cx, cy, r in circles:
        R2 = (r + line) * S; d.ellipse([cx * S - R2, cy * S - R2, cx * S + R2, cy * S + R2], fill=INK)
    for cx, cy, r in circles:
        R2 = r * S; d.ellipse([cx * S - R2, cy * S - R2, cx * S + R2, cy * S + R2], fill=fill)
    return im.resize((w, h), Image.LANCZOS)


def bubble_img():
    w, h = 560, 400
    circ = [(280, 190, 150), (150, 200, 105), (410, 200, 105), (210, 115, 100), (350, 110, 100),
            (200, 270, 95), (360, 275, 95), (280, 290, 100)]
    return outlined_blob((w, h), circ, line=9)


BUBBLE = bubble_img()
TRAIL = [outlined_blob((70, 70), [(35, 35, 22)], 7), outlined_blob((46, 46), [(23, 23, 13)], 6)]


def controller_icon(s=220):
    S = 3; im = Image.new('RGBA', (s * S, s * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    u = s * S / 220
    def rr(b, r, f): d.rounded_rectangle([x * u for x in b], radius=r * u, fill=f)
    for off, col in ((7, INK), (0, (70, 70, 84, 255))):
        o = off
        d.ellipse([(20 - o) * u, (70 - o) * u, (100 + o) * u, (175 + o) * u], fill=col)
        d.ellipse([(120 - o) * u, (70 - o) * u, (200 + o) * u, (175 + o) * u], fill=col)
        rr([40 - o, 60 - o, 180 + o, 140 + o], 40, col)
    rr([52, 92, 92, 104], 3, CREAM); rr([66, 78, 78, 118], 3, CREAM)
    for (x, y, c) in ((150, 84, YEL), (168, 100, RED), (150, 116, TEAL), (132, 100, (120, 200, 90, 255))):
        d.ellipse([(x - 9) * u, (y - 9) * u, (x + 9) * u, (y + 9) * u], fill=c)
    return im.resize((s, s), Image.LANCZOS)


def streamer_icon(s=220):
    S = 3; im = Image.new('RGBA', (s * S, s * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    u = s * S / 220
    d.rounded_rectangle([18 * u, 30 * u, 202 * u, 180 * u], radius=22 * u, fill=INK)
    d.rounded_rectangle([28 * u, 40 * u, 192 * u, 170 * u], radius=16 * u, fill=(120, 96, 200, 255))
    d.ellipse([82 * u, 62 * u, 138 * u, 118 * u], fill=INK)        # head
    d.chord([58 * u, 112 * u, 162 * u, 200 * u], 180, 360, fill=INK)  # shoulders
    d.rectangle([28 * u, 157 * u, 192 * u, 170 * u], fill=(120, 96, 200, 255))
    d.rounded_rectangle([34 * u, 46 * u, 96 * u, 74 * u], radius=8 * u, fill=RED)
    d.text((65 * u, 60 * u), 'LIVE', font=font(F_BLACK, int(20 * u)), fill=CREAM, anchor='mm')
    return im.resize((s, s), Image.LANCZOS)


def clip_tile(s=1.0, glow=False):
    w, h = int(230 * s), int(400 * s); S = 2
    im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    u = S * s
    d.rounded_rectangle([0, 0, w * S - 1, h * S - 1], radius=34 * u, fill=INK)
    d.rounded_rectangle([12 * u, 12 * u, w * S - 12 * u, h * S - 12 * u], radius=24 * u, fill=(48, 44, 60, 255))
    cx, cy = w * S / 2, h * S * 0.42
    d.ellipse([cx - 52 * u, cy - 52 * u, cx + 52 * u, cy + 52 * u], fill=CREAM)
    d.polygon([(cx - 16 * u, cy - 26 * u), (cx - 16 * u, cy + 26 * u), (cx + 28 * u, cy)], fill=INK)
    d.rounded_rectangle([30 * u, h * S - 92 * u, w * S - 30 * u, h * S - 80 * u], radius=6 * u, fill=(90, 86, 104, 255))
    d.rounded_rectangle([30 * u, h * S - 92 * u, w * S * 0.62, h * S - 80 * u], radius=6 * u, fill=RED)
    d.rounded_rectangle([30 * u, 30 * u, 112 * u, 66 * u], radius=10 * u, fill=YEL)
    d.text((71 * u, 48 * u), 'CLIP', font=font(F_BLACK, int(22 * u)), fill=INK, anchor='mm')
    return im.resize((w, h), Image.LANCZOS)


def tile_icon(kind, s=150):
    S = 2; im = Image.new('RGBA', (s * S, s * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    bg = YEL if kind == 'game' else (255, 120, 140, 255)
    d.rounded_rectangle([0, 0, s * S - 1, s * S - 1], radius=26 * S, fill=INK)
    d.rounded_rectangle([7 * S, 7 * S, s * S - 7 * S, s * S - 7 * S], radius=20 * S, fill=bg)
    ic = (controller_icon if kind == 'game' else streamer_icon)(int(s * S * 0.78))
    im.alpha_composite(ic, (int(s * S * 0.11), int(s * S * 0.11)))
    return im.resize((s, s), Image.LANCZOS)


CTRL = controller_icon(200)
STREAM = streamer_icon(200)
TILE_GAME, TILE_LIVE = tile_icon('game'), tile_icon('live')
CLIP = clip_tile(1.0)
CLIP_S = clip_tile(0.52)


def label(text, size, fg=INK, bg=CREAM, pad=(18, 8), f=F_BLACK, outline=INK, radius=14):
    fo = font(f, size)
    l, t, r, b = ImageDraw.Draw(Image.new('L', (1, 1))).textbbox((0, 0), text, font=fo)
    w, h = r - l + pad[0] * 2, b - t + pad[1] * 2
    S = 2; im = Image.new('RGBA', (w * S + 8, h * S + 8), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w * S + 7, h * S + 7], radius=radius * S, fill=outline)
    d.rounded_rectangle([4 * S, 4 * S, w * S + 7 - 4 * S, h * S + 7 - 4 * S], radius=(radius - 3) * S, fill=bg)
    d.text(((w * S + 8) / 2, (h * S + 8) / 2), text, font=font(f, size * S), fill=fg, anchor='mm')
    return im.resize(((w * S + 8) // S, (h * S + 8) // S), Image.LANCZOS)


def card_base():
    w, h = 800, 700; S = 2
    im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([14 * S, 18 * S, w * S - 1, h * S - 1], radius=34 * S, fill=(0, 0, 0, 90))  # drop shadow
    d.rounded_rectangle([0, 0, (w - 14) * S, (h - 18) * S], radius=34 * S, fill=INK)
    d.rounded_rectangle([8 * S, 8 * S, (w - 22) * S, (h - 26) * S], radius=28 * S, fill=PAPER)
    d.rounded_rectangle([8 * S, 8 * S, (w - 22) * S, 118 * S], radius=28 * S, fill=TEAL)
    d.rectangle([8 * S, 80 * S, (w - 22) * S, 118 * S], fill=TEAL)
    d.rectangle([8 * S, 118 * S, (w - 22) * S, 126 * S], fill=INK)
    d.text((44 * S, 64 * S), 'WHAT YOUR FEED SHOWS', font=font(F_BLACK, 44 * S), fill=CREAM, anchor='lm')
    return im.resize((w, h), Image.LANCZOS)


CARD = card_base()
L_YOU = label('YOU watched', 30, bg=PAPER, outline=PAPER)
L_ALL = label('EVERYONE ELSE watched', 30, bg=PAPER, outline=PAPER)
L_SRC = label('SOURCE: placeholder, to confirm', 22, fg=INK, bg=(235, 228, 214, 255), f=F_MONO, radius=18)
L_GTA = label('GTA 6', 46, bg=YEL)
L_SPEED = label('Speed', 46, bg=(255, 120, 140, 255))
L_NEVER1 = label('never played', 26, fg=CREAM, bg=INK, f=F_BOLD)
L_NEVER2 = label('never watched', 26, fg=CREAM, bg=INK, f=F_BOLD)
L_ASK = label('ASKING', 24, fg=INK, bg=YEL, f=F_BLACK, radius=12)
L_ANS = label('ANSWERING', 24, fg=CREAM, bg=TEAL, f=F_BLACK, radius=12)
L_TRICK = label('THE TRICK', 24, fg=CREAM, bg=INK, f=F_BLACK, radius=12)


def qmarks(size=150):
    return label('???', size, fg=INK, bg=CREAM, outline=CREAM, pad=(4, 0))


QQQ = qmarks(140)

# grain textures for the "medium switch" section
rng = np.random.default_rng(7)
GRAIN = []
for i in range(4):
    n = (rng.normal(0, 1, (270, 480)) * 22).clip(-60, 60)
    g = Image.fromarray((128 + n).astype('uint8')).resize((W, H), Image.BILINEAR)
    GRAIN.append(g)


def poof_cloud(t, cx, cy):
    """t in [0,1]. Expanding cream puffs with outline, fading out."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if t <= 0 or t >= 1: return im
    rnd = random.Random(3)
    puffs = []
    for i in range(14):
        a = i / 14 * math.tau + rnd.uniform(-.2, .2)
        dist = rnd.uniform(120, 300)
        puffs.append((a, dist, rnd.uniform(90, 170)))
    grow = ease_out(t * 1.6)
    circles = []
    for a, dist, r in puffs:
        circles.append((cx + math.cos(a) * dist * grow, cy + math.sin(a) * dist * grow * 0.9, r * (0.3 + 0.8 * grow) * (1 - 0.35 * clamp((t - 0.5) * 2))))
    circles.append((cx, cy, 260 * (0.4 + 0.6 * grow) * (1 - 0.5 * clamp((t - 0.5) * 2))))
    d = ImageDraw.Draw(im)
    for x, y, r in circles: d.ellipse([x - r - 9, y - r - 9, x + r + 9, y + r + 9], fill=INK)
    for x, y, r in circles: d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 250, 240, 255))
    # sparkles
    for i in range(8):
        a = i / 8 * math.tau + 0.4; dd = 380 * ease_out(t * 1.3)
        x, y = cx + math.cos(a) * dd, cy + math.sin(a) * dd * 0.85; s = 26 * (1 - t)
        d.polygon([(x, y - s * 2), (x + s * 0.5, y - s * 0.5), (x + s * 2, y), (x + s * 0.5, y + s * 0.5),
                   (x, y + s * 2), (x - s * 0.5, y + s * 0.5), (x - s * 2, y), (x - s * 0.5, y - s * 0.5)], fill=YEL)
    if t > 0.6:
        a = im.getchannel('A').point(lambda v: int(v * (1 - (t - 0.6) / 0.4)))
        im.putalpha(a)
    return im


def paste_scaled(dst, im, cx, cy, s, rot=0.0, alpha=1.0):
    if s <= 0.01 or alpha <= 0.01: return
    w, h = max(1, int(im.width * s)), max(1, int(im.height * s))
    t = im.resize((w, h), Image.BILINEAR)
    if rot: t = t.rotate(rot, resample=Image.BICUBIC, expand=True)
    if alpha < 1: t.putalpha(t.getchannel('A').point(lambda v: int(v * alpha)))
    dst.alpha_composite(t, (int(cx - t.width / 2), int(cy - t.height / 2)))


# ---------------------------------------------------------------- mascot direction
# (time, pose, outfit). Pose changes get anticipation + overshoot automatically.
POSE_TRACK = [
    (0.00, 'curious', 'plain'),
    (2.75, 'skeptical', 'plain'),
    (4.85, 'confused', 'plain'),
    (6.05, 'surprised', 'plain'),
    (7.48, 'thinking', 'detective'),
    (9.85, 'neutral', 'detective'),
    (T_JOLT, 'whisper', 'magician'),
    (16.30, 'aha', 'magician'),
    (18.05, 'reveal', 'magician'),
]
BLINKS = [1.85, 4.35, 8.9, 11.6, 12.6, 15.6, 19.55]


def pose_at(t):
    cur = POSE_TRACK[0]; nxt = None
    for i, p in enumerate(POSE_TRACK):
        if p[0] <= t: cur = p; nxt = POSE_TRACK[i + 1] if i + 1 < len(POSE_TRACK) else None
    return cur, nxt


def mouth_track():
    """per line: list of shapes per 1/30 s, min hold 2 frames."""
    out = {}
    for L in LINES:
        rms = np.array(L['rms']); z = np.array(L['zcr'])
        ref = np.percentile(rms[rms > 0.01], 90) if (rms > 0.01).any() else 1
        lv = np.convolve(rms / ref, [0.5, 0.5], 'same')
        shapes = []
        for i in range(len(lv)):
            v = lv[min(i + 1, len(lv) - 1)]  # mouth leads the sound by one frame
            zz = z[min(i + 1, len(z) - 1)]
            if v < 0.14: s = 'closed'
            elif v < 0.34: s = 'small'
            elif zz > 0.30: s = 'E'
            elif zz < 0.075 and v > 0.4: s = 'O'
            elif v < 0.68: s = 'mid'
            else: s = 'wide'
            shapes.append(s)
        for i in range(1, len(shapes) - 1):  # enforce 2-frame holds
            if shapes[i] != shapes[i - 1] and shapes[i] != shapes[i + 1]: shapes[i] = shapes[i - 1]
        out[L['id']] = (L['start'], shapes, lv)
    return out


MT = mouth_track()


def talking(t):
    for lid, (st, shapes, lv) in MT.items():
        i = int((t - st) * FPS)
        if 0 <= i < len(shapes): return shapes[i], float(lv[i]), lid
    return None, 0.0, None


def blink_at(t):
    for b in BLINKS:
        u = (t - b) * FPS
        if 0 <= u < 6: return [0.45, 1.0, 1.0, 0.6, 0.25, 0.0][int(u)]
    return 0.0


def mascot_layer(t, frame):
    """composite the mascot onto frame (RGBA, W x H)."""
    (T0, pose, outfit), nxt = pose_at(t)
    shape, lv, lid = talking(t)
    sx = sy = 1.0; rot = 0.0; dy = 0.0
    # anticipation before the next pose
    if nxt and nxt[0] - 0.12 < t < nxt[0]:
        a = ease_in_out((t - (nxt[0] - 0.12)) / 0.12); sy -= 0.06 * a; sx += 0.04 * a; dy += 14 * a
    # overshoot after a pose change
    u = t - T0
    if 0 <= u < 0.7 and T0 > 0:
        o = math.exp(-7 * u) * math.cos(17 * u)
        sy += 0.07 * o; sx -= 0.045 * o; rot += 3.0 * math.exp(-6 * u) * math.sin(15 * u); dy -= 26 * math.exp(-6 * u)
    # idle float
    dy += 13 * math.sin(t * math.tau / 2.3); rot += 1.4 * math.sin(t * math.tau / 3.1 + 0.6)
    # speech accents
    if shape is not None:
        sy += 0.018 * lv; rot += 1.2 * (lv - 0.4) * math.sin(t * 9)
    # stage position per section
    if t < T_BOARD: px, py, k = 500, 610, 0.96
    elif t < T_JOLT: px, py, k = 440, 620, 0.94
    else: px, py, k = 450, 680, 0.86
    # entrance (pops up from below)
    if t < 0.7: dy += 820 * (1 - spring(t / 0.7 * 1.2, 6, 11))
    # poof: shrink out and pop back in a new outfit
    if T_POOF <= t < T_POOF + 0.55:
        u = (t - T_POOF) / 0.55
        k *= (1 - ease_in_out(u / 0.32)) if u < 0.32 else spring((u - 0.32) / 0.68 * 1.3, 6, 13)
        if k < 0.02: return
    # jolt: hard punch-in
    if T_JOLT <= t < T_JOLT + 0.35:
        k *= 1 + 0.12 * math.exp(-10 * (t - T_JOLT))
    mouth = shape
    if shape is None and outfit == 'detective' and pose == 'thinking': mouth = None
    img = R.draw(pose, mouth=mouth, blink=blink_at(t), outfit=outfit)
    s = k
    w, h = int(img.width * s * sx), int(img.height * s * sy)
    im = img.resize((w, h), Image.BILINEAR)
    if abs(rot) > 0.05: im2 = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    else: im2 = im
    # pivot: body centre in rig working px
    pvx, pvy = 470 * s * sx - w / 2, 760 * s * sy - h / 2
    th = math.radians(rot)
    vx = pvx * math.cos(th) + pvy * math.sin(th); vy = -pvx * math.sin(th) + pvy * math.cos(th)
    frame.alpha_composite(im2, (int(px - vx - im2.width / 2), int(py + dy - vy - im2.height / 2)))
    return pose, outfit


# ---------------------------------------------------------------- section overlays
def bubble_layer(t, frame):
    """asking mode: thought bubble with what the viewer is thinking."""
    if not (0.35 <= t < 7.35): return
    a_in = spring((t - 0.35) / 0.5 * 1.2, 6, 12)
    out = clamp((7.35 - t) / 0.15)
    s = a_in * out
    bob = 8 * math.sin(t * 2.1)
    bx, by = 1020, 270 + bob
    # trail
    paste_scaled(frame, TRAIL[1], 790, 470 + bob * .5, s)
    paste_scaled(frame, TRAIL[0], 860, 420 + bob * .7, s)
    paste_scaled(frame, BUBBLE, bx, by, s)
    # contents: pop on change
    if t < 2.80:
        c = spring((t - 0.55) / 0.4 * 1.1, 6, 13) * out
        paste_scaled(frame, CTRL, bx - 95, by - 15, 0.85 * c)
        paste_scaled(frame, L_GTA, bx + 105, by - 45, c, rot=-6)
        if t > 1.55: paste_scaled(frame, L_NEVER1, bx + 95, by + 60, spring((t - 1.55) / .35, 6, 13) * out, rot=4)
    elif t < 4.85:
        c = spring((t - 2.80) / 0.4 * 1.1, 6, 13) * out
        paste_scaled(frame, STREAM, bx - 95, by - 15, 0.85 * c)
        paste_scaled(frame, L_SPEED, bx + 105, by - 45, c, rot=5)
        if t > 3.75: paste_scaled(frame, L_NEVER2, bx + 95, by + 60, spring((t - 3.75) / .35, 6, 13) * out, rot=-4)
    else:
        c = spring((t - 4.85) / 0.4 * 1.1, 6, 13) * out
        wob = 4 * math.sin(t * 12)
        paste_scaled(frame, QQQ, bx, by, c, rot=wob)


def mode_tag(t, frame):
    if t < 7.3: tag, t0 = L_ASK, 0.35
    elif t < T_JOLT: tag, t0 = L_ANS, T_BOARD + 0.25
    else: tag, t0 = L_TRICK, T_JOLT + 0.2
    s = spring((t - t0) / 0.35, 6, 13)
    paste_scaled(frame, tag, 110 + tag.width / 2 - 20, 70, s)


FLOOD = []
rnd = random.Random(11)
for i in range(16):
    FLOOD.append(dict(t=5.25 + i * 0.085 + rnd.uniform(0, 0.04), x=rnd.uniform(1080, 1820), y=rnd.uniform(130, 960),
                      rot=rnd.uniform(-18, 18), kind='game' if i % 2 == 0 else 'live', s=rnd.uniform(0.85, 1.15)))


def flood_layer(t, frame):
    if not (5.2 <= t < 7.45): return
    for f in FLOOD:
        u = t - f['t']
        if u <= 0: continue
        s = spring(u / 0.35, 6, 14) * f['s'] * clamp((7.45 - t) / 0.12)
        paste_scaled(frame, TILE_GAME if f['kind'] == 'game' else TILE_LIVE, f['x'], f['y'] + 6 * math.sin(t * 3 + f['x']), s, rot=f['rot'])


STACK_ALL = [(0.62 + i * 0.13) for i in range(7)]


def card_layer(t, frame):
    """answering mode: infographic card that builds in time with the line."""
    if not (T_CARD <= t < T_JOLT): return
    u = t - T_CARD
    slide = spring(u / 0.45, 6, 11)
    cx = 1390 + (1 - slide) * 900
    cy = 520
    card = CARD.copy()
    # left column: YOU -> one small tile
    if u > 0.3:
        s = spring((u - 0.3) / 0.35, 6, 13)
        paste_scaled(card, L_YOU, 190, 180, s)
        paste_scaled(card, TILE_GAME, 190, 330, 0.75 * s, rot=-4)
    # right column: everyone -> a growing stack of tiles
    if u > 0.55:
        paste_scaled(card, L_ALL, 555, 180, spring((u - 0.55) / 0.35, 6, 13))
    for i, ti in enumerate(STACK_ALL):
        if u > ti:
            s = spring((u - ti) / 0.3, 6, 14)
            row, col = divmod(i, 3)
            paste_scaled(card, TILE_LIVE if i % 2 else TILE_GAME, 455 + col * 100, 290 + row * 92, 0.6 * s, rot=(i * 7 % 13) - 6)
    # arrow from the big stack to a phone ("your feed")
    d = ImageDraw.Draw(card)
    if u > 1.75:
        a = ease_out((u - 1.75) / 0.4)
        x0, y0, x1, y1 = 470, 585, 470 - 200 * a, 585
        d.line([(x0, y0), (x1, y1)], fill=INK, width=12)
        if a > 0.95: d.polygon([(x1 - 26, y1), (x1 + 8, y1 - 24), (x1 + 8, y1 + 24)], fill=INK)
        ph = spring((u - 1.75) / 0.4, 6, 13)
        if ph > 0.02:
            pw = int(90 * ph); phh = int(130 * ph)
            if pw > 4:
                d.rounded_rectangle([190 - pw / 2, 585 - phh / 2, 190 + pw / 2, 585 + phh / 2], radius=14 * ph, fill=INK)
                d.rounded_rectangle([190 - pw / 2 + 7, 585 - phh / 2 + 10, 190 + pw / 2 - 7, 585 + phh / 2 - 14], radius=8 * ph, fill=YEL)
                if a > 0.95: d.text((190, 580), 'YOUR\nFEED', font=font(F_BLACK, 20), fill=INK, anchor='mm', align='center')
    out = clamp((T_JOLT - t) / 0.08)
    paste_scaled(frame, card, cx, cy, 1.0, rot=-1.5 + 1.5 * (1 - slide), alpha=out)
    if u > 2.25:  # evidence chip sits under the card
        paste_scaled(frame, L_SRC, cx - 120, cy + 385, spring((u - 2.25) / 0.3, 6, 13) * out, rot=-2)


GRID = [(1180 + c * 190, 210 + r * 330) for r in range(3) for c in range(4)]


def reveal_layer(t, frame):
    """the trick: one clip -> everywhere."""
    if t < T_CLIP: return
    u = t - T_CLIP
    if t < T_MULTI:
        s = spring(u / 0.5, 6, 12)
        # spotlight
        sp = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(sp)
        d.ellipse([1500 - 330, 540 - 330, 1500 + 330, 540 + 330], fill=(255, 220, 160, int(70 * s)))
        frame.alpha_composite(sp)
        paste_scaled(frame, CLIP, 1500, 540 + 10 * math.sin(t * 2.5), s, rot=-4 + 2 * math.sin(t * 1.7))
    else:
        v = t - T_MULTI
        for i, (gx, gy) in enumerate(GRID):
            d0 = i * 0.07
            a = ease_out((v - d0) / 0.35)
            if v - d0 < 0: continue
            x = 1500 + (gx - 1500) * a; y = 540 + (gy - 540) * a
            paste_scaled(frame, CLIP_S, x, y + 5 * math.sin(t * 3 + i), spring((v - d0) / 0.35, 6, 13) * 0.95, rot=(i * 37 % 15) - 7)
        if v < 0.6:  # the original zooms away into the grid
            paste_scaled(frame, CLIP, 1500, 540, 1 - ease_in_out(v / 0.6) * 0.6, rot=-4, alpha=1 - v / 0.6)
        # sparkle burst
        if v < 0.8:
            d = ImageDraw.Draw(frame)
            for i in range(10):
                ang = i / 10 * math.tau; r = 80 + 420 * ease_out(v / 0.8); x, y = 1500 + math.cos(ang) * r, 540 + math.sin(ang) * r
                s2 = 20 * (1 - v / 0.8)
                d.polygon([(x, y - s2 * 2), (x + s2 * .5, y - s2 * .5), (x + s2 * 2, y), (x + s2 * .5, y + s2 * .5),
                           (x, y + s2 * 2), (x - s2 * .5, y + s2 * .5), (x - s2 * 2, y), (x - s2 * .5, y - s2 * .5)], fill=YEL)


def end_layer(t, frame):
    if t < 18.25: return
    L = label('next: how the trick works', 30, fg=CREAM, bg=INK, f=F_BOLD) if not hasattr(end_layer, 'L') else end_layer.L
    end_layer.L = L
    s = spring((t - 19.25) / 0.4, 6, 13)
    paste_scaled(frame, L, 470, 1010, s)


# ---------------------------------------------------------------- frame
def background(t):
    if t < T_BOARD: base, push = P_FEED, (t / T_BOARD)
    elif t < T_JOLT: base, push = P_BOARD, (t - T_BOARD) / (T_JOLT - T_BOARD)
    else: base, push = P_SPLIT, (t - T_JOLT) / (DUR - T_JOLT)
    return base, push


def render(t):
    t_anim = t
    if t >= T_JOLT + 0.35:  # medium switch: animate "on twos" (15 fps drawings)
        t_anim = math.floor(t * 15) / 15
    base, push = background(t)
    frame = base.copy()
    # background drift (slow push, focal point right side)
    bubble_layer(t_anim, frame)
    flood_layer(t_anim, frame)
    card_layer(t_anim, frame)
    reveal_layer(t_anim, frame)
    mascot_layer(t_anim, frame)
    if T_POOF <= t < T_POOF + 0.7:
        frame.alpha_composite(poof_cloud((t - T_POOF) / 0.7, 500, 560))
    mode_tag(t_anim, frame)
    end_layer(t_anim, frame)
    # camera: slow push-in per section + speech-free drift
    z = 1.0 + 0.035 * ease_in_out(push)
    if T_JOLT <= t < T_JOLT + 0.4:
        z += 0.07 * math.exp(-9 * (t - T_JOLT))
    if z > 1.001:
        cw, ch = W / z, H / z; ox = (W - cw) * 0.5; oy = (H - ch) * 0.5
        frame = frame.crop((int(ox), int(oy), int(ox + cw), int(oy + ch))).resize((W, H), Image.BILINEAR)
    rgb = frame.convert('RGB')
    # jolt: flash, shake, RGB split
    if T_JOLT - 0.001 <= t < T_JOLT + 0.07:
        rgb = Image.new('RGB', (W, H), (255, 255, 255))
    elif T_JOLT + 0.07 <= t < T_JOLT + 0.5:
        e = math.exp(-7 * (t - T_JOLT - 0.07))
        r, g, b = rgb.split()
        sh = int(22 * e)
        r = ImageChops.offset(r, sh, 0); b = ImageChops.offset(b, -sh, int(6 * e))
        rgb = Image.merge('RGB', (r, g, b))
        jx, jy = int(18 * e * math.sin(t * 90)), int(12 * e * math.cos(t * 77))
        rgb = ImageChops.offset(rgb, jx, jy)
    if t >= T_JOLT + 0.07:  # printed-paper look after the switch
        g = GRAIN[int(t * 15) % 4]
        rgb = ImageChops.overlay(rgb, Image.merge('RGB', (g, g, g)))
        d = ImageDraw.Draw(rgb)
        d.rectangle([0, 0, W - 1, H - 1], outline=(16, 14, 14), width=16)
    if t > DUR - 0.3:
        f = clamp((t - (DUR - 0.3)) / 0.3)
        rgb = Image.blend(rgb, Image.new('RGB', (W, H), (16, 14, 14)), f)
    return rgb


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'stills':
        out = HERE / 'stills'; out.mkdir(exist_ok=True)
        ts = [float(x) for x in sys.argv[2:]] or [0.3, 1.2, 3.6, 6.3, 7.45, 8.6, 11.0, 12.8, 13.2, 14.5, 16.8, 18.8, 19.9]
        for t in ts:
            render(t).save(out / f't{t:05.2f}.jpg', quality=88)
            print('still', t)
    else:
        n = int(DUR * FPS)
        p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                              '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', str(HERE / 'video_only.mp4')],
                             stdin=subprocess.PIPE)
        for i in range(n):
            p.stdin.write(render(i / FPS).tobytes())
            if i % 60 == 0: print('frame', i, '/', n, flush=True)
        p.stdin.close(); p.wait()
        print('done')
