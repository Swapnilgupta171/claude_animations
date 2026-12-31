# One decode pass: saves the middle frame of every shot (analysis/frames/shot_NNNN.jpg, 384x216)
# and builds labelled contact sheets per chapter (analysis/sheets/<chapter>_NN.jpg, 6x6 shots each).
# Usage: python keyframes_and_sheets.py <video> <analysis_dir> <info.json>
import csv, json, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

src, out, info = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 384, 216
shots = list(csv.DictReader(open(f"{out}/shots.csv")))
want = {}
for s in shots:
    a, b = int(s["start_frame"]), int(s["end_frame"])
    want[(a + b) // 2] = int(s["shot"])
os.makedirs(f"{out}/frames", exist_ok=True)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={W}:{H}", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"],
                     stdout=subprocess.PIPE, bufsize=W * H * 3 * 32)
n = 0
last = max(want)
while n <= last:
    buf = p.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    if n in want:
        Image.frombuffer("RGB", (W, H), buf).save(f"{out}/frames/shot_{want[n]:04d}.jpg", quality=82)
    n += 1
p.kill()

_inf = json.load(open(info, encoding="utf-8"))
chapters = [(c["start_time"], c["end_time"], c["title"].split(" - ")[-1]) for c in (_inf.get("chapters") or [])] or [(0, 1e9, "Full video")]
try: font = ImageFont.truetype("arial.ttf", 18)
except Exception: font = ImageFont.load_default()
os.makedirs(f"{out}/sheets", exist_ok=True)
index = []
for ci, (cs, ce, title) in enumerate(chapters):
    cs_shots = [s for s in shots if cs <= float(s["start_s"]) < ce]
    slug = f"{ci:02d}_" + "".join(ch if ch.isalnum() else "_" for ch in title).strip("_")[:40]
    for page in range(0, len(cs_shots), 36):
        grp = cs_shots[page:page + 36]
        sheet = Image.new("RGB", (6 * W, 6 * (H + 26)), (20, 20, 20))
        d = ImageDraw.Draw(sheet)
        for k, s in enumerate(grp):
            x, y = (k % 6) * W, (k // 6) * (H + 26)
            fp = f"{out}/frames/shot_{int(s['shot']):04d}.jpg"
            if os.path.exists(fp): sheet.paste(Image.open(fp), (x, y))
            t = float(s["start_s"])
            lab = f"#{s['shot']} {int(t//3600)}:{int(t%3600//60):02d}:{int(t%60):02d} {float(s['dur_s']):.1f}s {s['movement'].split('+')[0][:14]}"
            d.text((x + 4, y + H + 3), lab, fill=(235, 235, 235), font=font)
        name = f"{out}/sheets/{slug}_{page // 36 + 1:02d}.jpg"
        sheet.save(name, quality=80)
        index.append((title, name, grp[0]["shot"], grp[-1]["shot"]))
with open(f"{out}/sheets/INDEX.md", "w", encoding="utf-8") as f:
    f.write("| Chapter | Sheet | Shots |\n|---|---|---|\n")
    for t, nme, a, b in index: f.write(f"| {t} | {os.path.basename(nme)} | {a}–{b} |\n")
print("frames saved", len(os.listdir(f"{out}/frames")), "sheets", len(index))
