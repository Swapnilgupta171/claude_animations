"""Hooded-ghost mascot rig (layered).  Pillow + numpy only.

    from rig import Rig
    R = Rig(scale=0.6)                       # working scale: output px per canvas unit
    im = R.render_frame(pose='neutral', mouth='wide',
                        eyes=dict(look='viewer', blink=0.0, brow=0.3),
                        costume='detective', hands=None, t=1.25)
    # im: RGBA "stage" image; R.canvas_to_stage(x, y) maps canvas coords into it.

Canvas units = the 1254 x 1254 art canvas of gen/ (y down). The stage adds margins around it
(rig.json 'stage') so hats, props and the umbrella fit. See README.md for every parameter.
"""
import json, math
from functools import lru_cache
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).parent
LAYERS = HERE / 'layers'

POSES = ['neutral', 'curious', 'confused', 'skeptical', 'surprised', 'thinking', 'whisper', 'aha', 'reveal', 'front']
MOUTHS = ['rest', 'closed', 'mbp', 'small', 'wide', 'O', 'smile', 'frown', 'teeth', 'fv']
HANDS = ['relaxed', 'presenting', 'pointing', 'fist', 'whisper', 'chin', 'shrug', 'grip']


def _affine_paste(dst, src, src_pt, dst_pt, rot=0.0, scale=1.0, flip=False):
    """Composite src onto dst so that src_pt (src px) lands on dst_pt (dst px, float),
    after flipping (about src_pt), scaling and rotating (deg, counter-clockwise on screen)."""
    if src is None:
        return
    a = math.radians(rot)
    c, s = math.cos(a) * scale, math.sin(a) * scale
    fx = -1.0 if flip else 1.0
    # forward map: p' = R * S * F * (p - src_pt) + dst_pt, with screen rotation (y down) -> use -a
    # M = [[c*fx, s], [-s*fx, c]]
    m00, m01, m10, m11 = c * fx, s, -s * fx, c
    w, h = src.size
    corners = [(0, 0), (w, 0), (0, h), (w, h)]
    xs, ys = [], []
    for x, y in corners:
        X = m00 * (x - src_pt[0]) + m01 * (y - src_pt[1]) + dst_pt[0]
        Y = m10 * (x - src_pt[0]) + m11 * (y - src_pt[1]) + dst_pt[1]
        xs.append(X); ys.append(Y)
    x0, y0 = int(math.floor(min(xs))) - 1, int(math.floor(min(ys))) - 1
    x1, y1 = int(math.ceil(max(xs))) + 1, int(math.ceil(max(ys))) + 1
    det = m00 * m11 - m01 * m10
    i00, i01, i10, i11 = m11 / det, -m01 / det, -m10 / det, m00 / det
    # inverse: p = Minv * (p' - dst_pt) + src_pt ; p' = (u + x0, v + y0)
    ox, oy = x0 - dst_pt[0], y0 - dst_pt[1]
    coeffs = (i00, i01, i00 * ox + i01 * oy + src_pt[0], i10, i11, i10 * ox + i11 * oy + src_pt[1])
    patch = src.transform((x1 - x0, y1 - y0), Image.AFFINE, coeffs, resample=Image.BICUBIC)
    # clip to dst
    W, H = dst.size
    cx0, cy0, cx1, cy1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    if cx1 <= cx0 or cy1 <= cy0:
        return
    patch = patch.crop((cx0 - x0, cy0 - y0, cx1 - x0, cy1 - y0))
    dst.alpha_composite(patch, (cx0, cy0))


def side_of(sp):
    return sp.get('side', 'R')


def ease(x):
    x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)


