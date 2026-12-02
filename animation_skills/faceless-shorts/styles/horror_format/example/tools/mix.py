"""Horror Format soundtrack: narration + procedural analog/digital horror sound effects + sub-bass tension drone.
All procedural via NumPy and SciPy. Zero external audio dependencies.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(13)

# Load cues and script
cj = json.loads((P / 'data/cues.json').read_text()) if (P / 'data/cues.json').exists() else {'duration': 31.2, 'cues': []}
script = json.loads((P / 'script.json').read_text())
DUR = float(cj.get('duration', 31.2))
N = int(DUR * SR) + SR // 10

def lp(x, f, o=2):
    b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low')
    return signal.lfilter(b, a, x)

def hp(x, f, o=2):
    b, a = signal.butter(o, f / (SR / 2), 'high')
    return signal.lfilter(b, a, x)

def bp(x, f0, f1, o=2):
    b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band')
    return signal.lfilter(b, a, x)

def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR

def env(n, a=0.005, r=None):
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    rest = n - na
    e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1
    return e

def sweep(f0, f1, d, shape='exp'):
    t = tt(d)
    f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)

def noise(d): return rng.standard_normal(int(d * SR))

# ═════════════════════════ PROCEDURAL HORROR SOUND FX ═════════════════════════

def cctv_beep(**_):
    t = tt(0.08)
    return np.sin(2 * np.pi * 1850 * t) * env(len(t), 0.002, 10) * 0.35

def power_fail(d=0.7, **_):
    t = tt(d)
    drop = sweep(220, 35, d) * np.exp(-t * 4)
    relay = lp(noise(0.04), 800) * env(int(0.04 * SR), 0.001, 14) * 0.8
    out = np.zeros(len(t))
    out[:len(relay)] += relay
    out += drop * 0.6
    return lp(out, 1200)

def sub_drone(d=2.5, **_):
    t = tt(d)
    drone = (np.sin(2 * np.pi * 48 * t) + 0.4 * np.sin(2 * np.pi * 72 * t)) * np.sin(np.pi * np.linspace(0, 1, len(t)))
    return lp(drone, 250) * 0.85

def sub_pulse(d=0.8, **_):
    t = tt(d)
    pulse = np.sin(2 * np.pi * (55 * np.exp(-t * 2.5)) * t) * env(len(t), 0.003, 5)
    return lp(pulse, 200) * 0.95

def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75])
    return lp(x, 300) * 1.0

def glitch_burst(d=0.35, **_):
    n = bp(noise(d), 400, 3800)
    crackle = (rng.random(len(n)) < 0.008).astype(float) * 20
    return np.tanh(1.8 * (n + crackle)) * env(len(n), 0.002, 4) * 0.6

def static_noise(d=0.8, **_):
    n = bp(noise(d), 200, 1800)
    return n * env(len(n), 0.05, 3) * 0.25

def door_jiggle(**_):
    d = 0.3
    t = tt(d)
    x = lp(noise(d), 600) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * t)) * env(len(t), 0.005, 8)
    return x * 0.55

def footstep(**_):
    d = 0.18
    t = tt(d)
    x = np.sin(2 * np.pi * 65 * t) * env(len(t), 0.002, 12) + lp(noise(d), 220) * env(len(t), 0.002, 14) * 0.4
    return x * 0.5

def tape_stop(d=0.6, **_):
    t = tt(d)
    f = 350 * (1 - t / d) ** 2 + 30
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.005, 3) * 0.4

def whoosh(d=0.4, **_):
    n = lp(noise(d), 800)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n * k * 0.4

def thud(**_):
    d = 0.35
    t = tt(d)
    x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.85

FX = dict(
    cctv_beep=cctv_beep, power_fail=power_fail, sub_drone=sub_drone, sub_pulse=sub_pulse,
    heartbeat=heartbeat, glitch_burst=glitch_burst, static_noise=static_noise,
    door_jiggle=door_jiggle, footstep=footstep, tape_stop=tape_stop, whoosh=whoosh, thud=thud
)

LEVEL = dict(
    cctv_beep=-16, power_fail=-12, sub_drone=-10, sub_pulse=-8,
    heartbeat=-8, glitch_burst=-14, static_noise=-18,
    door_jiggle=-15, footstep=-18, tape_stop=-15, whoosh=-16, thud=-11
)

# ═════════════════════════ MUSIC: TENSION SCORE ═════════════════════════
def music_tension():
    """Low atmospheric drone + ominous minor pulse for quiet dread"""
    t = np.arange(N) / SR
    x = np.zeros(N)
    for f, g in [(55, 0.45), (82.4, 0.28), (110, 0.18), (130.8, 0.1)]:
        x += np.sin(2 * np.pi * f * t + np.sin(t * 0.25) * 0.4) * g
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * t / 9) ** 2

    beat = 60 / 80
    ping = lambda f: (np.sin(2 * np.pi * f * tt(1.4)) + 0.25 * np.sin(4 * np.pi * f * tt(1.4))) * env(int(1.4 * SR), 0.01, 4)
    seq = [196.0, 174.6, 164.8, 146.8]  # G3, F3, E3, D3 minor descending
    for k in range(int(DUR / (beat * 2))):
        idx = int(k * beat * 2 * SR)
        p = ping(seq[(k // 2) % len(seq)]) * 0.28
        if idx + len(p) < N:
            x[idx:idx + len(p)] += p

    x = lp(x, 1800)
    fade = np.ones(N)
    fo = int(1.5 * SR)
    fade[-fo:] = np.linspace(1, 0, fo)
    fi = int(0.8 * SR)
    fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def load_audio(f):
    out = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
        capture_output=True, check=True
    ).stdout
    return np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64)

# ═════════════════════════ MAIN MIX ═════════════════════════
mix = np.zeros((N, 2))

# 1. Narration voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]
    voice = np.zeros((N, 2))
    voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12)
    voice *= db(-19) / rms
    mix += voice

# 2. Tension Music
mus = script.get('music', 'tension')
if mus and mus != 'none':
    m = music_tension() if mus == 'tension' else None
    if m is not None:
        m = np.stack([m, m], 1) * db(-22 if voice is not None else -18)
        if voice is not None:
            # Duck under voice
            lev = np.abs(voice.mean(1))
            lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev)
            lev /= lev.max() + 1e-9
            m *= (1 - 0.5 * np.clip(lev * 3, 0, 1))[:, None]
        mix += m

# 3. Procedural Foley Cues
cues = cj.get('cues', [])
for c in cues:
    t_s = float(c['t'])
    fn = FX.get(c['type'])
    if not fn:
        continue
    dur = float(c.get('dur', 0.4))
    sig = fn(d=dur)
    sig = np.stack([sig, sig], 1)
    gain = float(c.get('gain', 1.0)) * db(LEVEL.get(c['type'], -14))
    sig *= gain
    st = int(t_s * SR)
    if st < N:
        seg_len = min(len(sig), N - st)
        mix[st:st + seg_len] += sig[:seg_len]

# 4. Master Limiter & Export
pk = np.abs(mix).max()
if pk > 0.98:
    mix = mix / pk * 0.98

# 16-bit PCM output
out_data = (mix * 32767).astype(np.int16)
wavfile.write(P / 'data/mix.wav', SR, out_data)
print(f"data/mix.wav: {DUR:.2f} s mix rendered at {SR} Hz stereo")
