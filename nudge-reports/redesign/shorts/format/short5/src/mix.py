"""python src/mix.py [--audio] -> assets/bed.wav, assets/gen.wav, assets/mix.wav, short5.mp4 (needs frames/ and assets/voice.wav).
Every sound is tied to a shot cue from assets/shots.json, so a retime moves the sounds with the words.
CUES: (shot, cue name / 'name+sec' / 'name-sec' / seconds into the shot, sound id, dB[, rate]); each kit sound lands by its own sync point (Wyzowl CC0 kit).
GEN: unused in Short 5 (the hook for our own synthesized Foley). The music bed is generated here too: no outside music."""
import json, subprocess, wave, sys, re
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent.parent; KIT = Path(r'D:\cluade-animations\studio\sfx\wyzowl'); SR = 48000
OUT = P/'short5.mp4'
TL = json.loads((P/'timeline.json').read_text()); DUR = TL['end']
SH = {s['id']: s for s in json.loads((P/'assets'/'shots.json').read_text(encoding='utf8'))['shots']}
S = {s['id']: s for s in json.loads((KIT/'sounds.json').read_text(encoding='utf8'))['sounds']}
TARGET, GAIN = -15, 6
CUES = [
 ('s01', .0, 'impact-medium-firm', -10), ('s01', 'ad-.1', 'pop-large-in', -10), ('s01', 'ad', 'boom-hit-soft', -14),
 ('s01', 'doesnt-.05', 'whoosh-fast-soft', -11), ('s01', 'doesnt+.25', 'impact-light-firm', -9), ('s01', 'doesnt+.3', 'appear-poof', -12), ('s01', 'look-.1', 'pop-small-bubble', -11), ('s01', 'ad2', 'pop-small-in', -11),
 ('s02', .0, 'whoosh-medium-soft', -12), ('s02', .15, 'props-book-close', -6), ('s02', .2, 'impact-light-soft', -10), ('s02', 'inst+.2', 'pop-small-in', -12),
 ('s03', .0, 'swipe-fast-soft', -12), ('s03', 'law-.05', 'click-clip-firm', -7), ('s03', 'law', 'impact-medium-hard', -9),
 ('s04', .0, 'props-page-turn', -10), ('s04', .12, 'props-page-turn', -11, 1.1), ('s04', .24, 'props-page-turn', -12, 1.2), ('s04', 'yr', 'writing-marker-draw', -8),
 ('s05', .0, 'whoosh-medium-soft', -12), ('s05', 'sues-.05', 'swish-hard', -9), ('s05', 'sues', 'pop-large-in', -11), ('s05', 'bet', 'swipe-medium-firm', -10),
 ('s05', 'poly-.1', 'foley-paper-slide', -9), ('s05', 'poly-.02', 'impact-medium-firm', -8),
 ('s06', 'claims', 'props-tape', -8), ('s06', 'paid-.05', 'money-coin-drop', -9), ('s06', 'thou-.05', 'data-countup-short', -11), ('s06', 'views', 'data-number-land', -11),
 ('s06', 'post', 'pop-small-in', -12), ('s06', 'post+.12', 'pop-small-in', -13, 1.1), ('s06', 'post+.24', 'pop-small-in', -14, 1.2), ('s06', .2, 'writing-pencil-draw', -16),
 ('s07', .1, 'foley-fabric-slide', -10), ('s07', 'guide', 'props-page-turn', -8), ('s07', 'guide+.1', 'shimmer-short-soft', -15),
 ('s08', .0, 'foley-paper-touch', -7), ('s08', .02, 'impact-light-hard', -9), ('s08', .14, 'writing-pencil-write', -10),
 ('s09', 'profile', 'writing-pencil-draw', -10), ('s09', 'feels', 'pop-small-bubble', -12), ('s09', 'quote-.05', 'foley-paper-slide', -9), ('s09', 'auth', 'tone-step-1', -15), ('s09', 'trust', 'tone-step-3', -15),
 ('s10', .0, 'foley-paper-touch', -7), ('s10', .02, 'impact-light-hard', -9), ('s10', .14, 'writing-pencil-write', -10, 1.1),
 ('s11', 'warm', 'transform-fill', -11), ('s11', 'days', 'writing-pencil-tick', -9), ('s11', 'days+.25', 'writing-pencil-tick', -10, 1.06), ('s11', 'days+.5', 'writing-pencil-tick', -11, 1.12),
 ('s11', 'looks-.05', 'move-zoom-in', -10), ('s11', 'normal', 'pop-small-in', -12),
 ('s12', .0, 'foley-paper-touch', -7), ('s12', .02, 'impact-light-hard', -9), ('s12', .14, 'writing-pencil-write', -10, 1.2),
 ('s13', 'quote', 'props-page-turn', -9), ('s13', 'quote+.05', 'pop-medium-in', -12), ('s13', 'do-.04', 'foley-paper-slide', -10), ('s13', 'no-.04', 'impact-medium-firm', -9),
 ('s13', 'ads', 'writing-marker-draw', -9), ('s13', 'promo', 'pop-small-in', -12),
 ('s14', .0, 'swipe-medium-soft', -12), ('s14', 'alleg-.35', 'props-tape', -5), ('s14', 'alleg+.1', 'impact-light-firm', -11),
 ('s15', .0, 'mechanical-ratchet-light', -12), ('s15', 'proven-.05', 'impact-heavy-firm', -7), ('s15', 'proven', 'cinematic-slam-big', -15),
 ('s16', .0, 'whoosh-medium-soft', -12), ('s16', 'says', 'pop-medium-bubble', -11), ('s16', 'audit-.1', 'move-zoom-in', -10), ('s16', 'audit', 'digital-scan-clear', -13), ('s16', 'content', 'pop-small-in', -12),
 ('s17', 'why-.05', 'pop-large-in', -8), ('s17', 'why', 'move-bounce', -13), ('s17', 'bother', 'whoosh-slow-soft', -12), ('s17', 'that', 'impact-light-hard', -10), ('s17', 'that+.02', 'move-spring', -12),
 ('s18', .1, 'foley-fabric-slide', -13), ('s18', 'guard-.05', 'mechanical-latch-heavy', -7), ('s18', 'guard', 'pop-medium-in', -12), ('s18', 'up', 'impact-heavy-hard', -7), ('s18', 'up+.05', 'notification-failure-wobble', -10),
 ('s19', .0, 'swish-soft', -12), ('s19', 'random-.05', 'swipe-medium-firm', -10), ('s19', 'guy', 'pop-small-bubble', -11), ('s19', 'feed-.05', 'swipe-slow-soft', -11), ('s19', 'feed+.1', 'click-tap-firm', -9), ('s19', 'feed+.15', 'notification-success-bubble', -13),
 ('s20', 'skip-.02', 'click-button-firm', -6), ('s20', 'skip+.05', 'whoosh-fast-hard', -9), ('s20', 'skip+.3', 'move-spin', -11), ('s20', 'ads', 'pop-medium-in', -12),
 ('s21', .0, 'whoosh-medium-soft', -13), ('s21', 'normal-.4', 'foley-fabric-slide', -12), ('s21', 'person-.05', 'swish-medium', -10), ('s21', 'person', 'impact-light-firm', -8),
 ('s21', 'person+.05', 'sting-playful-short', -9), ('s21', 'person+.25', 'pop-small-bubble', -12), ('s21', 'person+.1', 'shimmer-medium-bright', -13),
]
GEN = []
def at(shot, c):
    s = SH[shot]
    if isinstance(c, (int, float)): return s['t0'] + c
    if c.endswith('*'): return s['t0'] + float(c[:-1]) * (s['cues']['april'] + .25) - .02     # s03 page tears (same timing as shots.js)
    m = re.fullmatch(r'([a-z0-9]+)([+-][\d.]+)?', c); return s['t0'] + s['cues'][m.group(1)] + (float(m.group(2)) if m.group(2) else 0)