class Rig:
    def __init__(self, scale=0.6, rig_path=None):
        self.data = json.load(open(rig_path or HERE / 'rig.json'))
        self.s = scale
        st = self.data['stage']
        self.mx, self.pt, self.pb = st['margin_x'], st['pad_top'], st['pad_bottom']
        cw, ch = self.data['canvas']
        self.size = (int(round((cw + 2 * self.mx) * scale)), int(round((ch + self.pt + self.pb) * scale)))
        self.ink = tuple(self.data['ink'][:3]) + (255,)
        self.eye_cream = tuple(self.data['eye_cream']) + (255,)
        self._img = {}
        void = Image.open(HERE / 'work' / 'void.png').convert('L')
        self.void = void.resize((int(void.width * scale), int(void.height * scale)), Image.BILINEAR)
        self.void_np = np.asarray(self.void).astype(np.float32) / 255.0

    # ------------------------------------------------------------ coordinates
    def canvas_to_stage(self, x, y):
        return ((x + self.mx) * self.s, (y + self.pt) * self.s)

    def stage_to_canvas(self, X, Y):
        return (X / self.s - self.mx, Y / self.s - self.pt)

    def img(self, rel, scale=None):
        """Layer image, resized to working scale (cached)."""
        k = (rel, scale)
        if k not in self._img:
            im = Image.open(LAYERS / rel).convert('RGBA')
            f = self.s if scale is None else scale
            if abs(f - 1) > 1e-3:
                # premultiplied resize: no dark/light halos on soft edges
                im = im.convert('RGBa').resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS).convert('RGBA')
            self._img[k] = im
        return self._img[k]

    def paste_layer(self, dst, rel, at, dxy=(0, 0)):
        """Paste a layer stored with canvas offset `at` (unscaled layer px == canvas units)."""
        im = self.img(rel)
        X, Y = self.canvas_to_stage(at[0] + dxy[0], at[1] + dxy[1])
        _affine_paste(dst, im, (0, 0), (X, Y)) if (X % 1 or Y % 1) else dst.alpha_composite(im, (int(X), int(Y)))

    # ------------------------------------------------------------ parts
    def _pose(self, pose):
        if pose not in self.data['poses']:
            raise KeyError(f'unknown pose {pose!r}; poses: {list(self.data["poses"])}')
        return self.data['poses'][pose]

    def _look_vec(self, P, look, side):
        e = P['eyes'][side]
        if look is None:
            look = P.get('default_look')
        if look is None:
            return None  # pose default pupil position
        if look == 'viewer':
            return (0.0, 0.05)
        if isinstance(look, dict) and 'at' in look:
            # look at a canvas point: same direction for both eyes, from between the eyes
            ax, ay = P['anchors']['eyes']
            dx, dy = look['at'][0] - ax, look['at'][1] - ay
            d = math.hypot(dx, dy) + 1e-6
            k = min(1.0, d / 260.0)
            return (dx / d * k, dy / d * k)
        return (float(look[0]), float(look[1]))

    def _draw_eye(self, dst, P, side, look, blink, lid_u, lid_l, squint):
        e = P['eyes'][side]
        white = self.img(e['img'])
        wa = np.asarray(white.getchannel('A')).astype(np.float32) / 255.0
        h, w = wa.shape
        # eye geometry in layer px (working scale)
        bx0, by0, bx1, by1 = [(v - o) * self.s for v, o in zip(e['bbox'], (e['at'][0], e['at'][1], e['at'][0], e['at'][1]))]
        cx, cy = (bx0 + bx1) / 2, (by0 + by1) / 2
        hw, hh = (bx1 - bx0) / 2, (by1 - by0) / 2
        prx, pry = P['pupil']['rx'] * self.s, P['pupil']['ry'] * self.s
        v = self._look_vec(P, look, side)
        if v is None:
            px = (e['pupil_default'][0] - e['at'][0]) * self.s
            py = (e['pupil_default'][1] - e['at'][1]) * self.s
            lx = (px - cx) / max(1, hw)
        else:
            fx, fy = max(2.0, hw - prx * 1.25), max(2.0, hh - pry * 1.2)
            lx, ly = v
            n = math.hypot(lx, ly)
            if n > 1: lx, ly = lx / n, ly / n
            px, py = cx + lx * fx, cy + ly * fy
        # foreshorten the pupil a little when it looks sideways
        prx_e = prx * (1 - 0.22 * min(1.0, abs(lx)))
        S = 2
        pim = Image.new('L', (w * S, h * S), 0)
        ImageDraw.Draw(pim).ellipse([(px - prx_e) * S, (py - pry) * S, (px + prx_e) * S, (py + pry) * S], fill=255)
        pa = np.asarray(pim.resize((w, h), Image.BILINEAR)).astype(np.float32) / 255.0
        # lids: upper comes down to the meeting line, lower comes up. b in 0..1
        bu = max(blink, lid_u, squint * 0.35)
        bl = max(blink, lid_l, squint * 0.55)
        yy = np.arange(h, dtype=np.float32)[:, None]
        xx = np.arange(w, dtype=np.float32)[None, :]
        xn = np.clip((xx - cx) / max(1.0, hw), -1, 1)
        top, bot = by0, by1
        meet = top + (bot - top) * 0.62
        arch = hh * 0.55
        yu = top - 2 + (meet - top + 2) * bu + (-arch * (1 - bu) + hh * 0.10 * bu) * (1 - xn ** 2) + arch * (1 - bu) * 0.0
        yu = yu + arch * (1 - bu) * 0  # keep
        yl = bot + 2 - (bot + 2 - meet) * bl + (hh * 0.12 * bl) * (1 - xn ** 2)
        if bu <= 0.001: yu = np.full_like(xn, -1e4)
        if bl <= 0.001: yl = np.full_like(xn, 1e4)
        lid = np.clip(yu - yy + 0.5, 0, 1) + np.clip(yy - yl + 0.5, 0, 1)
        lid = np.clip(lid, 0, 1)
        alpha = wa * (1 - np.maximum(pa, lid))
        out = np.zeros((h, w, 4), np.uint8)
        out[..., :3] = e.get('color', self.eye_cream[:3]) if False else np.asarray(white)[..., :3]
        out[..., 3] = (alpha * 255).astype(np.uint8)
        im = Image.fromarray(out)
        if max(bu, bl) > 0.86:
            # closed: a cream lash line where the lids meet, a little narrower than the eye
            d = ImageDraw.Draw(im)
            rows = np.where(wa.max(1) > 0.5)[0]
            ym = meet + hh * 0.10 * (1 - 0)
            r = int(np.clip(round(ym), 0, h - 1))
            cols = np.where(wa[r] > 0.5)[0]
            if len(cols):
                x0, x1 = cols.min() + 2, cols.max() - 2
                pts = [(x0 + (x1 - x0) * i / 20, ym + hh * 0.14 * (1 - (2 * i / 20 - 1) ** 2)) for i in range(21)]
                lw = max(2, int(hh * 0.16))
                d.line(pts, fill=self.eye_cream, width=lw, joint='curve')
                for p in (pts[0], pts[-1]):
                    rr = lw / 2 - 0.5; d.ellipse([p[0] - rr, p[1] - rr, p[0] + rr, p[1] + rr], fill=self.eye_cream)
        X, Y = self.canvas_to_stage(*e['at'])
        dst.alpha_composite(im, (int(round(X)), int(round(Y))))

    def _draw_brows(self, dst, P, brow):
        if isinstance(brow, (int, float)): brow = (brow, brow)
        for side, b in zip('LR', brow):
            br = P['brows'].get(side)
            if not br: continue
            dy = -14.0 * b
            im = self.img(br['img'])
            if abs(dy) < 0.3:
                self.paste_layer(dst, br['img'], br['at']); continue
            # move, then keep only what stays inside the face void
            tmp = Image.new('RGBA', dst.size, (0, 0, 0, 0))
            X, Y = self.canvas_to_stage(br['at'][0], br['at'][1] + dy)
            _affine_paste(tmp, im, (0, 0), (X, Y))
            a = np.asarray(tmp.getchannel('A')).astype(np.float32)
            vx, vy = self.canvas_to_stage(0, 0)
            vm = np.zeros_like(a)
            vh, vw = self.void_np.shape
            vx, vy = int(round(vx)), int(round(vy))
            vm[vy:vy + vh, vx:vx + vw] = self.void_np[:min(vh, a.shape[0] - vy), :min(vw, a.shape[1] - vx)]
            tmp.putalpha(Image.fromarray((a * vm).astype(np.uint8)))
            dst.alpha_composite(tmp)

    def _draw_mouth(self, dst, P, mouth, boost=1.0):
        if mouth in (None, 'rest'):
            mr = P['mouth_rest']; self.paste_layer(dst, mr['img'], mr['at']); return
        if mouth not in MOUTHS:
            raise KeyError(f'unknown mouth {mouth!r}; mouths: {MOUTHS}')
        M = self.data['mouths']
        view = P['mouth']['view']
        f = round(self.s * M['scale'] * boost / M['store_scale'], 4)
        im = self.img(f"mouths/{view}/{mouth}.png", scale=f)
        piv = [v * M['store_scale'] for v in M['pivot']]
        X, Y = self.canvas_to_stage(*P['mouth']['pivot'])
        _affine_paste(dst, im, (piv[0] * f, piv[1] * f), (X, Y), rot=P['mouth'].get('rot', 0))

    # ------------------------------------------------------------ hands / props / wardrobe
    def _hand_spec(self, P, side, spec, held):
        """Normalise a hand spec into dict(kind='pose'|'lib'|'none', shape, at, rot, flip, scale)."""
        if side in held:
            prop = held[side]
            spec = dict(spec) if isinstance(spec, dict) else {}
            spec.setdefault('shape', 'grip')
            spec.setdefault('at', self.data['wardrobe'][prop].get('hold') or self.data['hand_slots']['hold'][side])
            spec['prop'] = prop
        if spec in (None, 'pose'):
            if side in P['hands']:
                return dict(kind='pose')
            return dict(kind='none')      # e.g. skeptical: crossed arms are one layer
        if spec == 'none':
            return dict(kind='none')
        if isinstance(spec, str):
            spec = dict(shape=spec)
        sp = dict(kind='lib', side=side, shape=spec.get('shape', 'relaxed'), rot=spec.get('rot', 0.0),
                  scale=spec.get('scale', 1.0), prop=spec.get('prop'), dxy=spec.get('dxy', (0, 0)))
        if 'at' in spec:
            sp['at'] = list(spec['at'])
        elif side in P['hands']:
            sp['at'] = list(P['hands'][side]['c'])
        else:
            sp['at'] = list(self.data['hand_slots']['rest'][side])
        # each library hand is drawn for one screen side ('faces'); mirror it on the other side
        faces = self.data['hands'][sp['shape']].get('faces', 'L')
        sp['flip'] = (side != faces) != bool(spec.get('flip', False))
        return sp

    def _draw_hand(self, dst, P, side, sp, bob):
        if sp['kind'] == 'none':
            return
        if sp['kind'] == 'pose':
            h = P['hands'][side]
            self.paste_layer(dst, h['img'], h['at'], dxy=(0, bob)); return
        H = self.data['hands'][sp['shape']]
        k = self.data['lib_hand_scale'] * sp['scale']
        im = self.img(H['img'], scale=self.s * k)
        at = (sp['at'][0] + sp['dxy'][0], sp['at'][1] + sp['dxy'][1] + bob)
        X, Y = self.canvas_to_stage(*at)
        prop = sp.get('prop')
        anchor = H['grip'] if prop else H['c']
        if prop:
            W = self.data['wardrobe'][prop]
            pflip = side_of(sp) == 'L'
            if W.get('z') == 'hand':      # foam finger: replaces the hand
                self._draw_prop(dst, W, prop, (X, Y), sp, flip=pflip)
                return
            if W.get('z') != 'prop_back':  # prop_back props were drawn behind the body already
                self._draw_prop(dst, W, prop, (X, Y), sp, flip=pflip)
        _affine_paste(dst, im, (anchor[0] * self.s * k, anchor[1] * self.s * k), (X, Y), rot=sp['rot'], flip=sp['flip'])

    def _draw_prop(self, dst, W, key, XY, sp, flip):
        """Prop images are drawn for the screen-right hand; `flip` mirrors them for the left."""
        f = self.s * W['w'] / W['size'][0]
        im = self.img(W['img'], scale=f)
        ax, ay = W['axis']
        base = math.degrees(math.atan2(-ay, ax)) - 90.0   # angle of the axis from straight up (ccw +)
        tilt = W.get('tilt', 0.0)
        rot = -base - tilt if not flip else base + tilt
        rot += sp.get('rot', 0.0)
        g = W['grip']
        _affine_paste(dst, im, (g[0] * f, g[1] * f), XY, rot=rot, flip=flip)

    def _ward_img(self, key, part=None):
        W = self.data['wardrobe'][key]
        rel = W['img'] if part is None else W['img'].replace('.png', f'_{part}.png')
        return self.img(rel, scale=self.s * W['w'] / W['size'][0]), W

    def _draw_item(self, dst, P, key, part=None, dxy=(0, 0), hole_cut=None):
        im, W = self._ward_img(key, part)
        slot = W['slot']
        anc = P['anchors'][slot] if slot in P['anchors'] else self.data['anchors'][slot]
        x, y = anc[0] + W['off'][0] + dxy[0], anc[1] + W['off'][1] + dxy[1]
        X, Y = self.canvas_to_stage(x, y)
        f = self.s * W['w'] / W['size'][0]
        piv = (W['pivot'][0] * W['size'][0] * f, W['pivot'][1] * W['size'][1] * f)
        if hole_cut is not None:
            im = im.copy()
            # punch the mouth hole (beard): coordinates relative to the mouth pivot
            mh = W['mouth_hole']
            tmp = Image.new('RGBA', dst.size, (0, 0, 0, 0))
            _affine_paste(tmp, im, piv, (X, Y), rot=W.get('rot', 0))
            mx, my = self.canvas_to_stage(*P['mouth']['pivot'])
            cx, cy = mx + mh['c'][0] * self.s, my + mh['c'][1] * self.s
            rx, ry = mh['r'][0] * self.s, mh['r'][1] * self.s
            S = 2
            m = Image.new('L', (dst.size[0], dst.size[1]), 255)
            ImageDraw.Draw(m).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=0)
            from PIL import ImageChops
            tmp.putalpha(ImageChops.multiply(tmp.getchannel('A'), m))
            # an ink ring so the hole reads as drawn
            ring = Image.new('RGBA', dst.size, (0, 0, 0, 0))
            ImageDraw.Draw(ring).ellipse([cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1], fill=self.ink)
            ra = ImageChops.multiply(ring.getchannel('A'), tmp.getchannel('A').point(lambda v: 255 if v > 0 else 0))
            dst.alpha_composite(tmp)
            return
        _affine_paste(dst, im, piv, (X, Y), rot=W.get('rot', 0))

    def costume_items(self, costume):
        if costume is None: return []
        if isinstance(costume, str):
            if costume not in self.data['outfits']:
                return [costume] if costume in self.data['wardrobe'] else []
            return list(self.data['outfits'][costume])
        out = []
        for c in costume:
            out += self.costume_items(c) if isinstance(c, str) and c in self.data['outfits'] else [c]
        return out

    # ------------------------------------------------------------ body + tail
    def _tail(self, dst, t, amp):
        T = self.data['layers']['tail']
        im = self.img(T['img'])
        if amp == 0:
            self.paste_layer(dst, T['img'], T['at']); return
        a = np.asarray(im).astype(np.float32)
        h, w = a.shape[:2]
        out = np.zeros_like(a)
        xs = np.arange(w, dtype=np.float32)
        for y in range(h):
            u = y / max(1, h - 1)
            dx = amp * self.s * (u ** 1.6) * math.sin(2 * math.pi * t / 2.2 - u * 2.6)
            src = xs - dx
            x0 = np.floor(src).astype(int); fr = src - x0
            x0c = np.clip(x0, 0, w - 1); x1c = np.clip(x0 + 1, 0, w - 1)
            valid0 = (x0 >= 0) & (x0 < w); valid1 = (x0 + 1 >= 0) & (x0 + 1 < w)
            row = a[y]
            r0 = row[x0c] * valid0[:, None]; r1 = row[x1c] * valid1[:, None]
            # premultiplied blend
            al = r0[:, 3:4] * (1 - fr[:, None]) + r1[:, 3:4] * fr[:, None]
            rgb = (r0[:, :3] * r0[:, 3:4] * (1 - fr[:, None]) + r1[:, :3] * r1[:, 3:4] * fr[:, None]) / np.maximum(al, 1e-3)
            out[y, :, :3] = rgb; out[y, :, 3:4] = al
        tim = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
        X, Y = self.canvas_to_stage(*T['at'])
        dst.alpha_composite(tim, (int(round(X)), int(round(Y))))

    # ------------------------------------------------------------ main entry
    def render_frame(self, pose='neutral', mouth=None, eyes=None, costume=None, hands=None, t=0.0,
                     idle=True, tail_amp=22.0, sticker=False, mouth_boost=None):
        """Render one frame of the mascot on a transparent stage.

        pose    : one of POSES
        mouth   : None/'rest' (the pose's own drawn mouth) or one of MOUTHS
        mouth_boost: talking-mouth size multiplier; default grows automatically below scale 0.4
        eyes    : dict(look=None|'viewer'|(x,y) in -1..1|{'at': (cx, cy) canvas point},
                       blink=0..1, lid_u=0..1, lid_l=0..1, squint=0..1, brow=float or (L, R) in -1..1)
        costume : outfit name, item key, or list of them (see rig.json 'outfits'/'wardrobe')
        hands   : {'L': spec, 'R': spec}; spec None/'pose' = the pose's own hand, 'none', a hand
                  shape name, or dict(shape, at=(x,y) canvas, rot, scale, flip, dxy, prop)
        t       : seconds, drives idle float, hand drift and tail sway
        """
        P = self._pose(pose)
        eyes = eyes or {}
        # small on screen -> bigger talking mouths so lip-sync still reads (see Presenter)
        boost = mouth_boost if mouth_boost is not None else (1.0 if self.s >= 0.4 else min(1.35, 1.0 + (0.4 - self.s) * 1.6))
        if mouth is None:
            mouth = P.get('default_mouth', 'rest')
        items = self.costume_items(costume)
        hands = dict(hands or {})
        held = {}
        for it in items:
            W = self.data['wardrobe'][it]
            if W['slot'] == 'hand':
                held[W.get('side', 'R')] = it
        for side, sp in list(hands.items()):
            if isinstance(sp, dict) and sp.get('prop'):
                held[side] = sp['prop']
        dst = Image.new('RGBA', self.size, (0, 0, 0, 0))
        hand_bob = 7.0 * math.sin(2 * math.pi * (t - 0.3) / 2.4) if idle else 0.0
        # 1) behind the body: ring backs
        for it in items:
            if self.data['wardrobe'][it]['z'] == 'ring':
                self._draw_item(dst, P, it, 'back')
        # props held behind the body (umbrella): same placement as in front, drawn first
        for side in 'LR':
            if side in held and self.data['wardrobe'][held[side]].get('z') == 'prop_back':
                sp = self._hand_spec(P, side, hands.get(side), held)
                W = self.data['wardrobe'][held[side]]
                at = (sp['at'][0] + sp['dxy'][0], sp['at'][1] + sp['dxy'][1] + hand_bob)
                self._draw_prop(dst, W, held[side], self.canvas_to_stage(*at), sp, flip=(side == 'L'))
        # 2) tail + body
        self._tail(dst, t, tail_amp if idle else 0.0)
        B = P.get('body') or self.data['layers']['body']
        self.paste_layer(dst, B['img'], B['at'])
        # 3) face
        for side in 'LR':
            self._draw_eye(dst, P, side, eyes.get('look'), eyes.get('blink', 0.0), eyes.get('lid_u', 0.0),
                           eyes.get('lid_l', 0.0), eyes.get('squint', 0.0))
        self._draw_brows(dst, P, eyes.get('brow', 0.0))
        beard = [it for it in items if self.data['wardrobe'][it].get('mouth_hole')]
        if beard:
            for it in beard:
                self._draw_item(dst, P, it, hole_cut=True)
            self._draw_mouth(dst, P, 'closed' if mouth == 'rest' else mouth, boost)
        else:
            self._draw_mouth(dst, P, mouth, boost)
        for it in items:
            z = self.data['wardrobe'][it]['z']
            if z == 'face' and it not in beard: self._draw_item(dst, P, it)
        # 4) neck / ring fronts / head
        for it in items:
            z = self.data['wardrobe'][it]['z']
            if z == 'ring': self._draw_item(dst, P, it, 'front')
            elif z == 'neck': self._draw_item(dst, P, it)
        for it in items:
            if self.data['wardrobe'][it]['z'] == 'head': self._draw_item(dst, P, it)
        # 5) hands (+ held props under them)
        own = set(P['hands'])
        for side in 'LR':
            sp = self._hand_spec(P, side, hands.get(side), held)
            if sp['kind'] == 'none' and side not in own: continue
            self._draw_hand(dst, P, side, sp, hand_bob)
        if sticker:
            dst = self.sticker(dst)
        return dst

    def sticker(self, im, width=6):
        """Cream outline around the whole silhouette (for dark or busy backgrounds)."""
        from PIL import ImageFilter
        a = im.getchannel('A').point(lambda v: 255 if v > 40 else 0)
        r = a.filter(ImageFilter.MaxFilter(2 * max(1, int(round(width / 2))) + 1)).filter(ImageFilter.GaussianBlur(1))
        out = Image.new('RGBA', im.size, tuple(self.data['cream']) + (255,)); out.putalpha(r)
        out.alpha_composite(im)
        return out


