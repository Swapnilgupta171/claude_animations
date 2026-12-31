"""Sketch music bed (made in code) + SFX (Wyzowl CC0 kit) + real clip audio + stand-in voice -> ../assets/mix.mp3
Run: D:/faceless-shorts-home/venv/Scripts/python.exe -B src/mix.py"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
SR = 44100
TLJ = json.load(open(P/'assets'/'timeline.json')); LN = {l['id']: l for l in TLJ['lines']}; TOTAL = TLJ['total']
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

# ---------- key times (mirror cut.js) ----------
T_SWIPE1, T_SPLIT, T_FREEZE = 11.25, 19.62, 22.72
T_TITLE = Le('l12') + .5; T_CLIP = Le('l15') + .95; T_DOC = Lt('l20') - .1; T_CR = Lt('l22') - .1
T_WHO = Lt('l25') - .15; T_DIST = Lt('l28') - .15; T_TURN = Lt('l30') - .3; T_STREAM = Lt('l34') - .1; T_GAME = Lt('l35') - .2

# ---------- voice ----------
voice = load(P/'tmp'/'voice_track.wav'); vbuf = np.zeros((N, 2), np.float32); put(vbuf, voice, 0)
def mavg(x, n):
    c = np.cumsum(np.r_[np.zeros(n // 2), x, np.zeros(n - n // 2)]); return (c[n:] - c[:-n])[:len(x)] / n
env = np.sqrt(np.maximum(0, mavg(vbuf[:, 0].astype(np.float64) ** 2, 2205)))
env = np.minimum(1, env / (np.percentile(env[env > 1e-4], 90) + 1e-9))
env = mavg(env, int(.25 * SR))     # smooth: the duck opens slowly

# ---------- real clip audio ----------
clip = np.zeros((N, 2), np.float32)
a1 = load(P/'tmp'/'a1_audio.wav'); b1 = load(P/'tmp'/'b1_audio.wav')
def seg(a, ss, dur, fi=.03, fo=.06):
    x = a[int(ss*SR):int((ss+dur)*SR)].copy(); n = len(x)
    x[:int(fi*SR)] *= np.linspace(0, 1, int(fi*SR))[:, None]; x[n-int(fo*SR):] *= np.linspace(1, 0, int(fo*SR))[:, None]; return x
put(clip, seg(a1, 0, T_SWIPE1 + .2), 0, db(-3))
put(clip, seg(b1, .2, T_SPLIT - T_SWIPE1), T_SWIPE1, db(-2))
split = seg(a1, 9.6, T_FREEZE - T_SPLIT, fo=.01) * db(-5) + seg(b1, 4.6, T_FREEZE - T_SPLIT, fo=.01)[:int((T_FREEZE - T_SPLIT)*SR)] * db(-7)
put(clip, split, T_SPLIT)
# tape stop: the last 0.5 s of the split slows to a halt
src = seg(a1, 9.6 + (T_FREEZE - T_SPLIT), .5) * db(-5) + seg(b1, 4.6 + (T_FREEZE - T_SPLIT), .5) * db(-7)
n = int(.45 * SR); rate = np.linspace(1, 0, n) ** 1.6; pos = np.cumsum(rate); pos = np.clip(pos, 0, len(src) - 2)
stop = np.stack([np.interp(pos, np.arange(len(src)), src[:, c]) for c in range(2)], 1) * np.linspace(1, .2, n)[:, None]
put(clip, stop.astype(np.float32), T_FREEZE)
clip *= (1 - .72 * env)[:, None]

# ---------- music (sketch, made in code) ----------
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
BPM = 92; STEP = 60 / BPM / 4; BAR = STEP * 16
ROOT = [73.42, 58.27, 49.0, 55.0]                     # Dm Bb Gm A (808 roots)
CH = [[146.8, 174.6, 220.0], [116.5, 146.8, 174.6], [98.0, 116.5, 146.8], [110.0, 138.6, 164.8]]
music = np.zeros(N)
def m(a, t, g=1.0):
    i = int(t * SR); a = a[:max(0, N - i)]; music[i:i+len(a)] += a * g
K, C, H, BL = kick(), clap(), hat(), bell()
def groove(t0, t1, drums=True, cow=True, mel=False, hats=True):
    b = 0; t = t0
    while t < t1 - .05:
        ch = b % 4
        m(pad(CH[ch], BAR + .3), t, 1.0)
        for s in range(16):
            ts = t + s * STEP
            if ts >= t1: break
            if drums and s in (0, 7, 10): m(K, ts)
            if drums and s in (4, 12): m(C, ts)
            if hats and s % 2 == 0: m(H, ts, .6 if s % 4 else 1.0)
            if hats and drums and ch == 3 and s >= 12: m(H, ts + STEP/2, .5)
            if drums and cow and s in (3, 11) and b % 2: m(BL, ts)
            if s in (0, 6) and ts + .5 < t1: m(b808(ROOT[ch] * (1 if s == 0 else 1)), ts, 1.0 if s == 0 else .7)
            if mel and s in (0, 3, 6, 8, 11, 14):
                scale = [293.7, 349.2, 392.0, 440.0, 523.3, 587.3]; m(pluck(scale[(s * 7 + b * 3) % 6]), ts)
        t += BAR; b += 1
def drone(t0, t1, g=1.0):
    d = t1 - t0; t = tt(d); s = np.sin(2*np.pi*36.7*t) + .4*np.sin(2*np.pi*73.4*t + .5*np.sin(2*np.pi*.2*t))
    e = np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / .8); m(s * e * .09 * g, t0)
def pulse(t0, t1, every=1.25):
    t = t0
    while t < t1 - .4: m(b808(36.7, .7) * .8, t); m(b808(36.7, .5) * .45, t + .28); t += every
drone(16.8, T_FREEZE, .9)
groove(W('l06', 'honest') + .25, T_TITLE + .05)
drone(T_TITLE, Lt('l15') + .1, 1.1); m(pad(CH[0], Lt('l15') - T_TITLE), T_TITLE, 1.2)
groove(W('l15', 'out') + .2, T_DOC + .1)
groove(T_DOC, T_CR, drums=False, cow=False)
groove(T_CR, Lt('l27') - .1, cow=True)
groove(Lt('l27') - .1, T_DIST, drums=False, cow=False)
groove(T_DIST, T_TURN + .05)
drone(T_TURN + .1, T_GAME - .1, 1.0); pulse(Lt('l31'), T_STREAM - .2); pulse(T_STREAM, T_GAME - .3, 1.0)
groove(T_GAME + .15, TOTAL - 1.2, mel=True)
music = np.tanh(music * 1.3) / 1.3
mus = np.stack([music, music], 1).astype(np.float32)
mus *= (1 - .62 * env)[:, None]

# ---------- SFX ----------
fx = np.zeros((N, 2), np.float32)
S = lambda n, t, g=0: put(fx, sfx(n), t, db(g))
S('swipe-fast-soft', T_SWIPE1 - .05, -4); S('swipe-fast-soft', T_SPLIT - .05, -8)
S('pop-large-in', T_FREEZE + .15, -4)
S('data-progress-short', W('l08', 'five'), -10); S('data-number-land', Le('l08') + .25, -8)
S('move-zoom-in', W('l09', 'saw'), -8); S('pop-small-in', W('l09', 'few') - .1, -9)
S('pop-medium-in', Le('l09') + .6, -10)
S('swish-soft', Le('l10') + .3, -8); S('impact-light-firm', W('l11', 'ps5') - .05, -6)
S('foley-paper-slide', Le('l11') + .45, -4); S('foley-paper-slide', W('l12', 'your') - .1, -4)
S('cinematic-slam-big', T_TITLE, -5); S('click-snap-firm', W('l13', 'speed') - .25, -9); S('click-snap-firm', W('l13', 'and'), -9)
S('swipe-medium-soft', Lt('l14') - .3, -8); S('pop-medium-in', Lt('l14') - .15, -10); S('appear-poof', Lt('l15') - .05, -5); S('whoosh-fast-soft', Le('l15') + .45, -9)
S('foley-card-slide', T_CLIP + .1, -8)
S('props-scissors', W('l17', 'cuts') - .05, -3); S('notification-message-out-soft', W('l17', 'posts'), -6)
S('pop-small-in', W('l18', 'another'), -8)
for i in range(21): S('pop-small-bubble', W('l18', 5) + .03 * i, -16)
S('notification-message-in-soft', W('l18', 5) + .1, -10); S('notification-message-in-soft', W('l18', 5) + .35, -12)
S('boom-hit-soft', W('l19', 'clippers') - .05, -6); S('writing-marker-draw', W('l19', 'clippers') + .35, -8)
S('foley-paper-slide', T_DOC, -4); S('writing-highlighter', W('l21', 'bloomberg'), -4); S('foley-card-slide', W('l21', 'mister') - .1, -6)
S('foley-paper-slide', T_CR, -4); S('foley-card-touch', Lt('l23'), -6)
S('data-tick', W('l23', '13') - .1, -6); S('data-countup-medium', W('l23', 'over'), -10); S('data-number-land', W('l23', 'over') + 1.1, -7)
S('data-countup-medium', W('l24', 'more'), -10); S('data-number-land', W('l24', 'more') + 1.4, -6)
for w in ('streamer', 'clipping', 'music'): S('foley-card-touch', W('l25', w) - .08, -4)
S('foley-card-touch', W('l26', 'not') - .08, -4); S('writing-marker-draw', W('l26', 'rockstar') + .15, -6)
S('keyboard-typing-quick-medium', W('l27', 'looking'), -12); S('mechanical-latch-heavy', W('l27', 'find'), -4); S('pop-medium-in', Lt('l27') - .1, -10)
S('writing-marker-draw', W('l28', 'villains') + .05, -6); S('impact-medium-soft', W('l28', 'distributors') - .05, -6)
S('pop-medium-bubble', W('l29', 'its') - .1, -6)
S('boom-drop-soft', T_TURN + .1, -5)
for w in ('fan', 'paid', 'brand'): S('click-tap-soft', W('l32', w) - .05, -6)
S('digital-blip-subtle', Lt('l33') - .1, -8); S('click-mouse-firm', W('l33', 'skip'), -4)
S('pop-small-in', W('l34', 'logo') - .1, -6); S('writing-marker-draw', W('l34', 'logo') + .3, -10)
S('foley-glass-slide', W('l34', 'can') - .5, -6); S('foley-glass-touch', W('l34', 'can') - .05, -6)
S('sting-playful-short', T_GAME + .1, -6)
for i in range(3): S('foley-card-slide', W('l36', 'three') + i * .14, -8)
S('time-timer', W('l36', 6), -10)
S('impact-medium-firm', W('l37', 'organic') - .05, -6); S('impact-medium-firm', W('l37', 'marketing') - .05, -6)
S('shimmer-short-bright', W('l38', 'hunch'), -9); S('sting-bold-short', TOTAL - 1.7, -7)
fx *= (1 - .35 * env)[:, None]

# ---------- sum ----------
out = vbuf * db(0) + clip * db(-1) + mus * db(-9) + fx * db(-3)
fade = int(.8 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out = np.tanh(out * 1.1) / 1.1
raw = P/'tmp'/'mix.f32'; out.astype(np.float32).tofile(raw)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', str(raw),
                '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '160k', str(P/'assets'/'mix.mp3')], check=True)
print('mix ok', round(len(out)/SR, 2), 's')
