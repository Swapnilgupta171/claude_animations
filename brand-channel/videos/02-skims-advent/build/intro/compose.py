# Edit Step 2: animation frames + creator clips (masked into the frame/phone) + narration and clip audio.
import json, os, subprocess, numpy as np
B = os.path.dirname(os.path.abspath(__file__)); CUT = os.path.normpath(os.path.join(B, '..', '..', 'clips', 'cut'))
T = json.load(open(os.path.join(B, 'timeline.json')))
HF = dict(x=240, y=70, w=1440, h=810, r=18); PS = dict(x=439, y=84, w=442, h=912, r=52)
def mask(path, w, h, r):
    yy, xx = np.mgrid[0:h, 0:w]; cx = np.clip(xx, r, w - 1 - r); cy = np.clip(yy, r, h - 1 - r)
    d = np.hypot(xx - cx, yy - cy); a = np.clip(r + .5 - d, 0, 1) * 255
    with open(path, 'wb') as f: f.write(b'P5 %d %d 255\n' % (w, h)); f.write(a.astype(np.uint8).tobytes())
mask(os.path.join(B, 'mask_h.pgm'), HF['w'], HF['h'], HF['r']); mask(os.path.join(B, 'mask_v.pgm'), PS['w'], PS['h'], PS['r'])
args = ['ffmpeg', '-y', '-v', 'error', '-framerate', '30', '-i', os.path.join(B, 'render', 'frames', 'f_%04d.jpg')]
inputs = 1; fc = []; vlast = '[0:v]'; alabels = []
def add_input(a): global inputs; args.extend(a); inputs += 1; return inputs - 1
n = 0
for g in T['segs']:
    if g['kind'] == 'vo':
        i = add_input(['-i', os.path.join(B, 'vo', g['id'], 'data', 'narration.wav')]); ms = int(g['start'] * 1000)
        fc.append(f"[{i}:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,adelay={ms}|{ms}[a{n}]"); alabels.append(f'[a{n}]'); n += 1; continue
    R = HF if g['shape'] == 'h' else PS
    for p in g['parts']:
        d = round(p['out'] - p['in'], 3); i = add_input(['-ss', str(p['in']), '-t', str(d), '-i', os.path.join(CUT, p['file'])]); at = p['at']
        m = add_input(['-loop', '1', '-t', str(d), '-i', os.path.join(B, 'mask_h.pgm' if g['shape'] == 'h' else 'mask_v.pgm')])
        if g['shape'] == 'h': sc = f"scale={R['w']}:{R['h']}:force_original_aspect_ratio=increase,crop={R['w']}:{R['h']}"
        else: sc = f"scale=-2:{R['h']},crop={R['w']}:{R['h']}"
        fc.append(f"[{i}:v]fps=30,{sc},setsar=1,format=rgba[c{n}];[{m}:v]format=gray,trim=duration={d}[m{n}];[c{n}][m{n}]alphamerge,fade=t=in:st=0:d=0.2:alpha=1,fade=t=out:st={max(0, d - .2):.3f}:d=0.2:alpha=1,setpts=PTS-STARTPTS+{at}/TB[k{n}]")
        fc.append(f"{vlast}[k{n}]overlay={R['x']}:{R['y']}:eof_action=pass:enable='between(t,{at},{at + d})'[v{n}]"); vlast = f'[v{n}]'
        mute = ''.join(f",volume=0:enable='between(t,{a - p['in']:.3f},{b - p['in']:.3f})'" for a, b in g.get('mute', []) if p['in'] <= a <= p['out'])
        ms = int(at * 1000)
        fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS{mute},loudnorm=I=-17:TP=-1.5:LRA=11,afade=t=in:d=0.05,afade=t=out:st={max(0, d - .08):.3f}:d=0.08,adelay={ms}|{ms}[a{n}]")
        alabels.append(f'[a{n}]'); n += 1
fc.append(''.join(alabels) + f"amix=inputs={len(alabels)}:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:{T['duration']}[aout]")
fc.append(f"{vlast}format=yuv420p[vout]")
out = os.path.join(B, 'skims-02_step2-intro_v1.mp4')
args += ['-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', '[aout]', '-t', str(T['duration']), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]
open(os.path.join(B, 'compose_cmd.txt'), 'w').write(' '.join(args))
r = subprocess.run(args); print('exit', r.returncode, out)
