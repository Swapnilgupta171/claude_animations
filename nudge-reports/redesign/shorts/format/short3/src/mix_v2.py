"""python src/mix.py [--audio] -> assets/bed.wav, assets/gen.wav, assets/mix.wav, short3.mp4 (needs frames/ and assets/voice.wav).
Every sound is tied to a shot cue from assets/shots.json, so a retime moves the sounds with the words.
CUES: (shot, cue name / 'name+sec' / 'name-sec' / seconds into the shot, sound id, dB[, rate]); each kit sound lands by its own sync point (Wyzowl CC0 kit).
GEN: our own synthesized Foley (shredder grind, surf, mine-cart rumble, pan swirl). The music bed is generated here too: no outside music."""
import json, subprocess, wave, sys, re
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent.parent; KIT = Path(r'D:\cluade-animations\studio\sfx\wyzowl'); SR = 48000
OUT = P/'short3.mp4'
TL = json.loads((P/'timeline.json').read_text()); DUR = TL['end']
SH = {s['id']: s for s in json.loads((P/'assets'/'shots.json').read_text(encoding='utf8'))['shots']}
S = {s['id']: s for s in json.loads((KIT/'sounds.json').read_text(encoding='utf8'))['sounds']}
TARGET, GAIN = -15, 6
CUES = [
 ('s01', .0, 'whoosh-medium-soft', -12), ('s01', .25, 'pop-large-in', -11), ('s01', 'spons-.03', 'impact-light-firm', -8), ('s01', 'spons', 'foley-paper-slide', -10),
 ('s01', 'twelve-.05', 'pop-large-in', -10), ('s01', 'twelve', 'data-countup-medium', -12), ('s01', 'live+.45', 'tone-ding-high', -13),
 ('s02', 'gave-.2', 'whoosh-fast-medium', -10), ('s02', 'gave+.12', 'impact-medium-firm', -8), ('s02', 'no', 'mechanical-ratchet-heavy', -8), ('s02', 'no', 'mechanical-switch-heavy', -10), ('s02', 'script-.03', 'pop-large-in', -9),
 *[('s03', f'{(i + 1) / 4:.2f}*', 'foley-paper-slide', -9, 1 + .08 * i) for i in range(3)], ('s03', 'year-.05', 'impact-light-firm', -8), ('s03', 'year-.05', 'pop-medium-in', -11),
 ('s04', 'speed-.1', 'swish-medium', -9), ('s04', 'speed+.25', 'foley-card-touch', -8), ('s04', 'official-.02', 'impact-medium-hard', -7), ('s04', 'official', 'mechanical-latch-heavy', -11),
 ('s04', 'travel-.05', 'pop-small-in', -11), ('s04', 'partner-.05', 'pop-small-in', -10, 1.1),
 ('s05', 'send-.1', 'whoosh-fast-soft', -15), *[('s05', f'island+{.36 * k + .18:.2f}', 'foley-card-touch', -16) for k in range(3)],
 ('s05', 'carib-.05', 'appear-flip-quick', -9), ('s05', 'carib', 'shimmer-short-bright', -14),
 ('s06', 'script', 'writing-marker-draw', -7), ('s06', 'req-.02', 'impact-medium-hard', -8), ('s06', 'place-.2', 'writing-marker-draw', -8, 1.1), ('s06', 'place-.02', 'writing-marker-draw', -8, .95),
 ('s07', 'frm', 'mechanical-shutter-light', -9), ('s07', 'frm+.35', 'mechanical-shutter-light', -11, 1.1), ('s07', 'comms', 'mechanical-shutter-heavy', -10), ('s07', 'comms-.05', 'pop-small-in', -11), ('s07', 'boss-.05', 'pop-medium-in', -9), ('s07', 'boss+.1', 'mechanical-shutter-light', -10, .9),
 ('s08', 'insane-.02', 'move-spring', -8), ('s08', 'insane+.1', 'notification-alert-clear', -14), ('s08', 'insane+.2', 'impact-light-hard', -9), ('s08', 'right-.05', 'pop-small-in', -10),
 ('s09', 'hire-.2', 'whoosh-medium-medium', -10), ('s09', 'hire+.15', 'impact-medium-hard', -8), ('s09', 'famous', 'shimmer-short-sparkle', -14), ('s09', 'chaos', 'impact-heavy-hard', -5), ('s09', 'chaos', 'cinematic-slam-big', -12), ('s09', 'chaos+.05', 'whoosh-fast-hard', -9), ('s09', 'chaos+.1', 'digital-glitch-clear', -14),
 ('s10', 'just-.1', 'pop-small-in', -12), ('s10', 'let', 'mechanical-latch-heavy', -6), ('s10', 'let+.05', 'click-latch-firm', -9), ('s10', 'go-.12', 'whoosh-fast-hard', -6), ('s10', 'go-.05', 'pop-medium-in', -11),
 ('s11', .02, 'digital-power-down', -16), ('s11', 'well', 'pop-small-in', -14), ('s11', 'war-.06', 'digital-power-up', -11), ('s11', 'war-.02', 'mechanical-switch-heavy', -8), ('s11', 'their-.05', 'foley-paper-touch', -9), ('s11', 'their', 'pop-small-in', -12),
 ('s12', 'pick', 'mechanical-slider-light', -11), ('s12', 'safe-.12', 'mechanical-latch-light', -9), ('s12', 'safe', 'notification-success-pluck', -11), ('s12', 'post', 'whoosh-fast-soft', -10), ('s12', 'post+.42', 'foley-card-touch', -10), ('s12', 'social-.05', 'notification-message-out-clear', -10),
 ('s13', 'why-.05', 'pop-large-in', -8), ('s13', 'why', 'move-bounce', -13), ('s13', 'run', 'click-tap-firm', -14), ('s13', 'wild', 'impact-light-hard', -10), ('s13', 'wild+.02', 'move-spring', -12),
 ('s14', 'stream-.05', 'pop-small-in', -11), ('s14', 'isnt-.05', 'move-spin', -9), ('s14', 'isnt', 'swish-medium', -10), ('s14', 'ad-.05', 'notification-failure-wobble', -10),
 ('s15', 'mine-.3', 'mechanical-ratchet-light', -14, .7), ('s15', 'mine-.05', 'impact-medium-firm', -8), ('s15', 'mine', 'pop-medium-in', -12),
 *[('s16', f'clips+{.1 + .12 * i:.2f}', 'pop-small-bubble', -12, 1 + .1 * i) for i in range(3)], ('s16', 'gold-.05', 'shimmer-medium-bright', -9), ('s16', 'gold', 'money-coin-drop', -10), ('s16', 'gold', 'notification-success-sparkle', -13),
 ('s17', .02, 'time-clock-fast', -13), *[('s17', f'chaos{-.05 + .04 * i:+.2f}', 'pop-small-in', -13 - (i % 3), .9 + .06 * i) for i in range(8)], ('s17', 'twelve-.05', 'impact-light-firm', -9), ('s17', 'twelve', 'tone-ding-mid', -14),
 ('s18', 'only-.1', 'props-scissors', -7), ('s18', 'good-.1', 'props-scissors', -9, 1.1), *[('s18', f'good{-.05 + .08 * i:+.2f}', 'pop-small-out', -10, 1 + .12 * i) for i in range(3)], ('s18', 'good+.2', 'shimmer-short-sparkle', -14),
 ('s19', 'old-.1', 'digital-power-up', -10), ('s19', 'old-.05', 'appear-flip-quick', -11), ('s19', 'book-.06', 'impact-medium-hard', -8), ('s19', 'book', 'sting-bright-short', -12), ('s19', 'now', 'notification-success-ding-ding', -11),
 ('s20', 'new-.1', 'swish-soft', -12), ('s20', 'looks', 'foley-card-touch', -14), ('s20', 'vac-.3', 'faller-1s-soft', -12), ('s20', 'vac+.05', 'click-snap-firm', -6), ('s20', 'vac+.05', 'impact-light-firm', -9),
 ('s20', 'vac+.1', 'shimmer-medium-bright', -10), ('s20', 'vac+.1', 'sting-warm-short', -10),
]
GEN = [('shred', 's02', 'no', 1.0, -15), ('wave', 's01', 0, 3.6, -20), ('wave', 's05', 0, 2.7, -21), ('wave', 's20', 0, 4.7, -20), ('roll', 's15', 'mine-.35', 1.2, -15), ('swirl', 's16', 0, 1.0, -20)]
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
    """our own light island groove (about 100 bpm): plucked marimba chords, round bass, shaker and a rim click.
    Darker and thinner under the war room, a dead stop half a second before the turn ("So why let him run wild?"),
    a lighter groove under the answer, the full groove back for the outro, a stop just before "vacation", then one warm chord."""
    b = np.zeros(int(SR*(DUR+3))); beat = 60/100
    def add(t, x): i = int(t*SR); b[i:i+len(x)] += x[:len(b)-i]
    def shk(a): n = int(SR*.06); t = np.arange(n)/SR; return a*np.diff(noise(n+1))*np.exp(-60*t)*np.minimum(1, t*900)
    def rim(a): n = int(SR*.05); t = np.arange(n)/SR; return a*(np.sin(2*np.pi*1700*t)*.6 + np.diff(noise(n+1))*.4)*np.exp(-90*t)
    def kick(a): t = np.arange(int(SR*.18))/SR; return a*np.sin(2*np.pi*(50*t+3*(1-np.exp(-30*t))))*np.exp(-14*t)
    def marimba(f, a): t = np.arange(int(SR*.5))/SR; return a*np.exp(-9*t)*np.minimum(1, t*600)*(np.sin(2*np.pi*f*t) + .25*np.sin(2*np.pi*4*f*t)*np.exp(-30*t))
    prog = [(36, [60, 64, 67, 71]), (33, [57, 60, 64, 67]), (29, [57, 60, 64, 65]), (31, [55, 59, 62, 67])]      # Cmaj7 Am7 Fmaj7 G
    dark = [(33, [57, 60, 64]), (29, [57, 60, 65]), (31, [55, 59, 62]), (28, [55, 59, 64])]
    def groove(a, z, mode):
        k = 0
        while a + k*beat/2 < z:
            t = a + k*beat/2; bar = int(k // 8); q = k % 8; root, ch = (dark if mode == 'dark' else prog)[bar % 4]
            add(t, shk(.05 if q % 2 else .035))
            if mode != 'dark' and q in (0, 3, 6): add(t, pluck(hz(root + 12), .38, .36 if mode == 'full' else .26, 8))
            if mode == 'dark' and q in (0, 4): add(t, pluck(hz(root + 12), .6, .3, 4))
            if mode == 'full' and q in (0, 4): add(t, kick(.4))
            if q in (2, 6) and mode != 'dark': add(t, rim(.12 if mode == 'full' else .07))
            if mode != 'dark' and q in (1, 3, 4, 6, 7): c = ch[(q*3 + bar) % len(ch)] + 12; add(t, marimba(hz(c), .09 if mode == 'full' else .06))
            if mode == 'dark' and q == 0: [add(t + .02*i, keys(hz(c), 1.6, .04)) for i, c in enumerate(ch)]
            k += 1
    war = SH['s11']['t0']; turn = SH['s13']['t0'] - .5; ans = SH['s14']['t0']; out = SH['s19']['t0']; stop = at('s20', 'vac') - .45
    groove(0, war, 'full'); groove(war, turn, 'dark')
    i = int(turn*SR); b[i-600:i] *= np.linspace(1, 0, 600); b[i:] = 0
    groove(ans, out, 'light'); groove(out, stop, 'full')
    i = int(stop*SR); b[i-1200:i] *= np.linspace(1, 0, 1200); b[i:] = 0
    t = at('s20', 'vac') + .05; [add(t + .03*i, keys(hz(c), 3.0, .07)) for i, c in enumerate([60, 64, 67, 71, 74])]; add(t, pluck(hz(48), 1.5, .4, 2))
    return b[:int(SR*DUR)]/abs(b).max()*.6
def band(n, lo, hi, tilt):              # noise shaped in the frequency domain: soft edges, 1/f**tilt colour
    X = np.fft.rfft(noise(n)); f = np.fft.rfftfreq(n, 1/SR) + 1
    X *= (1/(1 + (lo/f)**4)) * (1/(1 + (f/hi)**4)) / f**tilt
    y = np.fft.irfft(X, n); return y/(y.std() + 1e-9)*.2
def wave_(n, t):                        # one wave after another: swell, break, then foam running back up the sand
    x = band(n, 60, 500, .5)*.35                                            # far-off sea under everything
    for k in range(int(t[-1]/2.9) + 1):
        c = .75 + 2.9*k; u = t - c                                          # c = the moment this wave breaks
        swell = np.where(u < 0, np.exp(-(u/.45)**2), np.exp(-u/.55))
        crash = np.where(u < 0, np.exp(-(u/.14)**2), np.exp(-u/.7))
        foam = np.where(u < .12, np.exp(-((u - .12)/.16)**2), np.exp(-(u - .12)/1.1))
        grain = np.interp(t, t[::480], R_.uniform(.45, 1.0, len(t[::480])))   # bubbles popping, so the foam is not a flat hiss
        x = x + band(n, 90, 900, .5)*swell*.9 + band(n, 250, 3200, .35)*crash*1.0 + band(n, 1800, 7000, .2)*foam*grain*.55
    return x
def gen():
    g = np.zeros(int(SR*(DUR+2)))
    def put(t, x, db): i = int(t*SR); g[i:i+len(x)] += x[:len(g)-i] * 10**(db/20)
    def lp(x, k): y = np.convolve(x, np.ones(k)/k, 'same'); return y
    for kind, shot, cue, d, db in GEN:
        t0 = at(shot, cue); n = int(SR*d); t = np.arange(n)/SR; env = np.minimum(1, t*30)*np.minimum(1, (d-t)*8)
        if kind == 'hiss': x = (noise(n) - lp(noise(n), 6))*np.exp(-1.6*t)*np.minimum(1, t*60)*.5
        elif kind == 'roll': x = lp(noise(n), 40)*3*(1+.3*np.sin(2*np.pi*7*t)) + sum(np.exp(-60*((t - c) % .38))*np.sin(2*np.pi*90*t)*.15 for c in (0, .19))
        elif kind == 'shred': x = (noise(n) - lp(noise(n), 4))*.5*(1 + .8*np.sign(np.sin(2*np.pi*31*t))) + np.sign(np.sin(2*np.pi*62*t))*.08
        elif kind == 'wave': x = wave_(n, t)
        else: x = lp(noise(n), 12)*2*(1 + .6*np.sin(2*np.pi*3.5*t))      # swirl: water in the pan
        put(t0, x*env, db)
    return np.clip(g[:int(SR*DUR)], -1, 1)
def wav(p, x):
    with wave.open(str(p), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes())
def main():
    A = P/'assets'; V = P/'v2'; V.mkdir(exist_ok=True); wav(V/'bed.wav', bed()); wav(V/'gen.wav', gen()); inp = ['-i', str(V/'bed.wav'), '-i', str(A/'voice.wav'), '-i', str(V/'gen.wav')]
    st = 'aformat=sample_rates=48000:channel_layouts=stereo'
    f = [f'[1:a]{st},asplit[v][key]', f'[0:a]volume=-10dB,{st}[b0]', '[b0][key]sidechaincompress=threshold=0.04:ratio=4:attack=10:release=220[b]', f'[2:a]volume={GAIN}dB,{st}[g]']; lab = ['[v]', '[b]', '[g]']
    for i, c in enumerate(CUES, 3):
        shot, cue, n, db = c[:4]; rate = c[4] if len(c) > 4 else 1; s = S[n]; t = at(shot, cue)
        inp += ['-i', str(KIT/s['file'])]; d = max(0, round((t - s['sync']['at']/rate)*1000))
        f.append(f'[{i}:a]asetrate={round(48000*rate)},{st},adelay={d}|{d},volume={db+GAIN}dB[s{i}]'); lab.append(f'[s{i}]')
    f.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:duration=longest,apad,atrim=0:{DUR},volume={{G}}dB,alimiter=limit=0.8:level=0:attack=2:release=60[out]')
    ff = ['ffmpeg', '-loglevel', 'error', '-y']; G = 0.0
    for _ in range(3):                                   # measured passes to land on TARGET LUFS
        subprocess.check_call([*ff, *inp, '-filter_complex', ';'.join(f).replace('{G}', f'{G:.2f}'), '-map', '[out]', '-ar', '48000', str(V/'mix.wav')])
        e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(V/'mix.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        I = float(e.split('I:')[-1].split('LUFS')[0]); print('gain', round(G, 2), '-> LUFS', I)
        if abs(I - TARGET) < .3: break
        G += TARGET - I
    return                              # audio only: the picture is not rendered again
    subprocess.check_call([*ff, '-framerate', '30', '-i', str(P/'frames'/'%04d.jpg'), '-i', str(V/'mix.wav'), '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', str(DUR), '-movflags', '+faststart', str(OUT)])
    print('wrote', OUT)
if __name__ == '__main__': main()