def pluck(f, d, a, k):
    t = np.arange(int(SR*d))/SR; return a*np.exp(-k*t)*np.minimum(1, t*400)*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))
def keys(f, d, a):                      # soft electric-piano-ish chord tone
    t = np.arange(int(SR*d))/SR; return a*np.exp(-3.2*t)*np.minimum(1, t*200)*(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2*f*t)*np.exp(-6*t)+.2*np.sin(2*np.pi*3*f*t)*np.exp(-9*t))
hz = lambda n: 440*2**((n-69)/12)
R_ = np.random.default_rng(7)
def noise(n): return R_.normal(size=n)
def bed():
    """our own light lounge-pop groove (about 104 bpm): electric-piano chords, round bass, hats and a finger snap.
    Thinner and darker (sneaky) under the lawsuit claims, a dead stop half a second before the turn ("But why would anyone bother"),
    a light groove under the answer, the full groove back on "You skip ads", a stop just before "normal", then one warm chord on "person"."""
    b = np.zeros(int(SR*(DUR+3))); beat = 60/104
    def add(t, x): i = int(t*SR); b[i:i+len(x)] += x[:len(b)-i]
    def hat(a): n = int(SR*.05); t = np.arange(n)/SR; return a*np.diff(noise(n+1))*np.exp(-80*t)
    def snap(a): n = int(SR*.07); t = np.arange(n)/SR; return a*(np.diff(noise(n+1))*.7 + np.sin(2*np.pi*2200*t)*.3)*np.exp(-55*t)*np.minimum(1, t*2000)
    def kick(a): t = np.arange(int(SR*.2))/SR; return a*np.sin(2*np.pi*(48*t+3.4*(1-np.exp(-28*t))))*np.exp(-13*t)
    prog = [(38, [62, 65, 69, 72]), (43, [62, 65, 67, 71]), (36, [60, 64, 67, 71]), (33, [61, 64, 67, 69])]      # Dm9-ish, G7, Cmaj7, A7
    dark = [(38, [62, 65, 69]), (34, [62, 65, 70]), (36, [60, 63, 67]), (31, [59, 62, 67])]
    def groove(a, z, mode):
        k = 0
        while a + k*beat/2 < z:
            t = a + k*beat/2; bar = int(k // 8); q = k % 8; root, ch = (dark if mode == 'dark' else prog)[bar % 4]
            add(t, hat(.045 if q % 2 else .028))
            if mode == 'full' and q in (0, 3, 5): add(t, kick(.42))
            if mode != 'dark' and q in (2, 6): add(t, snap(.16 if mode == 'full' else .1))
            if q in (0, 3, 4, 6) and mode != 'dark': add(t, pluck(hz(root + 12 + (7 if q == 6 else 0)), .4, .34 if mode == 'full' else .24, 7))
            if mode == 'dark' and q == 0: add(t, pluck(hz(root + 12), .9, .3, 3))
            if q in (1, 5) and mode != 'dark': [add(t + .012*i, keys(hz(c), .5, .05 if mode == 'full' else .035)) for i, c in enumerate(ch)]
            if mode == 'dark' and q == 0: [add(t + .03*i, keys(hz(c), 2.0, .045)) for i, c in enumerate(ch)]
            k += 1
    cav = SH['s06']['t0']; turn = SH['s17']['t0'] - .5; ans = SH['s18']['t0']; stop = at('s21', 'normal') - .35
    groove(0, cav, 'full'); groove(cav, turn, 'dark')
    i = int(turn*SR); b[i-600:i] *= np.linspace(1, 0, 600); b[i:] = 0
    groove(ans, SH['s20']['t0'], 'light'); groove(SH['s20']['t0'], stop, 'full')
    i = int(stop*SR); b[i-1200:i] *= np.linspace(1, 0, 1200); b[i:] = 0
    t = at('s21', 'person') + .05; [add(t + .03*i, keys(hz(c), 3.0, .07)) for i, c in enumerate([60, 64, 67, 71, 74])]; add(t, pluck(hz(48), 1.5, .4, 2))
    return b[:int(SR*DUR)]/abs(b).max()*.6
def gen():
    g = np.zeros(int(SR*(DUR+2)))
    def put(t, x, db): i = int(t*SR); g[i:i+len(x)] += x[:len(g)-i] * 10**(db/20)
    def lp(x, k): y = np.convolve(x, np.ones(k)/k, 'same'); return y
    for kind, shot, cue, d, db in GEN:
        t0 = at(shot, cue); n = int(SR*d); t = np.arange(n)/SR; env = np.minimum(1, t*30)*np.minimum(1, (d-t)*8)
        if kind == 'hiss': x = (noise(n) - lp(noise(n), 6))*np.exp(-1.6*t)*np.minimum(1, t*60)*.5
        elif kind == 'roll': x = lp(noise(n), 40)*3*(1+.3*np.sin(2*np.pi*7*t)) + sum(np.exp(-60*((t - c) % .38))*np.sin(2*np.pi*90*t)*.15 for c in (0, .19))
        elif kind == 'shred': x = (noise(n) - lp(noise(n), 4))*.5*(1 + .8*np.sign(np.sin(2*np.pi*31*t))) + np.sign(np.sin(2*np.pi*62*t))*.08
        elif kind == 'surf': x = lp(noise(n), 30)*4*(.55 + .45*np.sin(2*np.pi*t/2.6 - 1.2)**2)
        else: f = 95 + 60*np.minimum(1, t*4); ph = 2*np.pi*np.cumsum(f)/SR; x = (((ph/(2*np.pi)) % 1)*2 - 1)*.35 + lp(noise(n), 3)*.25*(1 + .5*np.sin(ph*.5))   # whir: blender motor spinning up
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