# ---------------------------------------------------------------- scene placement
def place(scene, stage_img, rig, x, y, rot=0.0, scale=1.0, anchor=(640, 1180)):
    """Composite a rendered stage onto a scene so canvas point `anchor` (default: tail tip area)
    lands on scene (x, y). `scale` multiplies the rig's working scale. Subpixel and rotation safe."""
    ax, ay = rig.canvas_to_stage(*anchor)
    _affine_paste(scene, stage_img, (ax, ay), (x, y), rot=rot, scale=scale)


def canvas_to_scene(rig, cx, cy, x, y, rot=0.0, scale=1.0, anchor=(640, 1180)):
    """Where canvas point (cx, cy) ends up in the scene for a given place(...) call."""
    ax, ay = rig.canvas_to_stage(*anchor)
    sx, sy = rig.canvas_to_stage(cx, cy)
    dx, dy = (sx - ax) * scale, (sy - ay) * scale
    a = math.radians(rot)
    return (x + dx * math.cos(a) + dy * math.sin(a), y - dx * math.sin(a) + dy * math.cos(a))


def scene_to_canvas(rig, X, Y, x, y, rot=0.0, scale=1.0, anchor=(640, 1180)):
    """Inverse of canvas_to_scene: use it to aim the eyes at something in the scene."""
    a = math.radians(rot)
    dx, dy = X - x, Y - y
    ux = dx * math.cos(a) - dy * math.sin(a)
    uy = dx * math.sin(a) + dy * math.cos(a)
    ax, ay = rig.canvas_to_stage(*anchor)
    return rig.stage_to_canvas(ax + ux / scale, ay + uy / scale)


