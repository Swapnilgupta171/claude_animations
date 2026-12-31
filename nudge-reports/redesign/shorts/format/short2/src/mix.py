"""python src/mix.py [--audio] -> assets/bed.wav, assets/gen.wav, assets/mix.wav, short2.mp4 (needs frames/ and assets/voice.wav).
Every sound is tied to a shot cue from assets/shots.json, so a retime moves the sounds with the words.
CUES: (shot, cue name / 'name+sec' / 'name-sec' / seconds into the shot, sound id, dB[, rate]); each kit sound lands by its own sync point (Wyzowl CC0 kit).
GEN: our own synthesized Foley (steam hiss, skate wheels, tyre skid, horn). The music bed is generated here too: no outside music."""
import json, subprocess, wave, sys, re
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent.parent; KIT = Path(r'D:\cluade-animations\studio\sfx\wyzowl'); SR = 48000
OUT = P/'short2.mp4'
TL = json.loads((P/'timeline.json').read_text()); DUR = TL['end']
SH = {s['id']: s for s in json.loads((P/'assets'/'shots.json').read_text(encoding='utf8'))['shots']}
S = {s['id']: s for s in json.loads((KIT/'sounds.json').read_text(encoding='utf8'))['sounds']}
TARGET, GAIN = -15, 6
CUES = [
 ('s01', .02, 'mechanical-ratchet-light', -15, .8), ('s01', 'broke', 'impact-medium-firm', -6), ('s01', 'broke', 'mechanical-latch-heavy', -9),
 ('s02', 'board', 'pop-large-in', -9), ('s02', 'board', 'foley-wood-touch', -7), ('s02', 'bottle', 'pop-medium-in', -9), ('s02', 'juice', 'foley-glass-touch', -7), ('s02', 'juice', 'shimmer-short-sparkle', -15),
 ('s03', 'year-.05', 'appear-flip-quick', -8), ('s03', 'year', 'impact-light-firm', -12), ('s03', 'nate-.3', 'whoosh-medium-medium', -10), ('s03', 'films', 'click-button-soft', -9),
 ('s04', .05, 'foley-glass-slide', -12), ('s04', 'drink+.45', 'props-drip', -14, .8), *[('s04', f'music{-.2 + i * .18:+.2f}', 'pop-small-bubble', -14 - i, 1 + .06 * i) for i in range(4)],
 ('s05', 'it', 'click-toggle-medium', -9), ('s05', 'it+.05', 'move-spin', -12), ('s05', 'whole-.05', 'pop-medium-in', -10),
 *[('s06', a, 'pop-small-in', -11 - (i % 3), .9 + .05 * i) for i, a in enumerate([0, .12, .2, .3, .36])], ('s06', 'every', 'whoosh-fast-hard', -8), ('s06', 'every', 'impact-light-hard', -9),
 *[('s06', f'every+{.12 * i + .02:.2f}', 'pop-small-in', -12 - (i % 3), 1.1 + .05 * i) for i in range(6)],
 *[('s07', f'week+{.05 + .22 * i:.2f}', 'click-tap-medium', -11, 1 + .04 * i) for i in range(7)], ('s07', 'old', 'appear-poof', -7), ('s07', 'old+.1', 'foley-fabric-slide', -13),
 ('s07', 'eight', 'data-countup-medium', -11), ('s07', 'streams+.2', 'data-number-land', -8),
 ('s08', 'brand', 'notification-failure-knock', -5), ('s08', 'brand+.22', 'notification-failure-knock', -5, 1.05), ('s08', 'dont-.1', 'foley-paper-slide', -7), ('s08', 'coupon+.1', 'notification-error-clear', -9), ('s08', 'coupon+.1', 'impact-light-hard', -9),
 ('s09', .0, 'whoosh-fast-hard', -8), ('s09', 'truck-.06', 'impact-heavy-firm', -6),
 ('s10', 'new-.05', 'pop-large-bubble', -9), ('s10', 'new', 'shimmer-short-bright', -14), *[('s10', f'back{-.15 + .12 * i:+.2f}', 'foley-glass-touch', -10 - (i % 3), .9 + .07 * i) for i in range(7)], ('s10', 'juice', 'shimmer-medium-sparkle', -13),
 ('s11', 'why-.05', 'pop-large-in', -8), ('s11', 'why', 'move-bounce', -12), ('s11', 'truck-.2', 'move-zoom-in', -15),
 ('s12', 'thanks-.05', 'pop-large-in', -9), ('s12', 'big', 'transform-grow', -9), ('s12', 'video-.1', 'move-zoom-out', -9), ('s12', 'video+.2', 'click-button-firm', -10),
 ('s13', 'first-.05', 'appear-flip-quick', -10), ('s13', 'his', 'impact-medium-hard', -7),
 ('s14', 'second-.05', 'appear-flip-quick', -10), ('s14', 'hero-.1', 'riser-1s-soft', -14), ('s14', 'hero2-.05', 'mechanical-switch-heavy', -7), ('s14', 'hero2', 'celebration-applause-small', -17), ('s14', 'juice-.05', 'sting-bold-short', -13),
 ('s15', 'ceo-.2', 'whoosh-slow-soft', -15), ('s15', 'joined', 'notification-failure-wobble', -11),
 ('s16', 'cant', 'props-tape', -7), ('s16', 'cant', 'foley-paper-slide', -9), ('s16', 'first', 'foley-paper-touch', -12),
 ('s17', .02, 'time-stopwatch', -13), ('s17', 'v1', 'click-latch-medium', -9), ('s17', 'v2', 'click-latch-firm', -8), ('s17', 'fast-.15', 'whoosh-fast-hard', -5), ('s17', 'second+.3', 'impact-light-firm', -9),
 ('s18', .05, 'shimmer-long-soft', -19),
 ('s19', 'me', 'pop-small-out', -12), ('s19', 'spray+.05', 'writing-chalk-tick', -7), ('s19', 'twice', 'pop-large-out', -6), ('s19', 'twice+.03', 'props-splash', -3), ('s19', 'twice+.03', 'swish-hard', -11),
 ('s19', 'twice+.85', 'props-drip', -11), ('s19', 'twice+1.47', 'impact-light-soft', -6), ('s19', 'twice+1.48', 'props-splash', -10, 1.35), ('s19', 'twice+1.62', 'notification-failure-wobble', -9),
]
GEN = [('hiss', 's01', 'broke+.05', 1.1, -14), ('roll', 's03', 'nate-.3', 2.9, -17), ('roll', 's15', 0, 2.0, -17), ('skid', 's09', .0, .5, -12), ('honk', 's09', 'truck+.2', .5, -15), ('skid', 's17', 'second-.05', .4, -14)]
def at(shot, c):
    s = SH[shot]
    if isinstance(c, (int, float)): return s['t0'] + c
    m = re.fullmatch(r'([a-z0-9]+)([+-][\d.]+)?', c); return s['t0'] + s['cues'][m.group(1)] + (float(m.group(2)) if m.group(2) else 0)
