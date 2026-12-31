"""python src/mix.py -> assets/bed.wav, assets/mix.wav, sample.mp4 (needs frames/ and assets/voice.wav).
CUES: (time the sound must land, name, dB[, rate]) - placed by each sound's own sync point. BED: edit bed() per video."""
import json, subprocess, wave
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent.parent; KIT = Path(r'D:\cluade-animations\studio\sfx\wyzowl'); SR = 48000
DUR = json.loads((P/'timeline.json').read_text())['end']
S = {s['id']: s for s in json.loads((KIT/'sounds.json').read_text(encoding='utf8'))['sounds']}
CUT = lambda n: 6.95 + (-300 + (90000 + 580*(216+190*n))**.5)/290        # same formula as shots.js
TARGET = -15
GAIN = 7        # dB added to every cue
CUES = [
 (.08,'pop-medium-in',-10),(.52,'click-toggle-off-soft',-12),(.98,'swipe-fast-soft',-13),(1.44,'phone-vibrate-hand',-9),
 (1.92,'whoosh-fast-medium',-8),(2.14,'pop-large-in',-9),(2.22,'swipe-fast-firm',-10),(2.44,'pop-small-in',-12),(2.5,'swipe-fast-firm',-9),
 (2.71,'props-splash',-22),(2.71,'impact-medium-hard',-7),(2.72,'foley-glass-touch',-5),(2.74,'move-spring',-12),
 *[(3.42+.07*i,'pop-small-in',-10-i) for i in range(4)],(3.96,'foley-card-touch',-8),(4.09,'foley-card-touch',-9),(3.64,'move-bounce',-16),
 (4.89,'whoosh-fast-hard',-7),(5.14,'mechanical-switch-heavy',-4),(5.17,'digital-power-up',-17),(5.38,'tone-ding-high',-14),(5.7,'pop-medium-bubble',-12),
 *[(5.8+.17*i,'pop-small-bubble',-17) for i in range(5)],(6.92,'whoosh-medium-hard',-6),
 *[(CUT(n),'props-scissors',1,1+.03*n) for n in range(9)],*[(CUT(n)+.5,'foley-card-touch',-9) for n in range(7)],
 *[(8.92+.09*i,'foley-card-touch',-11) for i in range(9)],(8.96,'move-bounce',-5),
 (9.62,'foley-paper-slide',-4),(9.75,'props-scissors',6,.72),(9.76,'impact-heavy-hard',-8),(9.95,'whoosh-slow-hard',-9),
 (10.28,'mechanical-switch-heavy',-2),(10.6,'impact-light-firm',-6),(10.63,'move-spring',-14),
 (11.04,'swish-soft',-10),(11.34,'swish-soft',-10),(11.95,'zip-in-soft',-13),(12.02,'props-scissors',-1),(12.3,'whoosh-fast-soft',-17),
 (12.84,'whoosh-fast-soft',-9),(13.0,'props-scissors',6,.9),(13.03,'pop-large-out',-9),(13.36,'faller-1s-soft',-15),(13.66,'sting-playful-short',-12)]
def pluck(f, d, a, k):
    t = np.arange(int(SR*d))/SR; return a*np.exp(-k*t)*np.minimum(1, t*400)*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))
hz = lambda n: 440*2**((n-69)/12)
def bed():
    b = np.zeros(int(SR*(DUR+2))); R = np.random.default_rng(3); beat = 60/112
    def add(t, x): i = int(t*SR); b[i:i+len(x)] += x[:len(b)-i]
    def hat(a): t = np.arange(int(SR*.04))/SR; return a*np.diff(R.normal(size=len(t)+1))*np.exp(-90*t)
    def kick(a): t = np.arange(int(SR*.16))/SR; return a*np.sin(2*np.pi*(52*t+3.2*(1-np.exp(-30*t))))*np.exp(-16*t)
    prog = [(45,[57,60,64]),(41,[57,60,65]),(43,[55,59,62]),(40,[55,59,64])]; k = 0
    while k*beat/2 < 9.72:                                  # bouncy pizzicato, stops dead on the slice
        t = k*beat/2; root, ch = prog[(k//8) % 4]; busy = t > 2.7
        if k % 2 == 0: add(t, pluck(hz(root-12 if (k//2) % 2 == 0 else root-5), .35, .34, 9)); busy and add(t, kick(.4))
        else: [add(t, pluck(hz(c+12), .18, .07, 16)) for c in ch]; busy and add(t, hat(.05))
        if t > 7.0: add(t+beat/4, hat(.03))
        k += 1
    i = int(9.74*SR); b[i-480:i] *= np.linspace(1, 0, 480); b[i:] = 0
    k = 0
    while 10.62+k*beat/2 < DUR-.35:                         # sneaky low line under the question, breaks for the snip
        t = 10.62+k*beat/2
        if not 12.9 < t < 13.62: add(t, pluck(hz([33,40,36,40,33,41,39,40][k % 8]), .5, .36, 6)); k % 2 and add(t, hat(.035))
        k += 1
    b = b[:int(SR*DUR)]; b[-int(.25*SR):] *= np.linspace(1, 0, int(.25*SR)); return b/abs(b).max()*.6
def wav(p, x):
    with wave.open(str(p), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
def main():
    A = P/'assets'; wav(A/'bed.wav', bed()); inp = ['-i', str(A/'bed.wav'), '-i', str(A/'voice.wav')]
    st = 'aformat=sample_rates=48000:channel_layouts=stereo'
    f = [f'[1:a]{st},asplit[v][key]', f'[0:a]volume=-8dB,{st}[b0]', '[b0][key]sidechaincompress=threshold=0.04:ratio=4:attack=10:release=220[b]']; lab = ['[v]', '[b]']
    for i, c in enumerate(CUES, 2):
        t, n, db = c[:3]; rate = c[3] if len(c) > 3 else 1; s = S[n]; inp += ['-i', str(KIT/s['file'])]; d = max(0, round((t-s['sync']['at']/rate)*1000))
        f.append(f'[{i}:a]asetrate={round(48000*rate)},{st},adelay={d}|{d},volume={db+GAIN}dB[s{i}]'); lab.append(f'[s{i}]')
    f.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:duration=longest,apad,atrim=0:{DUR},volume={{G}}dB,alimiter=limit=0.8:level=0:attack=2:release=60[out]')
    ff = ['ffmpeg', '-loglevel', 'error', '-y']
    G = 0.0                                                 # two measured passes to land on TARGET LUFS
    for _ in range(3):
        subprocess.check_call([*ff, *inp, '-filter_complex', ';'.join(f).replace('{G}', f'{G:.2f}'), '-map', '[out]', '-ar', '48000', str(A/'mix.wav')])
        e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(A/'mix.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        I = float(e.split('I:')[-1].split('LUFS')[0]); print('gain', round(G, 2), '-> LUFS', I)
        if abs(I - TARGET) < .3: break
        G += TARGET - I
    subprocess.check_call([*ff, '-framerate', '30', '-i', str(P/'frames'/'%04d.jpg'), '-i', str(A/'mix.wav'), '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', str(DUR), '-movflags', '+faststart', str(P/'sample.mp4')])
if __name__ == '__main__': main()
