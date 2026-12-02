# Step 2 intro v2, base picture + dialogue stem.
# Animation frames + creator clips (graded, hard cuts, masked into the frame/phone) -> base_v3.mp4 (near-lossless, no audio)
# Narration + clip audio (J-cut lead, mutes kept) -> stems/dialogue.wav
# Music, SFX, loudness and the motion pass come after this (mix_v2.py, then editkit/motion.py).
import json, os, subprocess, sys, numpy as np
AO = '--audio-only' in sys.argv   # preview: dialogue stem only, no picture (seconds instead of minutes)
B = os.path.dirname(os.path.abspath(__file__)); CUT = os.path.normpath(os.path.join(B, '..', '..', 'clips', 'cut'))
VO = os.path.normpath(os.path.join(B, '..', 'intro', 'vo'))
T = json.load(open(os.path.join(B, 'timeline_v3.json')))
os.makedirs(os.path.join(B, 'stems'), exist_ok=True)
HF = dict(x=240, y=70, w=1440, h=810, r=18); FF = dict(x=120, y=40, w=1680, h=945, r=14); PS = dict(x=439, y=84, w=442, h=912, r=52)
LEAD = 0.10   # the next voice starts this long before the picture changes (J-cut)
def mask(path, w, h, r):
    yy, xx = np.mgrid[0:h, 0:w]; cx = np.clip(xx, r, w - 1 - r); cy = np.clip(yy, r, h - 1 - r)
    d = np.hypot(xx - cx, yy - cy); a = np.clip(r + .5 - d, 0, 1) * 255
    with open(path, 'wb') as f: f.write(b'P5 %d %d 255\n' % (w, h)); f.write(a.astype(np.uint8).tobytes())
mask(os.path.join(B, 'mask_h.pgm'), HF['w'], HF['h'], HF['r']); mask(os.path.join(B, 'mask_v.pgm'), PS['w'], PS['h'], PS['r']); mask(os.path.join(B, 'mask_f.pgm'), FF['w'], FF['h'], FF['r'])
# One shared grade for every clip (contrast, warmth, fine grain); the backlash clips go a little cooler and flatter.
GRADE = {
 'base': "eq=contrast=1.08:brightness=-0.01:saturation=1.0:gamma=0.98,colorbalance=rs=0.02:bs=-0.03:rm=0.035:bm=-0.035:rh=0.02:bh=-0.02",
 'cool': "eq=contrast=1.10:brightness=-0.015:saturation=0.80:gamma=0.97,colorbalance=rs=-0.01:bs=0.03:rm=-0.01:bm=0.035:rh=0.0:bh=0.01",
}
GRAIN = "noise=c0s=7:c0f=t+u:c1s=3:c1f=t+u:c2s=3:c2f=t+u"
args = ['ffmpeg', '-y', '-v', 'error'] + (['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'] if AO else ['-framerate', '30', '-i', os.path.join(B, 'render', 'frames', 'f_%04d.jpg')])
inputs = 1; fc = []; vlast = '[0:v]'; alabels = []
def add_input(a):
    global inputs; args.extend(a); inputs += 1; return inputs - 1
n = 0
for g in T['segs']:
    if g['kind'] == 'montage': continue   # drawn by the animation; its sound is all SFX + music
    if g['kind'] == 'vo':
        # a narration block may be shortened at its tail (cold open); its lines keep their own timing inside the block
        i = add_input(['-i', os.path.join(VO, g['id'], 'data', 'narration.wav')]); ms = int(round(g['start'] * 1000))
        fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-1.5:LRA=11,atrim=0:{g['dur'] + .05:.3f},afade=t=out:st={g['dur'] - .02:.3f}:d=0.07,adelay={ms}|{ms}[a{n}]")
        alabels.append(f'[a{n}]'); n += 1; continue
    R = {'h': HF, 'f': FF, 'v': PS}[g['shape']]; MK = {'h': 'mask_h.pgm', 'f': 'mask_f.pgm', 'v': 'mask_v.pgm'}[g['shape']]
    for p in g['parts']:
        d = round(p['out'] - p['in'], 3); at = p['at']
        if not AO: i = add_input(['-ss', str(p['in']), '-t', str(d), '-i', os.path.join(CUT, p['file'])])
        if not AO: m = add_input(['-loop', '1', '-t', str(d), '-i', os.path.join(B, MK)])
        if g['shape'] in ('h', 'f'): sc = f"scale={R['w']}:{R['h']}:force_original_aspect_ratio=increase,crop={R['w']}:{R['h']}"
        else: sc = f"scale=-2:{R['h']},crop={R['w']}:{R['h']}"
        gr = GRADE[g.get('grade', 'base')]
        if not AO: fc.append(f"[{i}:v]fps=30,{sc},setsar=1,{gr},{GRAIN},format=rgba[c{n}];[{m}:v]format=gray,trim=duration={d}[m{n}];[c{n}][m{n}]alphamerge,setpts=PTS-STARTPTS+{at}/TB[k{n}]")
        if not AO: fc.append(f"{vlast}[k{n}]overlay={R['x']}:{R['y']}:eof_action=pass:enable='between(t,{at},{at + d - 0.001:.3f})'[v{n}]"); vlast = f'[v{n}]'
        # audio: read LEAD earlier from the source and place it LEAD earlier, so the voice arrives just before the picture
        lead = min(LEAD, p['in'], at)
        ai = add_input(['-ss', str(round(p['in'] - lead, 3)), '-t', str(round(d + lead, 3)), '-i', os.path.join(CUT, p['file'])])
        mute = ''.join(f",volume=0:enable='between(t,{a - p['in'] + lead:.3f},{b - p['in'] + lead:.3f})'" for a, b in g.get('mute', []) if p['in'] <= a <= p['out'])
        ms = int(round((at - lead) * 1000))
        # v3 tails: the picture runs on to `out`; the audio fades from `fade` (source time) so the voice tails away instead of being cut
        fst, fd = (p['fade'] - p['in'] + lead, p['out'] - p['fade']) if p.get('fade') else (max(0, d + lead - .06), .06)
        fc.append(f"[{ai}:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS{mute},loudnorm=I=-17:TP=-1.5:LRA=11,afade=t=in:d=0.04,afade=t=out:st={fst:.3f}:d={fd:.3f},adelay={ms}|{ms}[a{n}]")
        alabels.append(f'[a{n}]'); n += 1
fc.append(''.join(alabels) + f"amix=inputs={len(alabels)}:normalize=0:duration=longest,atrim=0:{T['duration']},apad=whole_dur={T['duration']}[aout]")
if not AO: fc.append(f"{vlast}format=yuv420p[vout]")
out_v = os.path.join(B, 'base_v3.mp4'); out_a = os.path.join(B, 'stems', 'dialogue.wav')
args += ['-filter_complex', ';'.join(fc)] + ([] if AO else ['-map', '[vout]', '-t', str(T['duration']), '-c:v', 'libx264', '-preset', 'fast', '-crf', '12', out_v]) + [
         '-map', '[aout]', '-t', str(T['duration']), '-c:a', 'pcm_s24le', '-ar', '48000', out_a]
open(os.path.join(B, 'compose_v3_cmd.txt'), 'w').write(' '.join(args))
r = subprocess.run(args); print('exit', r.returncode, out_v, out_a)
