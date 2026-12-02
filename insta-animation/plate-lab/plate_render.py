"""Plate lab: a standalone test renderer for reels made from ChatGPT image layers.

It does NOT touch the lab engine. It reads a project's script.json + data/ (words, lines, mix.wav)
read-only and draws: picture plates (layers at different depths, so a camera move gives parallax),
Wren cut-outs that breathe, the hook card and the word-synced caption tags (copied from
engine-lab/engine/core/captions.js so the text looks the same).

  python plate_render.py <shots.json>                  -> full mp4
  python plate_render.py <shots.json> --stills 1,5,9   -> PNGs at those seconds (quick check)
  python key_green.py raw.png out.png                  -> cut a figure out of a flat green background
"""
import json, math, os, subprocess, sys, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'engine-lab', 'engine', 'fonts', 'Fraunces.ttf')

# palettes copied from engine-lab/engine/core/paper.js (card, text, highlight, underline)
PAL = {
    'dusk':  dict(card='#E6EEF8', text='#1C2A4A', hi='#B3263A', blush='#E08A8E', pin='#B0405A'),
    'amber': dict(card='#FBEBD2', text='#5A3412', hi='#A0461E', blush='#E4876A', pin='#B6402E'),
    'olive': dict(card='#F1E7C8', text='#3E3A16', hi='#B3263A', blush='#D98A6A', pin='#A8463A'),
    'rose':  dict(card='#FBE8E2', text='#5A2430', hi='#A8344A', blush='#E0797E', pin='#B03446'),
}


def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def lerp(a, b, k): return a + (b - a) * k
def seg(t, a, b): return clamp((t - a) / ((b - a) or 1e-6))
def eob(t):
    p = clamp(t); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2
def eio(t):
    p = clamp(t)
    return 4 * p ** 3 if p < 0.5 else 1 - (-2 * p + 2) ** 3 / 2
def rnd(i):
    x = math.sin(i * 127.1 + 311.7) * 43758.5453
    return x - math.floor(x)
def hexrgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


_fonts = {}
def font(px):
    if px not in _fonts:
        f = ImageFont.truetype(FONT, px)
        try: f.set_variation_by_axes([min(144, px), 700, 0, 1])
        except Exception: pass
        _fonts[px] = f
    return _fonts[px]


# ── captions (same chunking + timing as captions.js buildCaptions) ──────────────────────────────
def nm(w): return re.sub(r"[^a-z0-9']+", '', str(w).lower())

def build_caps(script, words, lines, dur):
    caps = []
    for i, ln in enumerate(script['lines']):
        chunks = [c.strip() for c in ln['caps'].split('|') if c.strip()]
        ws = [w for w in words if w['line'] == i]
        if not ws: continue
        counts = [len(c.split()) for c in chunks]; N = sum(counts); acc = 0; frm = 0
        for j, c in enumerate(chunks):
            first = nm(c.split()[0])
            if j == 0: idx = 0
            else:
                idx = next((k for k, w in enumerate(ws) if k > frm and first and (nm(w['w']) == first or (len(first) > 2 and nm(w['w']).startswith(first)))), -1)
            if idx < 0: idx = max(frm + (1 if j else 0), min(len(ws) - 1, int(acc * len(ws) / N + 0.5)))
            acc += counts[j]; frm = idx
            caps.append(dict(line=i, s=(ws[idx]['s'] - 0.05) if caps else 0.0,
                             words=[dict(txt=w.replace('*', ''), hi=w.startswith('*'), t=ws[min(len(ws) - 1, idx + m)]['s']) for m, w in enumerate(c.split())]))
    for k, c in enumerate(caps):
        nxt = caps[k + 1] if k + 1 < len(caps) else None; le = lines[c['line']]['end']
        c['e'] = ((le + 0.35) if (nxt['s'] - le > 0.7 and nxt['line'] != c['line']) else nxt['s']) if nxt else dur
    return caps


def wobbly(hw, hh, n, seed, amp):
    pts = []
    P4 = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)]
    for i in range(n):
        u = i / n; side = int(u * 4); f = (u * 4) % 1; j = (rnd(i * 3.7 + seed) - 0.5) * amp
        a, b = P4[side], P4[(side + 1) % 4]
        pts.append((lerp(a[0], b[0], f) + j, lerp(a[1], b[1], f) + j))
    return pts


GRAIN = None
def grain(size):
    global GRAIN
    if GRAIN is None:
        rng = np.random.default_rng(7)
        GRAIN = rng.normal(0, 1, (900, 1400)).astype(np.float32)
    w, h = size
    return GRAIN[:h, :w]