# ---------------------------------------------------------------- presenter layout (small, in a corner)
CHAR_TOP, CHAR_BOTTOM, CHAR_CX, CHAR_HALF_W = 59, 1208, 640, 440   # canvas extents of the plain figure


class Presenter:
    """Places the mascot as a small presenter over footage: corner slot, size as a fraction of frame
    height, enter/exit animations, shadow + cream rim, and scene<->canvas mapping for eye aim.

        pr = Presenter(slot='bottom-right', height=0.28)       # 28 % of frame height
        R = Rig(scale=pr.rig_scale)                             # render at the final size (no resampling)
        im = R.render_frame(..., eyes=dict(look={'at': pr.scene_to_canvas(R, 600, 300, t)}))
        pr.composite(scene, im, R, t, enter=(2.0, 'slide'), exit=(6.0, 'drop'))

    slot: bottom-left | bottom-right | bottom-centre ; peek: 0..0.6 of the figure hidden below the frame
    margin: safe margin as a fraction of frame width/height (5 % = title-safe)
    enter / exit: (time, style) with style 'slide' (up from the bottom edge, small overshoot),
                  'pop' (scale up from the anchor) for enter; 'drop' or 'pop' for exit. None = always in.
    absent: before enter / after exit, composite() draws nothing and visible() returns False.
    """
    def __init__(self, slot='bottom-right', height=0.28, peek=0.0, margin=0.05, frame=(1920, 1080),
                 shadow=True, rim=True):
        self.slot, self.height, self.peek, self.margin = slot, height, peek, margin
        self.W, self.H = frame
        self.shadow, self.rim = shadow, rim
        self.rig_scale = height * self.H / (CHAR_BOTTOM - CHAR_TOP)

    def base(self):
        """Scene position of the canvas anchor (CHAR_CX, CHAR_BOTTOM) when fully in."""
        k = self.rig_scale
        hw = CHAR_HALF_W * k
        mx, my = self.margin * self.W, self.margin * self.H
        x = {'bottom-left': mx + hw, 'bottom-right': self.W - mx - hw, 'bottom-centre': self.W / 2}[self.slot]
        y = self.H - my + self.peek * (CHAR_BOTTOM - CHAR_TOP) * k + (my if self.peek > 0 else 0)
        return x, y

    def transform(self, t, enter=None, exit=None):
        """-> (x, y, scale_mult, visible) for time t."""
        x, y = self.base()
        k = 1.0
        full = (CHAR_BOTTOM - CHAR_TOP) * self.rig_scale + self.margin * self.H + 20
        if enter is not None:
            te, style = enter
            u = (t - te) / 0.45
            if u < 0: return x, y, k, False
            if u < 1:
                sp = 1 - math.exp(-6 * u) * math.cos(9 * u)        # spring 0 -> 1 with overshoot
                if style == 'pop': k *= max(0.01, sp)
                else: y += (1 - sp) * full
        if exit is not None:
            tx, style = exit
            u = (t - tx) / 0.35
            if u >= 1: return x, y, k, False
            if u > 0:
                if style == 'pop': k *= max(0.01, 1 - ease(u)) * (1 + 0.15 * math.sin(math.pi * min(1, u * 2)))
                else:
                    a = -0.12 * math.sin(math.pi * min(1, u * 3)) if u < 0.33 else 0   # tiny hop, then fall
                    y += (u * u + a) * full
        return x, y, k, True

    def visible(self, t, enter=None, exit=None):
        return self.transform(t, enter, exit)[3]

    def scene_to_canvas(self, rig, X, Y, t=None, enter=None, exit=None):
        x, y, k, _ = self.transform(t if t is not None else 1e9, enter, None) if enter else (*self.base(), 1.0, True)
        return scene_to_canvas(rig, X, Y, x, y, scale=k * self.rig_scale / rig.s, anchor=(CHAR_CX, CHAR_BOTTOM))

    def composite(self, scene, stage_img, rig, t, enter=None, exit=None, bob=True):
        x, y, k, vis = self.transform(t, enter, exit)
        if not vis: return False
        if bob: y += 6 * self.rig_scale * math.sin(2 * math.pi * t / 2.4)
        img = stage_img
        if self.rim:
            img = rig.sticker(img, width=max(3, 9 * rig.s))
        sc = k * self.rig_scale / rig.s
        if self.shadow:
            from PIL import ImageFilter
            a = img.getchannel('A').filter(ImageFilter.GaussianBlur(max(2, 10 * rig.s)))
            sh = Image.new('RGBA', img.size, (20, 14, 10, 255))
            sh.putalpha(a.point(lambda v: int(v * 0.38)))
            off = 10 * rig.s
            place(scene, sh, rig, x + off * sc, y + off * 1.2 * sc, scale=sc, anchor=(CHAR_CX, CHAR_BOTTOM))
        place(scene, img, rig, x, y, scale=sc, anchor=(CHAR_CX, CHAR_BOTTOM))
        return True


