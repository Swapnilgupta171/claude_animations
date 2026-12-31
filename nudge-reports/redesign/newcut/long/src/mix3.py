"""Sketch music bed (made in code) + SFX (Wyzowl CC0 kit) + real clip audio + stand-in voice -> ../assets/mix3.mp3 (v3)
Run: D:/faceless-shorts-home/venv/Scripts/python.exe -B src/mix.py"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
SR = 44100
TLJ = json.load(open(P/'assets'/'timeline3.json')); LN = {l['id']: l for l in TLJ['lines']}; TOTAL = TLJ['total']
N = int((TOTAL + 1.5) * SR)
SFXDIR = Path(r'D:\cluade-animations\studio\sfx\wyzowl\sounds')

def load(path, ss=0.0, dur=None):
    cmd = ['ffmpeg', '-loglevel', 'error', '-ss', str(ss), '-i', str(path)] + (['-t', str(dur)] if dur else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)
    return a.reshape(-1, 2).copy()
def sfx(name): return load(next(SFXDIR.rglob(name + '.wav')))
def put(buf, a, t, g=1.0):
    i = int(t * SR); a = a[:max(0, len(buf) - i)]
    if i < 0: a = a[-i:]; i = 0
    buf[i:i+len(a)] += a * g
def Lt(i): return LN[i]['t0']
def Le(i): return LN[i]['t0'] + LN[i]['dur']
def W(i, k):
    ws = LN[i]['words']
    if isinstance(k, int): return ws[min(k, len(ws)-1)][1]
    for w, a, b in ws:
        if ''.join(ch for ch in w.lower() if ch.isalnum()).startswith(k): return a
    print('word?', i, k); return LN[i]['t0']
def db(x): return 10 ** (x / 20)


# ---------- key times + cues exported from the v3 player (tmp/cues3.json, written by capture3.py) ----------
CU = json.load(open(P/'tmp'/'cues3.json')); T = CU['T']; globals().update({k: v for k, v in T.items() if k != 'TOTAL'})

# ---------- voice ----------
voice = load(P/'tmp'/'voice_track3.wav'); vbuf = np.zeros((N, 2), np.float32); put(vbuf, voice, 0)
def mavg(x, n):
    c = np.cumsum(np.r_[np.zeros(n // 2), x, np.zeros(n - n // 2)]); return (c[n:] - c[:-n])[:len(x)] / n
env = np.sqrt(np.maximum(0, mavg(vbuf[:, 0].astype(np.float64) ** 2, 2205)))
env = np.minimum(1, env / (np.percentile(env[env > 1e-4], 90) + 1e-9))
env = mavg(env, int(.25 * SR))

# ---------- real clip audio: ONLY before the narration starts (owner note, 0:13), silent after ----------
clip = np.zeros((N, 2), np.float32)
a1 = load(P/'tmp'/'a1_audio.wav')
VO0 = Lt('l01')
x = a1[:int((VO0 + .02) * SR)].copy(); n = len(x); fo = int(.3 * SR)
x[:int(.03*SR)] *= np.linspace(0, 1, int(.03*SR))[:, None]; x[n-fo:] *= np.linspace(1, 0, fo)[:, None]
put(clip, x, 0, db(-2))
clip[int((VO0 + .02) * SR):] = 0

# ---------- music (sketch, made in code; faster and fuller than v2) ----------
rng = np.random.default_rng(7)

def tt(d): return np.arange(int(d * SR)) / SR
def kick():
    t = tt(.45); f = 46 + 95 * np.exp(-t * 32); ph = 2*np.pi*np.cumsum(f)/SR
    return np.tanh(1.6 * np.sin(ph) * np.exp(-t * 7.5)) * .9
def clap():
    t = tt(.25); n = rng.standard_normal(len(t)); n = np.diff(n, prepend=0)
    e = sum(np.exp(-np.maximum(0, t - d) * 60) * (t >= d) for d in (0, .011, .022)) * .5 + np.exp(-t * 14) * .5
    return n * e * .35
def hat(dec=70):
    t = tt(.08); n = rng.standard_normal(len(t)); n = np.diff(np.diff(n, prepend=0), prepend=0)
    return n * np.exp(-t * dec) * .09
def bell():
    t = tt(.35); s = np.sign(np.sin(2*np.pi*587*t)) + np.sign(np.sin(2*np.pi*845*t))
    s = np.convolve(s, np.ones(6)/6, 'same'); return s * np.exp(-t * 13) * .05
def b808(f, d=.9):
    t = tt(d); fr = f * (1 + .25 * np.exp(-t * 40)); ph = 2*np.pi*np.cumsum(fr)/SR
    return np.tanh(2.2 * np.sin(ph)) * np.exp(-t * 2.2) * .38
def pad(freqs, d):
    t = tt(d); s = np.zeros(len(t))
    for f in freqs:
        for dt in (-.6, 0, .6): s += ((f * 2 ** (dt / 1200) * t) % 1) * 2 - 1
    y = np.zeros_like(s); a = .02; acc = 0.0
    y = np.copy(s)  # one-pole lowpass
    for _ in range(3): y = np.convolve(y, np.ones(28)/28, 'same')
    e = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.0)
    return y * e * .022
def pluck(f):
    t = tt(.4); s = np.sign(np.sin(2*np.pi*f*t)) * .5 + np.sin(2*np.pi*2*f*t) * .3
    return s * np.exp(-t * 9) * .06

BPM = 100; STEP = 60 / BPM / 4; BAR = STEP * 16
ROOT = [73.42, 58.27, 49.0, 55.0]
CH = [[146.8, 174.6, 220.0], [116.5, 146.8, 174.6], [98.0, 116.5, 146.8], [110.0, 138.6, 164.8]]
music = np.zeros(N)
def m(a, t, g=1.0):
    i = int(t * SR); a = a[:max(0, N - i)]; music[i:i+len(a)] += a * g
K_, C, H, BL = kick(), clap(), hat(), bell()
def groove(t0, t1, drums=True, cow=True, mel=False, hats=True, g=1.0):
    b = 0; t = t0
    while t < t1 - .05:
        ch = b % 4
        m(pad(CH[ch], min(BAR + .3, t1 - t + .3)), t, g)
        for s in range(16):
            ts = t + s * STEP
            if ts >= t1: break
            if drums and s in (0, 7, 10): m(K_, ts, g)
            if drums and s in (4, 12): m(C, ts, g)
            if hats and s % 2 == 0: m(H, ts, (.6 if s % 4 else 1.0) * g)
            if hats and s % 2 == 1 and drums: m(H, ts, .35 * g)
            if drums and cow and s in (3, 11) and b % 2: m(BL, ts, g)
            if s in (0, 6) and ts + .5 < t1: m(b808(ROOT[ch]), ts, (1.0 if s == 0 else .7) * g)
            if mel and s in (0, 3, 6, 8, 11, 14):
                scale = [293.7, 349.2, 392.0, 440.0, 523.3, 587.3]; m(pluck(scale[(s * 7 + b * 3) % 6]), ts, g)
        t += BAR; b += 1
def drone(t0, t1, g=1.0):
    d = t1 - t0; t = tt(d); s = np.sin(2*np.pi*36.7*t) + .4*np.sin(2*np.pi*73.4*t + .5*np.sin(2*np.pi*.2*t))
    e = np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / .5); m(s * e * .09 * g, t0)
def pulse(t0, t1, every=1.2):
    t = t0
    while t < t1 - .3: m(b808(36.7, .6) * .8, t); m(b808(36.7, .4) * .45, t + every * .22); t += every
def noise_riser(t0, t1, g=1.0):
    d = t1 - t0; t = tt(d); nz = rng.standard_normal(len(t)); nz = np.diff(nz, prepend=0)
    m(nz * (t / d) ** 2.2 * .05 * g + np.sin(2*np.pi*(120 + 500*(t/d)**2)*t) * (t/d) ** 2 * .03 * g, t0)
noise_riser(.6, VO0, .8)
m(K_, VO0); m(b808(ROOT[0], 1.2), VO0)
groove(VO0, T_FREEZE + .5, cow=False, g=.85)
groove(W('l06', 'honest') + .2, T_TITLE - .25)
noise_riser(T_TITLE - 1.6, T_TITLE - .05, 1.0)
drone(T_TITLE, W('l13', 'speed') - .25, 1.2); m(pad(CH[0], 2.6), T_TITLE, 1.3)
groove(W('l13', 'speed') - .25, T_CR - .1, mel=False)
groove(T_CR, T_BIG - .05, mel=True)
noise_riser(T_BIG - 1.3, T_BIG - .02, .9)
groove(T_BIG, Lt('l27') - .1, mel=True)
groove(Lt('l27') - .1, T_DIST, drums=False, cow=False, hats=True, g=.9)
groove(T_DIST, T_TURN + .05)
drone(T_TURN + .05, T_GAME - .05, 1.1); pulse(Lt('l31') - .2, Lt('l32'), 1.2); pulse(Lt('l32'), Lt('l34'), .6); pulse(Lt('l34'), T_GAME - .4, .9)
noise_riser(T_GAME - 1.6, T_GAME - .02, .8)
groove(T_GAME + .05, TOTAL - 1.0, mel=True)
# tape stop: the music slows to a halt on the freeze, then silence until "honest"
i0 = int(T_FREEZE * SR); n = int(.5 * SR); rate = np.linspace(1, 0, n) ** 1.5; pos = i0 + np.cumsum(rate)
music[i0:i0+n] = np.interp(pos, np.arange(len(music)), music) * np.linspace(1, .1, n)
music[i0+n:int((W('l06', 'honest') + .2) * SR)] = 0
music = np.tanh(music * 1.3) / 1.3
mus = np.stack([music, music], 1).astype(np.float32)
mus *= (1 - .55 * env)[:, None]

# ---------- SFX ----------
fx = np.zeros((N, 2), np.float32)
S = lambda n, t, g=0: put(fx, sfx(n), t, db(g))
for t, d in CU['whip']: S('whoosh-fast-soft', t - .14, -5)
for p in CU['punch']:
    if len(p) > 2 and p[2]: S(p[2], p[0] - .02, -5)
S('swipe-fast-soft', T_SWIPE1 - .05, -3)
S('foley-paper-slide', W('l02', 'eleven') - .1, -12)
S('click-latch-firm', W('l05', 'both') - .05, -6); S('click-latch-firm', W('l05', 'these') - .05, -6)
S('impact-heavy-firm', T_FREEZE, -4); S('pop-large-in', T_FREEZE + .12, -6)
S('data-progress-short', W('l08', 'five'), -9); S('move-zoom-in', W('l09', 'saw'), -6)
S('foley-paper-slide', T_KNOW + .1, -5); S('foley-paper-slide', W('l12', 'your') - .1, -5)
S('cinematic-slam-big', T_TITLE, -5); S('cinematic-drum-big', W('l13', 'speed') - .25, -6); S('cinematic-drum-big', W('l13', 'gta') - .1, -5)
S('pop-medium-in', Lt('l14') - .15, -9); S('appear-poof', Lt('l15') - .05, -5)
S('foley-card-slide', T_CLIP + .1, -8); S('notification-message-out-soft', W('l17', 'posts'), -5)
S('pop-small-in', W('l18', 'another'), -6)
for w in (5, 7):
    for i in range(11): S('pop-small-bubble', W('l18', w) + .05 * i, -14)
S('writing-marker-draw', W('l19', 'clippers') + .3, -8)
S('writing-highlighter', W('l21', 'bloomberg'), -4); S('foley-card-slide', W('l21', 'mister') - .1, -5)
S('impact-medium-hard', T_CR, -5); S('pop-small-bubble', W('l22', 'same'), -8)
S('foley-paper-slide', T_PG, -5); S('foley-card-touch', Lt('l23') + .4, -6)
S('data-countup-medium', W('l23', 'over'), -9)
S('cinematic-drum-big', T_BIG, -5); S('data-countup-long', W('l24', 'more'), -8)
S('writing-marker-draw', W('l26', 'rockstar') + .15, -6)
S('keyboard-typing-quick-medium', W('l27', 'looking'), -11); S('pop-medium-in', Lt('l27') - .1, -10)
S('pop-medium-bubble', W('l29', 'its') - .1, -6)
S('boom-drop-soft', T_TURN + .05, -4)
for i in range(3): S('pop-small-in', W('l31', 'cant') - .05 + i * .1, -11)
for w in ('fan', 'paid', 'brand'): S('mechanical-switch-heavy', W('l32', w) - .05, -5)
S('digital-blip-subtle', Lt('l33') - .1, -8); S('click-mouse-firm', W('l33', 'skip'), -3); S('swish-soft', W('l33', 'skip') + .15, -8)
S('swipe-fast-soft', Lt('l34') - .15, -6); S('pop-small-in', W('l34', 'logo') - .1, -5); S('writing-marker-draw', W('l34', 'logo') + .25, -10)
S('mechanical-switch-heavy', W('l34', 'logo') - .1, -9)
S('foley-glass-slide', W('l34', 'can') - .45, -6); S('foley-glass-touch', W('l34', 'can') - .05, -6)
S('sting-playful-short', T_GAME + .1, -6)
for i in range(3): S('foley-card-slide', W('l36', 'three') + i * .14, -7)
S('time-timer', W('l36', 6), -9)
S('impact-medium-firm', W('l37', 'organic') - .05, -5); S('impact-medium-firm', W('l37', 'marketing') - .05, -5)
S('shimmer-short-bright', W('l38', 'hunch'), -9); S('sting-bold-short', TOTAL - 1.7, -7)
fx *= (1 - .3 * env)[:, None]

# ---------- sum ----------
out = vbuf * db(0) + clip * db(-1) + mus * db(-8) + fx * db(-3)
fade = int(.8 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out = np.tanh(out * 1.1) / 1.1
for name, st in (('voice', vbuf), ('clip', clip), ('music', mus), ('fx', fx)): np.save(P/'tmp'/f'stem3_{name}.npy', st[::4, 0])
raw = P/'tmp'/'mix3.f32'; out.astype(np.float32).tofile(raw)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', str(raw),
                '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '160k', str(P/'assets'/'mix3.mp3')], check=True)
print('mix3 ok', round(len(out)/SR, 2), 's')
