"""Post-render finish (2026-12-06, owner-approved looks from projects/RM_december/fx-test): vignette + emotion grade/overlay
+ ambience on a rendered reel. Runs after render, never changes the raw render.

  python tools/finish.py <project> [--look pain|fear|validation|aspiration|none] [--calm-from <line>] [--out file.mp4]

script.json:  "finish": {"look": "pain", "calm_from": 12}
  look       the hook emotion; its look and ambience run from frame 0
  calm_from  line index where the warm turn starts (Type A). From there a 1 s crossfade into the CALM CLOSE look
             (warm, light vignette, window light + paper texture, rain with wind chimes, harp down). Leave out for Type B.
Without "finish" the reel gets only the owner's vignette (multiply 0.75).
Input: renders/<project>.mp4 + data/mix.wav (the current mix, so a remix needs no re-render). Output: renders/<project>_final.mp4.
"""
import json, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LAB = HERE.parents[1]                      # insta-animation/
VIG = LAB / 'assets' / 'vignette.jpg'
OV = LAB / 'assets' / 'overlays'
SFX = LAB / 'sfx' / 'pixabay'

args = sys.argv[1:]
P = Path(args[0]).resolve()
def opt(name, default=None):
    return args[args.index(name) + 1] if name in args else default

script = json.loads((P / 'script.json').read_text(encoding='utf-8'))
fin = script.get('finish') or {}
look = opt('--look', fin.get('look', 'none'))
calm_line = opt('--calm-from', fin.get('calm_from'))
lines = json.loads((P / 'data' / 'lines.json').read_text(encoding='utf-8'))['lines']
src = P / 'renders' / f'{P.name}.mp4'
out = Path(opt('--out', P / 'renders' / f'{P.name}_final.mp4'))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(src)],
                           capture_output=True, text=True, check=True).stdout.strip())
tc = float(lines[int(calm_line)]['start']) if calm_line is not None else None
reveal = script.get('reveal')
t_reveal = float(lines[int(reveal)]['start']) if reveal is not None else 0.68 * dur

inputs, graph = [], []
def add(*a):
    inputs.extend(a); return sum(1 for x in inputs if x == '-i') - 1   # index of the input just added

V = add('-i', str(src))
A = add('-i', str(P / 'data' / 'mix.wav'))
COVER = 'scale=-2:1920,crop=1080:1920'
def vig():
    return add('-loop', '1', '-framerate', '30', '-i', str(VIG))
def loop(f):
    return add('-stream_loop', '-1', '-i', str(f))

# ── looks: each takes a video label and writes an output label
def edge_look(src_l, out_l, n, grade, sigma, expr):
    m, g = vig(), vig()
    graph.append(f"[{src_l}]{grade},format=gbrp,split[s{n}][bl{n}];[bl{n}]gblur=sigma={sigma}[bb{n}];"
                 f"[{m}:v]scale=1080:1920,format=gbrp,negate,curves=all='0/0 0.35/0 1/1'[mk{n}];[s{n}][bb{n}][mk{n}]maskedmerge[e{n}];"
                 f"[{g}:v]scale=1080:1920,format=gbrp[vg{n}];[e{n}][vg{n}]blend={expr}:shortest=1,format=yuv420p,fps=30[{out_l}]")

def overlay_look(src_l, out_l, n, grade, vop, ov_chain, oop):
    g = vig()
    graph.append(f"[{src_l}]{grade},format=gbrp[g{n}];[{g}:v]scale=1080:1920,format=gbrp[vg{n}];"
                 f"[g{n}][vg{n}]blend=all_mode=multiply:all_opacity={vop}:shortest=1[b{n}];{ov_chain(n)};"
                 f"[b{n}][o{n}]blend=all_mode=screen:all_opacity={oop}:shortest=1,format=yuv420p,fps=30[{out_l}]")

def mul(o, breathe=None):
    # a static vignette uses the built-in multiply mode (fast); only the breathing one needs a per-pixel expression (slow)
    if not breathe: return f'all_mode=multiply:all_opacity={o}'
    k = f'({o}+{breathe}*sin(2*PI*T/1.05))'
    return f"all_expr='A*(1-{k})+A*B/255*{k}'"

