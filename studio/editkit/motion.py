# Motion pass: punch-ins, shakes, whips, zoom-blur, flashes and glitches on a finished picture, driven by a cue list.
# Usage: python motion.py base.mp4 cues.json audio.wav out.mp4 [--preview SECONDS_LIST]
# cues.json = {"fps": 30, "cues": [ {"type": "punch", "t": 9.3, "amt": .12, "until": 11.2, ...}, ... ]}
#   punch   t, amt (0.12 = 12 %), until (hold end, default t+1), cx, cy (zoom centre px), in (s, .08), out (s, .25)
#   shake   t, amp (px, 14), dur (s, .35), rot (degrees, .4)
#   whip    t (the cut), dir ("left"|"right"), dur (s each side, .12), dist (fraction of width, .45)
#   zoomblur t (the cut), dur (s each side, .12), amt (scale bump, .18)
#   flash   t, dur (s, .12), a (peak opacity, .8), color [r,g,b]
#   glitch  t, dur (s, .35), amp (px, 18), seed
# Transforms use reflected borders, so edges never show. Frames with no active cue pass through untouched.
import json, math, subprocess, sys
import numpy as np, cv2

W, H = 1920, 1080
def ease_out(p): p = min(max(p, 0), 1); return 1 - (1 - p) ** 3
def ease_in(p): p = min(max(p, 0), 1); return p ** 3
def ease_io(p): p = min(max(p, 0), 1); return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2

def state(t, cues):
    """Return the per-frame transform and effect parameters at time t."""
    z, cx, cy, dx, dy, rot, blur_x, zblur, flash, glitch = 1.0, W / 2, H / 2, 0.0, 0.0, 0.0, 0, 0.0, None, None
    for c in cues:
        k = c['type']; t0 = c['t']
        if k == 'punch':
            a, ti, to, until = c.get('amt', .12), c.get('in', .08), c.get('out', .25), c.get('until', t0 + 1)
            if t0 <= t < until + to:
                p = ease_out((t - t0) / ti) * (1 - ease_io((t - until) / to) if t > until else 1)
                z *= 1 + a * p; cx, cy = c.get('cx', cx), c.get('cy', cy)
        elif k == 'shake':
            d, amp = c.get('dur', .35), c.get('amp', 14)
            if t0 <= t < t0 + d:
                u = (t - t0) / d; e = (1 - u) ** 2; f = 2 * math.pi * 11 * (t - t0)
                dx += amp * e * math.sin(f); dy += amp * .7 * e * math.sin(f * 1.3 + 1.1); rot += c.get('rot', .4) * e * math.sin(f * .8 + .5)
        elif k == 'whip':
            d, dist = c.get('dur', .12), c.get('dist', .45) * W; s = -1 if c.get('dir', 'left') == 'left' else 1
            if t0 - d <= t < t0:   # outgoing shot accelerates away
                p = ease_in((t - (t0 - d)) / d); dx += s * dist * p; blur_x = max(blur_x, int(160 * p))
            elif t0 <= t < t0 + d: # incoming shot arrives from the other side and settles
                p = 1 - ease_out((t - t0) / d); dx += -s * dist * p; blur_x = max(blur_x, int(160 * p))
        elif k == 'zoomblur':
            d, a = c.get('dur', .12), c.get('amt', .18)
            if t0 - d <= t < t0 + d:
                p = 1 - abs(t - t0) / d; p = p * p; z *= 1 + a * p * (1 if t < t0 else .6); zblur = max(zblur, p)
        elif k == 'flash':
            d = c.get('dur', .12)
            if t0 <= t < t0 + d: a = c.get('a', .8) * (1 - (t - t0) / d) ** 2; flash = (a, c.get('color', [255, 250, 240]))
        elif k == 'glitch':
            d = c.get('dur', .35)
            if t0 <= t < t0 + d: glitch = (c.get('amp', 18) * (1 - .6 * (t - t0) / d), c.get('seed', 7) + int((t - t0) * 30))
    return z, cx, cy, dx, dy, rot, blur_x, zblur, flash, glitch

def apply(img, st):
    z, cx, cy, dx, dy, rot, blur_x, zblur, flash, glitch = st
    if z != 1 or dx or dy or rot:
        M = cv2.getRotationMatrix2D((cx, cy), rot, z); M[0, 2] += dx; M[1, 2] += dy
        img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    if blur_x > 2:
        k = np.ones((1, blur_x | 1), np.float32) / (blur_x | 1); img = cv2.filter2D(img, -1, k, borderType=cv2.BORDER_REFLECT)
    if zblur > .02:
        acc = img.astype(np.float32); n = 7
        for i in range(1, n):
            s = 1 + .06 * zblur * i; M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, s)
            acc += cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        img = (acc / n).astype(np.uint8)
    if glitch:
        amp, seed = glitch; r = np.random.default_rng(seed); a = int(amp)
        out = img.copy(); out[:, :, 0] = np.roll(img[:, :, 0], -a, axis=1); out[:, :, 2] = np.roll(img[:, :, 2], a, axis=1)
        for _ in range(6):   # a few torn horizontal slices
            y0 = int(r.integers(0, H - 40)); h = int(r.integers(8, 60)); out[y0:y0 + h] = np.roll(out[y0:y0 + h], int(r.integers(-3, 4) * a), axis=1)
        img = out
    if flash:
        a, col = flash; img = cv2.addWeighted(img, 1 - a, np.full_like(img, col), a, 0)
    return img

def main():
    base, cues_path, audio, out = sys.argv[1:5]
    cfg = json.load(open(cues_path)); cues = cfg['cues']; fps = cfg.get('fps', 30)
    global W, H; W, H = cfg.get('w', 1920), cfg.get('h', 1080)   # frame size from the cue file (vertical Shorts: 1080x1920)
    preview = None
    if '--preview' in sys.argv: preview = [float(v) for v in sys.argv[sys.argv.index('--preview') + 1].split(',')]
    n = int(float(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', base]).strip()))
    rd = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', base, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    if preview is None:
        wr = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-i', audio,
                               '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(fps),
                               '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    want = {round(p * fps) for p in preview} if preview else set()
    for i in range(n):
        buf = rd.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        t = i / fps
        if preview is not None and i not in want: continue
        img = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        st = state(t, cues)
        if st[0] != 1 or any(st[3:6]) or st[6] or st[7] or st[8] or st[9]: img = apply(img, st)
        if preview is not None: cv2.imwrite(out.replace('.png', f'_{t:07.2f}.png'), cv2.cvtColor(img, cv2.COLOR_RGB2BGR)); continue
        wr.stdin.write(np.ascontiguousarray(img).tobytes())
        if i % 300 == 0: print('frame', i, 'of', n, flush=True)
    rd.stdout.close(); rd.wait()
    if preview is None: wr.stdin.close(); wr.wait(); print('done', out)

if __name__ == '__main__': main()
