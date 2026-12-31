"""Music bed (made in code) + SFX (Wyzowl CC0 kit) + cold-open clip audio + stand-in voice -> ../assets/mix.mp3
Every cue comes from the player (tmp/cues.json, written by capture.py): whips, punches (with a sound), fx, music sections.
Run: D:/faceless-shorts-home/venv/Scripts/python.exe -B src/mix.py"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
SR = 44100
TLJ = json.load(open(P/'assets'/'timeline.json')); LN = {l['id']: l for l in TLJ['lines']}; TOTAL = TLJ['total']
N = int((TOTAL + 1.0) * SR)
SFXDIR = Path(r'D:\cluade-animations\studio\sfx\wyzowl\sounds')
CU = json.load(open(P/'tmp'/'cues.json'))

def load(path, ss=0.0, dur=None):
    cmd = ['ffmpeg', '-loglevel', 'error', '-ss', str(ss), '-i', str(path)] + (['-t', str(dur)] if dur else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)
    return a.reshape(-1, 2).copy()
_SFX = {}; MISSING = set()
def sfx(name):
    if name not in _SFX:
        f = next(SFXDIR.rglob(name + '.wav'), None)
        if f is None: MISSING.add(name); return None
        _SFX[name] = load(f)
    return _SFX[name]
def put(buf, a, t, g=1.0):
    if a is None: return
    i = int(t * SR); a = a[:max(0, len(buf) - i)]
    if i < 0: a = a[-i:]; i = 0
    buf[i:i+len(a)] += a * g
def Lt(i): return LN[i]['t0']
def db(x): return 10 ** (x / 20)

# ---------- voice + its envelope (for ducking) ----------
vbuf = np.zeros((N, 2), np.float32); put(vbuf, load(P/'tmp'/'voice_track.wav'), 0)
def mavg(x, n):
    c = np.cumsum(np.r_[np.zeros(n // 2), x, np.zeros(n - n // 2)]); return (c[n:] - c[:-n])[:len(x)] / n
env = np.sqrt(np.maximum(0, mavg(vbuf[:, 0].astype(np.float64) ** 2, 2205)))
env = np.minimum(1, env / (np.percentile(env[env > 1e-4], 90) + 1e-9)); env = mavg(env, int(.25 * SR))

# ---------- the cold open's own clip sound: only before the narration starts ----------
clip = np.zeros((N, 2), np.float32); VO0 = Lt('l01')
a1 = load(P/'tmp'/'a1_audio.wav'); x = a1[:int((VO0 + .02) * SR)].copy(); n = len(x); fo = int(.3 * SR)
x[:int(.03*SR)] *= np.linspace(0, 1, int(.03*SR))[:, None]; x[n-fo:] *= np.linspace(1, 0, fo)[:, None]
put(clip, x, 0, db(-2)); clip[int((VO0 + .02) * SR):] = 0

# ---------- instruments ----------
rng = np.random.default_rng(7)
def tt(d): return np.arange(int(max(.01, d) * SR)) / SR
def kick():
    t = tt(.45); f = 46 + 95 * np.exp(-t * 32); ph = 2*np.pi*np.cumsum(f)/SR
    return np.tanh(1.6 * np.sin(ph) * np.exp(-t * 7.5)) * .9
def clap():
    t = tt(.25); nz = np.diff(rng.standard_normal(len(t)), prepend=0)
    e = sum(np.exp(-np.maximum(0, t - d) * 60) * (t >= d) for d in (0, .011, .022)) * .5 + np.exp(-t * 14) * .5
    return nz * e * .35
def hat(dec=70):
    t = tt(.08); nz = np.diff(np.diff(rng.standard_normal(len(t)), prepend=0), prepend=0); return nz * np.exp(-t * dec) * .09
def bell():
    t = tt(.35); s = np.sign(np.sin(2*np.pi*587*t)) + np.sign(np.sin(2*np.pi*845*t)); s = np.convolve(s, np.ones(6)/6, 'same'); return s * np.exp(-t * 13) * .05
def b808(f, d=.9):
    t = tt(d); fr = f * (1 + .25 * np.exp(-t * 40)); ph = 2*np.pi*np.cumsum(fr)/SR; return np.tanh(2.2 * np.sin(ph)) * np.exp(-t * 2.2) * .38
def pad(freqs, d):
    t = tt(d); s = np.zeros(len(t))
    for f in freqs:
        for dt in (-.6, 0, .6): s += ((f * 2 ** (dt / 1200) * t) % 1) * 2 - 1
    y = s
    for _ in range(3): y = np.convolve(y, np.ones(28)/28, 'same')
    e = np.minimum(1, t / 1.2) * np.minimum(1, np.maximum(0, d - t) / 1.0); return y * e * .022
def pluck(f):
    t = tt(.4); s = np.sign(np.sin(2*np.pi*f*t)) * .5 + np.sin(2*np.pi*2*f*t) * .3; return s * np.exp(-t * 9) * .06
def crash():
    t = tt(1.6); nz = np.diff(rng.standard_normal(len(t)), prepend=0); return nz * np.exp(-t * 3.2) * .12
def tick():
    t = tt(.06); return (np.sin(2*np.pi*2400*t) + .5*np.sign(np.sin(2*np.pi*1200*t))) * np.exp(-t * 90) * .35

BPM = 100; STEP = 60 / BPM / 4; BAR = STEP * 16
ROOT = [73.42, 58.27, 49.0, 55.0]
CH = [[146.8, 174.6, 220.0], [116.5, 146.8, 174.6], [98.0, 116.5, 146.8], [110.0, 138.6, 164.8]]
GCH = [[196.0, 246.9, 293.7], [174.6, 220.0, 261.6], [164.8, 196.0, 246.9], [174.6, 220.0, 261.6]]   # the game-show set: brighter, major
music = np.zeros(N)
def m(a, t, g=1.0):
    i = int(t * SR)
    if i < 0: a = a[-i:]; i = 0
    a = a[:max(0, N - i)]; music[i:i+len(a)] += a * g
K_, C, H, BL = kick(), clap(), hat(), bell()
def grid(t):  # snap section starts to the global beat grid so overlapping sections stay in time
    return np.ceil((t - .02) / STEP) * STEP
def groove(t0, t1, drums=True, cow=True, mel=False, hats=True, g=1.0, chords=CH, roots=ROOT, scale=(293.7, 349.2, 392.0, 440.0, 523.3, 587.3)):
    b = 0; t = grid(t0)
    while t < t1 - .05:
        ch = b % 4; m(pad(chords[ch], min(BAR + .3, t1 - t + .3)), t, g)
        for s in range(16):
            ts = t + s * STEP
            if ts >= t1: break
            if drums and s in (0, 7, 10): m(K_, ts, g)
            if drums and s in (4, 12): m(C, ts, g)
            if hats and s % 2 == 0: m(H, ts, (.6 if s % 4 else 1.0) * g)
            if hats and s % 2 == 1 and drums: m(H, ts, .35 * g)
            if drums and cow and s in (3, 11) and b % 2: m(BL, ts, g)
            if s in (0, 6) and ts + .5 < t1: m(b808(roots[ch]), ts, (1.0 if s == 0 else .7) * g)
            if mel and s in (0, 3, 6, 8, 11, 14): m(pluck(scale[(s * 7 + b * 3) % len(scale)]), ts, g)
        t += BAR; b += 1
def drone(t0, t1, g=1.0, padon=False):
    d = t1 - t0; t = tt(d); s = np.sin(2*np.pi*36.7*t) + .4*np.sin(2*np.pi*73.4*t + .5*np.sin(2*np.pi*.2*t))
    e = np.minimum(1, t / 1.0) * np.minimum(1, np.maximum(0, d - t) / .5); m(s * e * .09 * g, t0)
    if padon: m(pad(CH[0], d), t0, g)
def pulse(t0, t1, every=1.2):
    t = t0
    while t < t1 - .3: m(b808(36.7, .6) * .8, t); m(b808(36.7, .4) * .45, t + every * .22); t += every
def riser(t0, t1, g=1.0):
    d = t1 - t0; t = tt(d); nz = np.diff(rng.standard_normal(len(t)), prepend=0)
    m(nz * (t / d) ** 2.2 * .05 * g + np.sin(2*np.pi*(120 + 500*(t/d)**2)*t) * (t/d) ** 2 * .03 * g, t0)
def hit(t0, t1, g=1.0):
    m(K_, t0, 1.2 * g); m(b808(ROOT[0], min(1.4, max(.4, t1 - t0))), t0, g); m(crash(), t0, g); m(C, t0, .6 * g)

STOPS = []
fx = np.zeros((N, 2), np.float32)
for kind, t0, t1, o in CU['music']:
    g = o.get('g', 1.0)
    if kind == 'groove': groove(t0, t1, o.get('drums', True), o.get('cow', True), o.get('mel', False), o.get('hats', True), g)
    elif kind == 'game': groove(t0, t1, True, True, True, True, g, chords=GCH, roots=[98.0, 87.3, 82.4, 87.3], scale=(392.0, 440.0, 493.9, 587.3, 659.3, 784.0))
    elif kind == 'drone': drone(t0, t1, g, o.get('pad', False))
    elif kind == 'pulse': pulse(t0, t1, o.get('every', 1.2))
    elif kind == 'riser': riser(t0, t1, g)
    elif kind == 'hit': hit(t0, t1, g)
    elif kind == 'stop': STOPS.append((t0, t1))
    elif kind == 'tick':   # a countdown: one tick per step, louder at the end (goes on the fx bus so the stop does not mute it)
        k = max(1, int(o.get('n', 3))); d = (t1 - t0) / k
        for i in range(k * 2): put(fx, np.stack([tick(), tick()], 1).astype(np.float32), t0 + i * d / 2, db(-6 if i % 2 == 0 else -14))
    else: print('music kind?', kind)
# tape stops: the music slows to a halt at t0, silence until t1
for t0, t1 in STOPS:
    i0 = int(t0 * SR); n = min(int(.45 * SR), max(1, int((t1 - t0) * SR)))
    rate = np.linspace(1, 0, n) ** 1.5; pos = i0 + np.cumsum(rate)
    music[i0:i0+n] = np.interp(pos, np.arange(len(music)), music) * np.linspace(1, .1, n)
    music[i0+n:int(t1 * SR)] = 0
music = np.tanh(music * 1.3) / 1.3
mus = np.stack([music, music], 1).astype(np.float32); mus *= (1 - .55 * env)[:, None]

# ---------- SFX ----------
for t, d in CU['whip']: put(fx, sfx('whoosh-fast-soft'), t - .14, db(-5))
for p in CU['punch']:
    if len(p) > 2 and p[2]: put(fx, sfx(p[2]), p[0] - .02, db(-5))
for name, t, g in CU['sfx']: put(fx, sfx(name), t, db(g))
fx *= (1 - .3 * env)[:, None]
if MISSING: print('missing sfx:', sorted(MISSING))

# ---------- sum ----------
out = vbuf + clip * db(-1) + mus * db(-8) + fx * db(-3)
fade = int(.8 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out = np.tanh(out * 1.1) / 1.1
raw = P/'tmp'/'mix.f32'; out.astype(np.float32).tofile(raw)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', str(raw),
                '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '160k', str(P/'assets'/'mix.mp3')], check=True)
raw.unlink()
print('mix ok', round(len(out)/SR, 2), 's; music sections', len(CU['music']), '; sfx', len(CU['sfx']), '; punches', sum(1 for p in CU['punch'] if len(p) > 2 and p[2]))
