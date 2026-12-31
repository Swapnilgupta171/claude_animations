"""python src/mix.py -> assets/bed.wav, assets/mix.wav, short1-preview.mp4 (needs frames/ and assets/voice.wav).
Every sound is tied to a shot cue from assets/shots.json, so a retime moves the sounds with the words.
CUES: (shot, cue name or seconds into the shot, sound id, dB[, rate]); each sound lands by its own sync point (Wyzowl kit)."""
import json, subprocess, wave, sys
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent.parent; KIT = Path(r'D:\cluade-animations\studio\sfx\wyzowl'); SR = 48000
OUT = P/'short1-preview.mp4'
TL = json.loads((P/'timeline.json').read_text()); DUR = TL['end']
SH = {s['id']: s for s in json.loads((P/'assets'/'shots.json').read_text(encoding='utf8'))['shots']}
S = {s['id']: s for s in json.loads((KIT/'sounds.json').read_text(encoding='utf8'))['sounds']}
TARGET, GAIN = -15, 6
def W(word, k=0, off=0.):                    # absolute time of a spoken word (k-th match)
    return [w['t0'] for w in TL['words'] if w['w'].lower().startswith(word.lower())][k] + off
CUES = [
 ('s01', 'type', 'keyboard-typing-quick-short', -14), ('s01', 'zero', 'impact-light-firm', -8), ('s01', 'zero', 'pop-medium-in', -12),
 ('s02', .06, 'pop-large-in', -9), ('s02', .1, 'whoosh-fast-soft', -12), ('s02', 'face', 'pop-medium-bubble', -10),
 ('s03', .05, 'whoosh-fast-medium', -12), ('s03', .4, 'time-clock-fast', -20), ('s03', 'five', 'pop-medium-in', -9),
 ('s04', .1, 'foley-fabric-touch', -12), ('s04', 'rip', 'props-tape', -6), ('s04', 'rip', 'foley-paper-slide', -10),
 ('s05', .02, 'impact-medium-hard', -8), ('s05', .4, 'props-scissors', -4), ('s05', .8, 'props-scissors', -5, 1.08),
 ('s06', -.3, 'swish-hard', -7), ('s06', -.02, 'props-scissors', -2, .9), ('s06', 'loud', 'pop-large-in', -9), ('s06', 'post', 'whoosh-fast-hard', -7),
 ('s07', 'one', 'pop-medium-in', -9), ('s07', 'one', 'move-zoom-out', -14), ('s07', 'two', 'pop-medium-in', -8, 1.12), ('s07', 'two', 'move-zoom-out', -13, 1.1),
 ('s08', .1, 'whoosh-medium-soft', -15), ('s08', 'card', 'foley-card-touch', -6), ('s08', 'card', 'impact-light-hard', -10),
 ('s09', .3, 'foley-paper-slide', -12), ('s09', 'one', 'money-coin-drop', -8), ('s09', 'five', 'money-coin-drop', -7, 1.1), ('s09', 'per', 'pop-small-in', -12),
 ('s10', .02, 'pop-large-in', -9), ('s10', .3, 'foley-paper-slide', -13), ('s10', 'crowd', 'move-zoom-out', -12),
 *[('s10', f'crowd+{.12 * i:.2f}', 'props-scissors', -12 - i, 1 + .04 * i) for i in range(6)],
 ('s11', .3, 'foley-paper-slide', -13), ('s11', 'still', 'props-scissors', -6), ('s11', 'box', 'impact-medium-firm', -7), ('s11', 'speed', 'pop-medium-in', -10),
 ('s12', 'lens', 'move-zoom-in', -10), ('s12', 'lens+.42', 'move-bounce', -9, .8),
 ('s13', 'duck', 'foley-fabric-slide', -8), ('s13', 'duck+.05', 'swish-soft', -14),
 *[('s14', f'p{i}', 'click-tap-medium', -9, 1 + .05 * i) for i in range(1, 6)], ('s14', 'lunch', 'tone-ding-low', -14),
 ('s15', .12, 'mechanical-latch-light', -9), ('s15', 'huh', 'move-spring', -9), *[('s15', .45 + .2 * i, 'writing-chalk-tick', -12) for i in range(4)], ('s15', 'all', 'writing-chalk-write', -10),
 ('s16', 'pop', 'move-spring', -6), ('s16', 'pop', 'pop-large-out', -10),
 ('s17', 'out', 'whoosh-medium-soft', -11), ('s17', 'label', 'props-doorbell', -6), ('s17', 'label+.55', 'sting-playful-short', -10),
]
def at(shot, c):
    s = SH[shot]
    if isinstance(c, (int, float)): return s['t0'] + c
    name, _, off = c.partition('+'); return s['t0'] + s['cues'][name] + (float(off) if off else 0)
