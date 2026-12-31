"""python src/mix.py [--audio] -> assets/bed.wav, assets/gen.wav, assets/mix.wav, short4.mp4 (needs frames/ and assets/voice.wav).
Every sound is tied to a shot cue from assets/shots.json, so a retime moves the sounds with the words.
CUES: (shot, cue name / 'name+sec' / 'name-sec' / seconds into the shot, sound id, dB[, rate]); each kit sound lands by its own sync point (Wyzowl CC0 kit).
GEN: our own synthesized Foley (blender whir). The music bed is generated here too: no outside music."""
import json, subprocess, wave, sys, re
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent.parent; KIT = Path(r'D:\cluade-animations\studio\sfx\wyzowl'); SR = 48000
OUT = P/'short4.mp4'
TL = json.loads((P/'timeline.json').read_text()); DUR = TL['end']
SH = {s['id']: s for s in json.loads((P/'assets'/'shots.json').read_text(encoding='utf8'))['shots']}
S = {s['id']: s for s in json.loads((KIT/'sounds.json').read_text(encoding='utf8'))['sounds']}
TARGET, GAIN = -15, 6
CUES = [
 ('s01', .0, 'whoosh-medium-soft', -13), *[('s01', f'nine+{.045 * k:.3f}', 'zip-in-soft', -13 - (k % 3), 1 + .05 * k) for k in range(0, 9, 2)], ('s01', 'nine+.1', 'data-tick', -14),
 ('s01', 'ten-.05', 'pop-medium-in', -10), ('s01', 'ten', 'notification-attention-clear', -14), ('s01', 'didnt-.02', 'impact-medium-hard', -8), ('s01', 'didnt+.02', 'pop-small-bubble', -12),
 ('s02', .0, 'whoosh-medium-soft', -12), ('s02', 'went', 'data-countup-long', -13), ('s02', 'went+.3', 'foley-paper-slide', -12), ('s02', 'half', 'foley-paper-slide', -13, 1.1),
 ('s02', 'vids-.03', 'data-number-land', -9), ('s02', 'vids', 'impact-light-firm', -10),
 ('s03', .05, 'swipe-medium-soft', -11), ('s03', 'one-.03', 'pop-small-in', -11), ('s03', 'aff-.05', 'move-zoom-in', -10), ('s03', 'aff', 'digital-scan-clear', -15),
 ('s03', 'links-.05', 'pop-large-in', -9), ('s03', 'links', 'shimmer-short-bright', -14),
 ('s04', 'click', 'click-mouse-firm', -5), ('s04', 'buy-.05', 'impact-light-firm', -9), ('s04', 'buy', 'money-register', -13), ('s04', 'creator-.1', 'pop-medium-in', -10),
 ('s04', 'cut-.12', 'swish-hard', -9), ('s04', 'cut', 'whoosh-fast-soft', -11), ('s04', 'cut+.4', 'pop-small-in', -11),
 ('s05', 'cut', 'pop-small-bubble', -13), ('s05', 'cut+.15', 'pop-small-bubble', -14, 1.15), ('s05', 'fine-.03', 'impact-medium-firm', -8), ('s05', 'just-.02', 'foley-card-slide', -9),
 ('s05', 'say', 'appear-flip-quick', -10), ('s05', 'say+.02', 'pop-small-in', -12),
 ('s06', .0, 'swipe-fast-soft', -12), ('s06', 'links-.05', 'pop-small-in', -11), ('s06', 'many-.3', 'swipe-slow-soft', -10), ('s06', 'many-.05', 'pop-medium-in', -11),
 ('s06', 'desc', 'writing-highlighter', -8), ('s06', 'desc-.05', 'move-zoom-in', -13),
 ('s07', .0, 'props-tape', -11), ('s07', 'one-.02', 'pop-large-in', -9), ('s07', 'one', 'notification-success-pluck', -14), ('s07', 'ten-.05', 'data-number-land', -11),
 ('s08', .0, 'click-tap-soft', -14), *[('s08', f'seven+{.05 * k:.2f}', 'appear-flip-quick', -13 - (k % 2), 1 + .06 * k) for k in range(0, 7, 2)], ('s08', 'pct-.05', 'impact-light-hard', -9), ('s08', 'pct', 'data-number-land', -11),
 ('s09', 'year-.1', 'foley-wood-slide', -8), ('s09', 'year+.05', 'impact-light-soft', -9), ('s09', 'year+.1', 'appear-poof', -11), ('s09', 'data-.05', 'pop-small-in', -11),
 ('s10', 'only', 'digital-scan-subtle', -11), ('s10', 'text-.05', 'impact-medium-firm', -9), ('s10', 'said', 'click-toggle-on-medium', -11), ('s10', 'loud-.05', 'pop-large-in', -9), ('s10', 'loud', 'notification-attention-soft', -15),
 ('s11', 'why-.05', 'pop-large-in', -8), ('s11', 'why', 'move-bounce', -13), ('s11', 'leave', 'pop-small-in', -12), ('s11', 'out', 'impact-light-hard', -10), ('s11', 'out+.02', 'move-spring', -12),
 ('s12', 'love-.08', 'pop-medium-bubble', -10), ('s12', 'love', 'shimmer-short-sparkle', -14), ('s12', 'rec-.05', 'impact-medium-firm', -9), ('s12', 'rec', 'notification-success-chime', -13),
 ('s13', 'paid-.05', 'swish-medium', -10), ('s13', 'paid+.1', 'money-card-tap', -11), ('s13', 'buy', 'money-coins-pour', -11), ('s13', 'sales-.03', 'whoosh-fast-medium', -10),
 ('s13', 'pitch', 'impact-heavy-firm', -7), ('s13', 'pitch', 'money-register', -11),
 ('s14', 'same', 'impact-medium-hard', -8), ('s14', 'same', 'cinematic-slam-big', -14),
 ('s15', 'trust', 'data-progress-short', -12), ('s15', 'fav-.05', 'pop-small-in', -11), ('s15', 'fav', 'notification-message-in-soft', -14),
 ('s16', 'scroll', 'swipe-medium-firm', -8), ('s16', 'read', 'writing-highlighter', -8), ('s16', 'desc-.05', 'move-zoom-in', -11), ('s16', 'desc', 'pop-small-in', -12),
 ('s17', 'yeah+.3', 'foley-plastic-slide', -12), ('s17', 'yeah+.3', 'pop-small-in', -14), ('s17', 'mine-.05', 'swish-medium', -9), ('s17', 'mine', 'impact-light-firm', -8),
 ('s17', 'too', 'pop-large-in', -9), ('s17', 'too+.05', 'sting-playful-short', -9), ('s17', 'too+.1', 'shimmer-medium-bright', -12),
]
GEN = [('whir', 's14', 'blender', .95, -17), ('whir', 's13', 'sales', 1.0, -19)]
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
    Thinner and darker under the caveat (2017 data, text only), a dead stop half a second before the turn ("But why would anyone leave it out?"),
    a light groove under the answer, the full groove back for the advice, a stop just before "Mine", then one warm chord."""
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
    cav = SH['s09']['t0']; turn = SH['s11']['t0'] - .5; ans = SH['s12']['t0']; adv = SH['s15']['t0']; stop = at('s17', 'mine') - .4
    groove(0, cav, 'full'); groove(cav, turn, 'dark')
    i = int(turn*SR); b[i-600:i] *= np.linspace(1, 0, 600); b[i:] = 0
    groove(ans, adv, 'light'); groove(adv, stop, 'full')
    i = int(stop*SR); b[i-1200:i] *= np.linspace(1, 0, 1200); b[i:] = 0
    t = at('s17', 'too') + .05; [add(t + .03*i, keys(hz(c), 3.0, .07)) for i, c in enumerate([60, 64, 67, 71, 74])]; add(t, pluck(hz(48), 1.5, .4, 2))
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
