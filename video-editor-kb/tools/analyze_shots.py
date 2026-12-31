# Reads EVERY frame of the video (24 fps) at 192x108 and writes:
#   analysis/frame_metrics.csv  one row per frame: cut score, camera motion (dx, dy, scale, rotation), brightness, saturation
#   analysis/shots.csv          one row per detected shot: start/end/duration, movement label, look stats
# Usage: python analyze_shots.py <video> <analysis_dir>
import csv, math, subprocess, sys
import numpy as np, cv2

src, out = sys.argv[1], sys.argv[2]
W, H = 192, 108
probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate",
                        "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip()
num, den = probe.split("/"); FPS = float(num) / float(den)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={W}:{H}", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"],
                     stdout=subprocess.PIPE, bufsize=W * H * 3 * 64)
win = cv2.createHanningWindow((W, H), cv2.CV_32F)
center = (W / 2, H / 2); MAXR = H / 2.0; M = W / math.log(MAXR)  # log-polar: x = M*ln(r)


def hist(hsv):
    h = cv2.calcHist([hsv], [0, 1], None, [16, 8], [0, 180, 0, 256]); cv2.normalize(h, h); return h


def logpolar(g):
    f = np.fft.fftshift(np.abs(np.fft.fft2(g * win)))
    f = np.log1p(f).astype(np.float32)
    return cv2.warpPolar(f, (W, H), center, MAXR, cv2.INTER_LINEAR + cv2.WARP_POLAR_LOG)


rows, prev = [], None
fw = open(f"{out}/frame_metrics.csv", "w", newline="")
cw = csv.writer(fw); cw.writerow(["frame", "t", "cut_score", "pix_diff", "dx", "dy", "scale", "rot_deg", "bright", "sat"])
n = 0
while True:
    buf = p.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    img = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    hs = hist(hsv)
    bright, sat = float(hsv[..., 2].mean()), float(hsv[..., 1].mean())
    if prev is None:
        cut, pd, dx, dy, sc, rot = 0, 0, 0, 0, 1, 0
    else:
        pg, ph, plp = prev
        cut = 1 - cv2.compareHist(ph, hs, cv2.HISTCMP_CORREL)
        pd = float(np.abs(g - pg).mean())
        (dx, dy), _ = cv2.phaseCorrelate(pg, g, win)
        lp = logpolar(g)
        (sx, sy), _ = cv2.phaseCorrelate(plp, lp)
        sc = math.exp(sx / M); rot = -sy * 360.0 / H
    prev = (g, hs, logpolar(g) if prev is None else lp)
    t = n / FPS
    r = (n, round(t, 3), round(cut, 4), round(pd, 2), round(dx, 3), round(dy, 3), round(sc, 4), round(rot, 3), round(bright, 1), round(sat, 1))
    cw.writerow(r); rows.append(r); n += 1
    if n % 24000 == 0: print("frames", n, flush=True)
fw.close()

# ---- cut detection: histogram jump that also stands out against its neighbours (handles flashes and fast pans)
cutv = np.array([r[2] for r in rows]); pdv = np.array([r[3] for r in rows])
cuts = [0]
for i in range(1, len(rows)):
    lo, hi = max(1, i - 12), min(len(rows), i + 13)
    neigh = np.median(np.r_[cutv[lo:i], cutv[i + 1:hi]]) if hi - lo > 1 else 0
    pneigh = np.median(np.r_[pdv[lo:i], pdv[i + 1:hi]]) if hi - lo > 1 else 0
    hard = (cutv[i] > 0.35 and cutv[i] > neigh * 4 + 0.08) or (pdv[i] > 28 and pdv[i] > pneigh * 3 + 10)
    if hard and i - cuts[-1] >= 6:  # 0.25 s minimum shot
        cuts.append(i)
cuts.append(len(rows))


def label(seg):
    dx = np.array([r[4] for r in seg]); dy = np.array([r[5] for r in seg]); sc = np.array([r[6] for r in seg])
    dx = np.clip(dx, -20, 20); dy = np.clip(dy, -20, 20); sc = np.clip(sc, 0.9, 1.1)
    px = dx.sum() / W * 100; py = dy.sum() / H * 100       # total travel in % of frame
    zoom = (np.prod(sc) - 1) * 100                          # total scale change in %
    jitter = float(np.std(np.diff(dx)) + np.std(np.diff(dy))) if len(seg) > 3 else 0
    tags = []
    if abs(zoom) > 6: tags.append("push-in/zoom-in" if zoom > 0 else "pull-out/zoom-out")
    if abs(px) > 15: tags.append("pan/truck-left" if px > 0 else "pan/truck-right")
    if abs(py) > 15: tags.append("tilt/pedestal-up" if py > 0 else "tilt/pedestal-down")
    if jitter > 0.9: tags.append("handheld")
    if not tags: tags.append("static/locked-off" if jitter < 0.35 else "static-handheld")
    return tags, px, py, zoom, jitter


with open(f"{out}/shots.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["shot", "start_frame", "end_frame", "start_s", "end_s", "dur_s", "movement", "travel_x_pct", "travel_y_pct",
                "zoom_pct", "jitter", "bright", "sat"])
    for k in range(len(cuts) - 1):
        a, b = cuts[k], cuts[k + 1]; seg = rows[a + 1:b] if b - a > 2 else rows[a:b]
        tags, px, py, zm, jt = label(seg)
        w.writerow([k + 1, a, b - 1, round(a / FPS, 2), round(b / FPS, 2), round((b - a) / FPS, 2), "+".join(tags),
                    round(px, 1), round(py, 1), round(zm, 1), round(jt, 2),
                    round(np.mean([r[8] for r in rows[a:b]]), 1), round(np.mean([r[9] for r in rows[a:b]]), 1)])
print("frames", n, "shots", len(cuts) - 1, "fps", FPS)