def pluck(f, d, a, k):
    t = np.arange(int(SR*d))/SR; return a*np.exp(-k*t)*np.minimum(1, t*400)*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))
hz = lambda n: 440*2**((n-69)/12)
def bed():
    """bouncy pizzicato under the story, a dead stop half a second before the turn ("So why does it work?"),
    then a sneaky low line under the answer; it thins for the whisper and stops on the doorbell."""
    b = np.zeros(int(SR*(DUR+2))); R = np.random.default_rng(3); beat = 60/112
    def add(t, x): i = int(t*SR); b[i:i+len(x)] += x[:len(b)-i]
    def hat(a): t = np.arange(int(SR*.04))/SR; return a*np.diff(R.normal(size=len(t)+1))*np.exp(-90*t)
    def kick(a): t = np.arange(int(SR*.16))/SR; return a*np.sin(2*np.pi*(52*t+3.2*(1-np.exp(-30*t))))*np.exp(-16*t)
    turn = SH['s12']['t0'] - .5; ans = SH['s13']['t0']; hush = SH['s16']['t0']; stop = at('s17', 'label') - .05
    prog = [(45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62]), (40, [55, 59, 64])]; k = 0
    while k*beat/2 < turn:
        t = k*beat/2; root, ch = prog[(k//8) % 4]; busy = t > SH['s05']['t0']
        if k % 2 == 0: add(t, pluck(hz(root-12 if (k//2) % 2 == 0 else root-5), .35, .34, 9)); busy and add(t, kick(.4))
        else: [add(t, pluck(hz(c+12), .18, .07, 16)) for c in ch]; busy and add(t, hat(.05))
        k += 1
    i = int(turn*SR); b[i-480:i] *= np.linspace(1, 0, 480); b[i:] = 0
    k = 0
    while ans + k*beat/2 < stop:
        t = ans + k*beat/2; quiet = t > hush
        add(t, pluck(hz([33, 40, 36, 40, 33, 41, 39, 40][k % 8]), .5, .36*(.55 if quiet else 1), 6)); (k % 2 and not quiet) and add(t, hat(.035))
        k += 1
    i = int(stop*SR); b[i-960:i] *= np.linspace(1, 0, 960); b[i:] = 0
    return (b[:int(SR*DUR)])/abs(b).max()*.6
def wav(p, x):
    with wave.open(str(p), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes())
def main():
    A = P/'assets'; wav(A/'bed.wav', bed()); inp = ['-i', str(A/'bed.wav'), '-i', str(A/'voice.wav')]
    st = 'aformat=sample_rates=48000:channel_layouts=stereo'
    f = [f'[1:a]{st},asplit[v][key]', f'[0:a]volume=-9dB,{st}[b0]', '[b0][key]sidechaincompress=threshold=0.04:ratio=4:attack=10:release=220[b]']; lab = ['[v]', '[b]']
    for i, c in enumerate(CUES, 2):
        shot, cue, n, db = c[:4]; rate = c[4] if len(c) > 4 else 1; s = S[n]; t = at(shot, cue)
        inp += ['-i', str(KIT/s['file'])]; d = max(0, round((t - s['sync']['at']/rate)*1000))
        f.append(f'[{i}:a]asetrate={round(48000*rate)},{st},adelay={d}|{d},volume={db+GAIN}dB[s{i}]'); lab.append(f'[s{i}]')
    f.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:duration=longest,apad,atrim=0:{DUR},volume={{G}}dB,alimiter=limit=0.8:level=0:attack=2:release=60[out]')
    ff = ['ffmpeg', '-loglevel', 'error', '-y']; G = 0.0
    for _ in range(3):                                   # measured passes to land on TARGET LUFS
        subprocess.check_call([*ff, *inp, '-filter_complex', ';'.join(f).replace('{G}', f'{G:.2f}'), '-map', '[out]', '-ar', '48000', str(A/'mix.wav')])
        e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(A/'mix.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        I = float(e.split('I:')[-1].split('LUFS')[0]); print('gain', round(G, 2), '-> LUFS', I)
        if abs(I - TARGET) < .3: break
        G += TARGET - I
    if '--audio' in sys.argv: return
    subprocess.check_call([*ff, '-framerate', '30', '-i', str(P/'frames'/'%04d.jpg'), '-i', str(A/'mix.wav'), '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', str(DUR), '-movflags', '+faststart', str(OUT)])
    print('wrote', OUT)
if __name__ == '__main__': main()