# ---------------------------------------------------------------- timed sequences (pipeline entry)
def _lerp_look(a, b, u):
    return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)


class Sequence:
    """Evaluate a timed spec into render_frame() arguments. Spec (dict or JSON file):

    {"fps": 30, "duration": 6.0,
     "visemes": "proof/vo/visemes.json",            # from lipsync.py
     "lines": [{"id": "p1", "at": 0.5}],             # when each voice line starts
     "keys": [{"t": 0.0, "pose": "front", "costume": "plain", "look": "viewer", "hands": {}, "brow": 0},
              {"t": 2.0, "pose": "reveal"},
              {"t": 3.5, "look": {"at": [1500, 400]}, "hands": {"R": "pointing"}}],
     "blinks": "auto" | [1.5, 4.0],
     "look_ease": 0.3}
    Keys hold until the next key that sets the same field; 'look' eases over look_ease seconds.
    Silent stretches use the pose's own mouth ('rest'); 'front' uses 'closed'.
    """
    FIELDS = ('pose', 'costume', 'look', 'hands', 'brow', 'mouth_override')

    def __init__(self, spec, base=None):
        if isinstance(spec, (str, Path)):
            base = Path(spec).parent; spec = json.load(open(spec))
        self.spec, self.base = spec, Path(base or '.')
        self.fps = spec.get('fps', 30); self.duration = spec['duration']
        vp = spec.get('visemes')
        self.vis = {v['id']: v for v in json.load(open(self.base / vp))} if vp else {}
        self.lines = [(L['at'], self.vis[L['id']]) for L in spec.get('lines', [])]
        self.keys = sorted(spec.get('keys', []), key=lambda k: k['t'])
        b = spec.get('blinks', 'auto')
        if b == 'auto':
            rng = np.random.default_rng(3); b = []; t = 1.2
            while t < self.duration: b.append(round(t, 2)); t += float(rng.uniform(2.4, 4.6))
        self.blinks = b

    def _field(self, name, t, default=None):
        val, tk, prev = default, None, default
        for k in self.keys:
            if k['t'] > t: break
            if name in k: prev, val, tk = val, k[name], k['t']
        return val, prev, tk

    def mouth(self, t):
        for at, v in self.lines:
            lt = t - at
            if 0 <= lt < v['dur']:
                for a, b, m in v['visemes']:
                    if a <= lt < b: return m
                return 'closed'
        return None

    def blink(self, t):
        for tb in self.blinks:
            u = (t - tb) / 0.2
            if 0 <= u <= 1:
                return 1.0 if 0.3 < u < 0.5 else (u / 0.3 if u <= 0.3 else 1 - (u - 0.5) / 0.5)
        return 0.0

    def args(self, rig, t):
        pose = self._field('pose', t, 'neutral')[0]
        P = rig._pose(pose)
        look, prev, tk = self._field('look', t, None)
        def vec(l):
            if l is None: return None
            if isinstance(l, dict): return rig._look_vec(P, {'at': tuple(l['at'])}, 'L')
            if l == 'viewer': return (0.0, 0.05)
            return tuple(l)
        v, pv = vec(look), vec(prev)
        if v is not None and pv is not None and tk is not None:
            v = _lerp_look(pv, v, ease((t - tk) / self.spec.get('look_ease', 0.3)))
        m = self._field('mouth_override', t, None)[0] or self.mouth(t)
        return dict(pose=pose, mouth=m, costume=self._field('costume', t, None)[0],
                    hands=self._field('hands', t, {})[0] or {},
                    eyes=dict(look=v, blink=self.blink(t), brow=self._field('brow', t, 0.0)[0]), t=t)