def make_look(name, src_l, out_l, n):
    if name == 'pain':
        edge_look(src_l, out_l, n, 'colorbalance=rs=-0.05:bs=0.07:rm=-0.02:bm=0.04,eq=saturation=0.78:contrast=1.04', 7, mul(0.82))
    elif name == 'fear':
        edge_look(src_l, out_l, n, 'colorbalance=rs=-0.07:bs=0.09:rh=-0.03:bh=0.04,eq=brightness=-0.04:saturation=0.7:contrast=1.1', 8, mul(0.86, 0.08))
    elif name == 'validation':
        i = loop(OV / 'dust-blue.mp4')
        overlay_look(src_l, out_l, n, 'eq=saturation=0.95', 0.6, lambda n: f'[{i}:v]{COVER},format=gbrp,fps=30[o{n}]', 0.7)
    elif name == 'aspiration':
        i = loop(OV / 'light-leak-burn.mp4')
        overlay_look(src_l, out_l, n, 'colorbalance=rs=0.04:gs=0.01:bs=-0.03,eq=saturation=1.02', 0.45, lambda n: f'[{i}:v]{COVER},format=gbrp,fps=30[o{n}]', 0.4)
    elif name == 'calm':
        i = loop(OV / 'light-leak-flare.mp4'); pp = add('-loop', '1', '-framerate', '30', '-i', str(OV / 'paper-texture.jpg'))
        overlay_look(src_l, out_l, n, 'colorbalance=rs=0.05:bs=-0.04:rh=0.03,eq=saturation=1.0', 0.35,
                     lambda n: f'[{i}:v]{COVER},format=gbrp,fps=30[lk{n}];[{pp}:v]scale=1080:1920,format=gbrp[pp{n}];[lk{n}][pp{n}]blend=all_mode=softlight:all_opacity=0.35:shortest=1[o{n}]', 0.14)
    else:   # plain: the owner's vignette only
        g = vig()
        graph.append(f"[{src_l}]format=gbrp[g{n}];[{g}:v]scale=1080:1920,format=gbrp[vg{n}];[g{n}][vg{n}]blend=all_mode=multiply:all_opacity=0.75:shortest=1,format=yuv420p,fps=30[{out_l}]")

# ── ambience: (file, loudness LUFS, loop?, start offset s within the part, keep s)
AMB = {
    'pain': [('amb-rain-window', -34, True, 0, None), ('acc-heartbeat-slow', -30, True, 0, None)],
    'fear': [('amb-wind-winter', -33, True, 0, None), ('amb-thunder-distant', -32, False, 2.5, None), ('acc-heartbeat-intense', -30, True, 0, None)],
    'validation': [('amb-rain-soft', -36, True, 0, None), ('soft-chime-celestial', -28, False, 'reveal', 6)],
    'aspiration': [('amb-wind-leaves', -34, True, 0, None), ('soft-harp-up', -27, False, 0.5, None)],
    'calm': [('amb-rain-windchimes', -34, True, 0, None), ('soft-harp-down', -29, False, 0, 8)],
}
FMT = 'aresample=48000,aformat=channel_layouts=stereo'
alabels = []
def ambience(name, t0, t1):
    """Ambience for one part, from t0 to t1 (s in the reel), soft fades at both ends."""
    for k, (f, lufs, lp, off, keep) in enumerate(AMB.get(name, [])):
        at = t_reveal if off == 'reveal' else t0 + off
        if at >= t1 - 0.5: continue
        length = min(keep or 1e9, t1 - at)
        i = loop(SFX / f'{f}.mp3') if lp else add('-i', str(SFX / f'{f}.mp3'))
        lab = f'{name}{k}'
        fo = min(1.5, length / 3)
        graph.append(f"[{i}:a]{FMT},atrim=0:{length:.3f},asetpts=PTS-STARTPTS,loudnorm=I={lufs}:TP=-9,{FMT},"
                     f"afade=t=in:d={0.8 if lp else 0.02},afade=t=out:st={max(0, length - fo):.3f}:d={fo:.3f},"
                     f"adelay={int(at * 1000)}|{int(at * 1000)}[{lab}]")
        alabels.append(lab)

# ── build
if tc is None:
    make_look(look, '0:v', 'vout', 1)
    ambience(look, 0, dur)
else:
    # cut first, then grade: each part is processed once (2x faster than grading the whole reel twice)
    graph.append(f'[0:v]split[v0a][v0b];[v0a]trim=0:{tc + 0.5:.3f},setpts=PTS-STARTPTS[va];[v0b]trim={tc - 0.5:.3f},setpts=PTS-STARTPTS[vb]')
    make_look(look, 'va', 'la', 1); make_look('calm', 'vb', 'lb', 2)
    graph.append(f'[la][lb]xfade=transition=fade:duration=1:offset={tc - 0.5:.3f}[vout]')
    ambience(look, 0, tc + 0.5)
    ambience('calm', tc - 0.5, dur)
graph.append(f"[{A}:a]{FMT}[mix]")
graph.append(f"[mix]{''.join(f'[{l}]' for l in alabels)}amix=inputs={1 + len(alabels)}:normalize=0:duration=first,"
             f"loudnorm=I=-14:TP=-1.5:LRA=11,{FMT}[aout]")

cmd = ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(graph), '-map', '[vout]', '-map', '[aout]',
       '-t', f'{dur:.3f}', '-r', '30', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
       '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', str(out)]
print(f'finish: look {look}' + (f' -> calm close from line {calm_line} ({tc:.2f} s)' if tc is not None else '') + f' · {len(alabels)} ambience layers')
subprocess.run(cmd, check=True)
print(out)