def paper_card(pts, ox, oy, size, color, shadow=True):
    """A cream felt tag: soft shadow + fill + a little grain. pts are centred; (ox, oy) is the centre in the image."""
    w, h = size
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    poly = [(x + ox, y + oy) for x, y in pts]
    if shadow:
        sh = Image.new('L', (w, h), 0); ImageDraw.Draw(sh).polygon([(x + 5, y + 9) for x, y in poly], fill=95)
        sh = sh.filter(ImageFilter.GaussianBlur(9))
        img.paste((20, 16, 24, 255), (0, 0), sh)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon(poly, fill=255)
    c = np.array(hexrgb(color), np.float32)[None, None, :] * np.ones((h, w, 1), np.float32)
    c += grain((w, h))[:, :, None] * 4.0
    fill = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8), 'RGB')
    img.paste(fill, (0, 0), m)
    return img


class Captions:
    def __init__(self, caps): self.caps = caps; self.cache = {}

    def card(self, c, pal):
        key = (c['s'], pal)
        if key in self.cache: return self.cache[key]
        f = font(70); sp = 28
        ws = [f.getlength(w['txt']) for w in c['words']]
        tw = sum(ws) + sp * (len(ws) - 1); hw = tw / 2 + 52; hh = 62
        size = (int(2 * hw + 80), int(2 * hh + 80)); ox, oy = size[0] / 2, size[1] / 2
        base = paper_card(wobbly(hw, hh, 22, c['s'], 4), ox, oy, size, PAL[pal]['card'])
        self.cache[key] = (base, ws, tw, ox, oy)
        return self.cache[key]

    def draw(self, frame, t, capY, pal):
        c = next((c for c in self.caps if c['s'] <= t < c['e']), None)
        if not c: return
        base, ws, tw, ox, oy = self.card(c, pal)
        img = base.copy(); d = ImageDraw.Draw(img); f = font(70); P = PAL[pal]; sp = 28
        x = ox - tw / 2
        for i, w in enumerate(c['words']):
            said = t >= w['t'] - 0.04 or i == 0
            if w['hi'] and said:
                g = eob(seg(t, w['t'] - 0.04, w['t'] + 0.24)); uw = (ws[i] + 8) * g; y0 = oy + 30
                if uw > 6: d.polygon([(x - 4, y0), (x - 4 + uw, y0 - 3), (x - 6 + uw, y0 + 9), (x - 2, y0 + 11)], fill=P['blush'])
            d.text((x, oy + 4), w['txt'], font=f, fill=P['hi'] if (w['hi'] and said) else P['text'], anchor='lm')
            x += ws[i] + sp
        lt = t - c['s']; k = eob(seg(lt, 0, 0.26))
        sc = lerp(0.82, 1, k) * min(1, (960 - 110) / tw); rise = lerp(26, 0, k)
        rot = lerp(-0.035, (rnd(c['s'] * 10) - 0.5) * 0.02, k)
        place(frame, img, 540, capY + rise, sc, sc, rot, (ox, oy))


def hook_card(frame, t, lines_, until, pal):
    if t >= until: return
    out = seg(t, until - 0.35, until); y = 330 - out * out * 520
    f = font(100); sp = 30; lh = 118; P = PAL[pal]
    rows = [[dict(txt=w.replace('*', ''), hi=w.startswith('*')) for w in l.split()] for l in lines_]
    widths = [sum(f.getlength(w['txt']) for w in r) + sp * (len(r) - 1) for r in rows]
    tw = max(widths); fit = min(1, 860 / tw)
    hw = tw / 2 + 70; hh = len(rows) * lh / 2 + 46
    size = (int(2 * hw + 90), int(2 * hh + 90)); ox, oy = size[0] / 2, size[1] / 2
    img = paper_card(wobbly(hw, hh, 26, 5.3, 6), ox, oy, size, P['card'])
    d = ImageDraw.Draw(img)
    d.ellipse([ox - 13, oy - hh + 12 - 13, ox + 13, oy - hh + 12 + 13], fill=P['pin'])
    for ri, r in enumerate(rows):
        x = ox - widths[ri] / 2; yy = oy + (ri - (len(rows) - 1) / 2) * lh + 6
        for w in r:
            ww = f.getlength(w['txt'])
            if w['hi']: d.polygon([(x - 6, yy + 40), (x + ww + 6, yy + 36), (x + ww + 4, yy + 52), (x - 4, yy + 54)], fill=P['hi'])
            d.text((x, yy), w['txt'], font=f, fill=P['hi'] if w['hi'] else P['text'], anchor='lm')
            x += ww + sp
    s = fit * (1 + 0.012 * math.sin(t * 2.2))
    place(frame, img, 540, y, s, s, -0.022 + math.sin(t * 1.1) * 0.004, (ox, oy))


def place(frame, img, cx, cy, sx, sy, rot, anchor):
    """Paste img onto frame (RGBA) so that img's anchor lands on (cx, cy), scaled (sx, sy) and rotated rot rad."""
    ax, ay = anchor; co, si = math.cos(rot), math.sin(rot)
    # forward: out = R*S*(p - a) + c  ->  inverse: p = S^-1 * R^-1 * (out - c) + a
    a = co / sx; b = si / sx; d_ = -si / sy; e = co / sy
    c0 = ax - (a * cx + b * cy); f0 = ay - (d_ * cx + e * cy)
    layer = img.transform((W, H), Image.AFFINE, (a, b, c0, d_, e, f0), resample=Image.BICUBIC)
    frame.alpha_composite(layer)