def render_sequence(spec, out_dir, scale=0.6, plate=None, mp4=None):
    """Render a Sequence to RGBA PNG frames (out_dir/f_00000.png, stage-sized, transparent) or, with
    plate + mp4, straight onto a 1920x1080 plate image (character placed bottom-left-ish at 'place' in spec)."""
    import subprocess
    S = spec if isinstance(spec, Sequence) else Sequence(spec)
    R = Rig(scale=scale)
    out_dir = Path(out_dir); out_dir.mkdir(parents=True, exist_ok=True)
    n = int(round(S.duration * S.fps))
    proc = None
    if plate and mp4:
        bg = Image.open(plate).convert('RGBA').resize((1920, 1080), Image.LANCZOS)
        proc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1920x1080',
                                 '-r', str(S.fps), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', str(mp4)],
                                stdin=subprocess.PIPE)
        px, py = S.spec.get('place', [560, 1040])
    for i in range(n):
        t = i / S.fps
        im = R.render_frame(**S.args(R, t))
        if proc:
            sc = bg.copy(); place(sc, im, R, px, py + 8 * math.sin(2 * math.pi * t / 2.4))
            proc.stdin.write(sc.convert('RGB').tobytes())
        else:
            im.save(out_dir / f'f_{i:05d}.png')
    if proc:
        proc.stdin.close(); proc.wait()
    return n