def pluck(f, d, a, k):
    t = np.arange(int(SR*d))/SR; return a*np.exp(-k*t)*np.minimum(1, t*400)*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))
def keys(f, d, a):                      # soft electric-piano-ish chord tone
    t = np.arange(int(SR*d))/SR; return a*np.exp(-3.2*t)*np.minimum(1, t*200)*(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2*f*t)*np.exp(-6*t)+.2*np.sin(2*np.pi*3*f*t)*np.exp(-9*t))
hz = lambda n: 440*2**((n-69)/12)
R_ = np.random.default_rng(7)
def noise(n): return R_.normal(size=n)
def bed():
    """our own laid-back skate groove (about 92 bpm): walking bass, soft keys, brushed hats and a snap on 2 and 4.
    Dead stop half a second before the turn ("So why a truck?"), lighter groove under the answer,
    only soft keys under the whisper, and silence for the gag."""
    b = np.zeros(int(SR*(DUR+2))); beat = 60/92
    def add(t, x): i = int(t*SR); b[i:i+len(x)] += x[:len(b)-i]
    def hat(a): n = int(SR*.05); t = np.arange(n)/SR; return a*np.diff(noise(n+1))*np.exp(-80*t)
    def snap(a): n = int(SR*.14); t = np.arange(n)/SR; return a*(np.diff(noise(n+1))*.6+noise(n)*.3)*np.exp(-28*t)
    def kick(a): t = np.arange(int(SR*.18))/SR; return a*np.sin(2*np.pi*(50*t+3*(1-np.exp(-30*t))))*np.exp(-14*t)
    prog = [(38, [62, 66, 69, 73]), (35, [59, 62, 66, 69]), (31, [62, 66, 67, 71]), (33, [61, 64, 67, 69])]     # Dmaj7 Bm7 Gmaj7 A
    walk = [0, 7, 12, 7]
    turn = SH['s11']['t0'] - .5; ans = SH['s12']['t0']; hush = SH['s18']['t0']; stop = at('s19', 'twice') - .55
    def groove(a, z, light):
        k = 0
        while a + k*beat/2 < z:
            t = a + k*beat/2; bar = int(k // 8); root, ch = prog[bar % 4]; q = k % 8
            if q % 2 == 0:
                add(t, pluck(hz(root + walk[(q//2) % 4] - (12 if root > 36 else 0) + 12), .4, .4 if not light else .3, 7))
                if q in (0, 4) and not light: add(t, kick(.45))
                if q in (2, 6): add(t, snap(.12 if not light else .07))
            add(t, hat(.045 if q % 2 else .03))
            if q in (0, 3) and not light: [add(t + .01*i, keys(hz(c), 1.2, .05)) for i, c in enumerate(ch)]
            if light and q == 0: [add(t + .015*i, keys(hz(c), 1.4, .04)) for i, c in enumerate(ch)]
            k += 1
    groove(0, turn, False)
    i = int(turn*SR); b[i-600:i] *= np.linspace(1, 0, 600); b[i:] = 0
    groove(ans, hush, True)
    k = 0
    while hush + k*beat*2 < stop:                     # whisper: only slow keys
        root, ch = prog[k % 4]; [add(hush + k*beat*2 + .02*i, keys(hz(c), 2.2, .045)) for i, c in enumerate(ch)]; k += 1
    i = int(stop*SR); b[i-1200:i] *= np.linspace(1, 0, 1200); b[i:] = 0
    return b[:int(SR*DUR)]/abs(b).max()*.6
def gen():
    g = np.zeros(int(SR*(DUR+2)))
    def put(t, x, db): i = int(t*SR); g[i:i+len(x)] += x[:len(g)-i] * 10**(db/20)
    def lp(x, k): y = np.convolve(x, np.ones(k)/k, 'same'); return y
    for kind, shot, cue, d, db in GEN:
        t0 = at(shot, cue); n = int(SR*d); t = np.arange(n)/SR; env = np.minimum(1, t*30)*np.minimum(1, (d-t)*8)
        if kind == 'hiss': x = (noise(n) - lp(noise(n), 6))*np.exp(-1.6*t)*np.minimum(1, t*60)*.5
        elif kind == 'roll': x = lp(noise(n), 40)*3*(1+.3*np.sin(2*np.pi*7*t)) + sum(np.exp(-60*((t - c) % .38))*np.sin(2*np.pi*90*t)*.15 for c in (0, .19))
        elif kind == 'skid': x = (noise(n) - lp(noise(n), 3))*.4*np.sin(2*np.pi*(1300 - 500*t/d)*t)*1.6
        else:
            sq = lambda f: np.sign(np.sin(2*np.pi*f*t)); x = (sq(370) + sq(466))*.12*((t < .16) | ((t > .22) & (t < .44)))
        put(t0, x*env, db)
    return np.clip(g[:int(SR*DUR)], -1, 1)
def wav(p, x):
    with wave.open(str(p), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes())
def main():
    A = P/'assets'; wav(A/'bed.wav', bed()); wav(A/'gen.wav', gen()); inp = ['-i', str(A/'bed.wav'), '-i', str(A/'voice.wav'), '-i', str(A/'gen.wav')]
    st = 'aformat=sample_rates=48000:channel_layouts=stereo'
    f = [f'[1:a]{st},asplit[v][key]', f'[0:a]volume=-10dB,{st}[b0]', '[b0][key]sidechaincompress=threshold=0.04:ratio=4:attack=10:release=220[b]', f'[2:a]volume={GAIN}dB,{st}[g]']; lab = ['[v]', '[b]', '[g]']
    for i, c in enumerate(CUES, 3):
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
