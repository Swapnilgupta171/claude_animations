# Screen-recording tutorials have few hard cuts, so also sample the picture on a clock:
# one frame every STEP seconds (default 2 s) -> analysis/timed/t_hh-mm-ss.jpg (640x360)
# and 4x4 contact sheets analysis/timed_sheets/sheet_NN.jpg labelled with the time.
# Usage: python timed_sheets.py <video> <analysis_dir> [step_s]
import os, subprocess, sys, glob
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
step = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
td, sd = f"{out}/timed", f"{out}/timed_sheets"
os.makedirs(td, exist_ok=True); os.makedirs(sd, exist_ok=True)
# NOTE: plain fps=1/N snaps to the nearest frame and lands ~N/2 s off the label (sheets made on 2026-12-09 read
# about 1 s early). round=down makes output frame k = the frame at exactly k*step s.
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", f"fps=1/{step}:round=down,scale=640:360", "-q:v", "4",
                f"{td}/f_%05d.jpg"], check=True)
files = sorted(glob.glob(f"{td}/f_*.jpg"))
named = []
for i, f in enumerate(files):
    t = int(i * step)
    n = f"{td}/t_{t//3600:02d}-{t%3600//60:02d}-{t%60:02d}.jpg"
    os.replace(f, n); named.append((t, n))
try: font = ImageFont.truetype("arial.ttf", 22)
except Exception: font = ImageFont.load_default()
W, H = 640, 360
for p in range(0, len(named), 16):
    grp = named[p:p + 16]
    sheet = Image.new("RGB", (4 * W, 4 * (H + 30)), (20, 20, 20)); d = ImageDraw.Draw(sheet)
    for k, (t, n) in enumerate(grp):
        x, y = (k % 4) * W, (k // 4) * (H + 30)
        sheet.paste(Image.open(n), (x, y))
        d.text((x + 6, y + H + 4), f"{t//60:02d}:{t%60:02d}", fill=(240, 240, 240), font=font)
    sheet.save(f"{sd}/sheet_{p // 16 + 1:02d}.jpg", quality=78)
print("timed frames", len(named), "sheets", (len(named) + 15) // 16)