def _cli():
    import argparse
    ap = argparse.ArgumentParser(description='Hooded-ghost rig CLI')
    sub = ap.add_subparsers(dest='cmd', required=True)
    f = sub.add_parser('frame', help='render one frame to PNG')
    f.add_argument('out'); f.add_argument('--pose', default='neutral'); f.add_argument('--mouth')
    f.add_argument('--look', help="viewer | x,y (-1..1) | at:cx,cy (canvas)"); f.add_argument('--blink', type=float, default=0)
    f.add_argument('--brow', type=float, default=0); f.add_argument('--costume'); f.add_argument('--handL'); f.add_argument('--handR')
    f.add_argument('--t', type=float, default=0); f.add_argument('--scale', type=float, default=0.6)
    f.add_argument('--sticker', action='store_true')
    s = sub.add_parser('sequence', help='render a timed spec (see Sequence) to PNG frames or an mp4 over a plate')
    s.add_argument('spec'); s.add_argument('out_dir'); s.add_argument('--scale', type=float, default=0.6)
    s.add_argument('--plate'); s.add_argument('--mp4')
    sub.add_parser('list', help='list poses, mouths, hands, wardrobe, outfits')
    a = ap.parse_args()
    if a.cmd == 'list':
        d = json.load(open(HERE / 'rig.json'))
        print('poses  :', ' '.join(d['poses'])); print('mouths :', ' '.join(MOUTHS)); print('hands  :', ' '.join(d['hands']))
        print('items  :', ' '.join(d['wardrobe'])); print('outfits:', ' '.join(d['outfits']))
    elif a.cmd == 'frame':
        look = None
        if a.look == 'viewer': look = 'viewer'
        elif a.look and a.look.startswith('at:'): look = {'at': tuple(float(v) for v in a.look[3:].split(','))}
        elif a.look: look = tuple(float(v) for v in a.look.split(','))
        hands = {k: v for k, v in (('L', a.handL), ('R', a.handR)) if v}
        R = Rig(scale=a.scale)
        costume = a.costume.split('+') if a.costume and '+' in a.costume else a.costume
        R.render_frame(a.pose, a.mouth, dict(look=look, blink=a.blink, brow=a.brow), costume, hands, a.t,
                       sticker=a.sticker).save(a.out)
        print('wrote', a.out)
    elif a.cmd == 'sequence':
        n = render_sequence(a.spec, a.out_dir, a.scale, a.plate, a.mp4); print('frames', n)


if __name__ == '__main__':
    _cli()