# ── plates ───────────────────────────────────────────────────────────────────────────────────────
_imgs = {}
def load(path):
    if path not in _imgs: _imgs[path] = Image.open(path).convert('RGBA')
    return _imgs[path]


def cam_at(cam, u):
    """cam = [[u, cx, cy, zoom], ...] keys over the shot (u 0..1); eased between keys."""
    if u <= cam[0][0]: return cam[0][1:]
    for k0, k1 in zip(cam, cam[1:]):
        if u <= k1[0]:
            k = eio(seg(u, k0[0], k1[0]))
            return [lerp(a, b, k) for a, b in zip(k0[1:], k1[1:])]
    return cam[-1][1:]


def render_shot(sh, t, root):
    frame = Image.new('RGBA', (W, H), (12, 10, 14, 255))
    u = seg(t, sh['t0'], sh['t1'])
    cx, cy, z = cam_at(sh['cam'], u)
    for L in sh['layers']:
        img = load(os.path.join(root, L['img'])); iw, ih = img.size
        d = L.get('depth', 1.0)
        zd = 1 + (z - 1) * d; offx = (cx - 540) * d; offy = (cy - 960) * d
        if L.get('plate'):            # cover the frame, centred, with overscan for parallax
            s0 = max(W / iw, H / ih) * L.get('over', 1.08); wx, wy = 540, 960; anchor = (iw / 2, ih / 2)
            sx = sy = s0
        else:                          # a cut-out: bottom-centre anchor at (x, y), height h
            s0 = L['h'] / ih; wx, wy = L['x'], L['y']; anchor = (iw / 2, ih)
            br = 1 + 0.007 * math.sin(2 * math.pi * t / 3.8) if L.get('breathe') else 1
            sx, sy = s0 * L.get('flip', 1), s0 * br
            wx += L.get('drift', 0) * u
        # world -> screen
        X = (wx - 540 - offx) * zd + 540; Y = (wy - 960 - offy) * zd + 960
        place(frame, img, X, Y, sx * zd, sy * zd, 0, anchor)
    return frame


def main():
    spec_path = sys.argv[1]; root = os.path.dirname(os.path.abspath(spec_path))
    spec = json.load(open(spec_path, encoding='utf-8'))
    proj = os.path.normpath(os.path.join(root, spec['project']))
    script = json.load(open(os.path.join(proj, 'script.json'), encoding='utf-8'))
    words = json.load(open(os.path.join(proj, 'data', 'words.json'), encoding='utf-8'))
    L = json.load(open(os.path.join(proj, 'data', 'lines.json'), encoding='utf-8'))
    lines, dur = L['lines'], L['duration']
    caps = Captions(build_caps(script, words, lines, dur))
    shots = spec['shots']
    for i, sh in enumerate(shots):   # a shot starts just before its first line is spoken, ends where the next starts
        sh['t0'] = 0.0 if i == 0 else lines[sh['line']]['start'] - 0.2
    for i, sh in enumerate(shots): sh['t1'] = shots[i + 1]['t0'] if i + 1 < len(shots) else dur
    hook = [s.strip() for s in script.get('hook_card', '').split('|') if s.strip()]
    XF = spec.get('xfade', 0.3)

    def frame_at(t):
        i = max(k for k, s in enumerate(shots) if s['t0'] <= t)
        sh = shots[i]; fr = render_shot(sh, t, root)
        if i > 0 and t < sh['t0'] + XF:   # dissolve in from the previous shot
            prev = render_shot(shots[i - 1], t, root)
            fr = Image.blend(prev, fr, eio(seg(t, sh['t0'], sh['t0'] + XF)))
        pal = sh.get('pal', 'dusk')
        if hook: hook_card(fr, t, hook, float(script.get('hook_card_t', 2.2)), pal)
        caps.draw(fr, t, sh.get('capY', 1470), pal)
        return fr.convert('RGB')

    if '--stills' in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index('--stills') + 1].split(',')]
        od = os.path.join(root, 'stills'); os.makedirs(od, exist_ok=True)
        for t in ts: frame_at(t).save(os.path.join(od, f'{t:05.2f}.png')); print('still', t)
        return
    out = os.path.join(root, spec.get('out', 'plates.mp4'))
    n = int(dur * FPS)
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-i', os.path.join(proj, 'data', 'mix.wav'), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p',
                           '-c:a', 'aac', '-b:a', '192k', '-shortest', out], stdin=subprocess.PIPE)
    for k in range(n):
        ff.stdin.write(frame_at(k / FPS).tobytes())
        if k % 150 == 0: print(f'frame {k}/{n}', flush=True)
    ff.stdin.close(); ff.wait(); print('wrote', out)


if __name__ == '__main__':
    main()
