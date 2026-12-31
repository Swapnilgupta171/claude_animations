"""Paper-cut Red Soundtrack: Narration + authentic paper foley + ethereal Chinese pentatonic score.
Procedural acoustic synthesis using numpy and scipy. No samples, no downloads.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(42)
cj = json.loads((P / 'data/cues.json').read_text(encoding='utf-8'))
script = json.loads((P / 'script.json').read_text(encoding='utf-8'))
DUR = float(cj['duration'])
END_SOUND = Path(r'D:/cluade-animations/felt-sense-growth/end-sound/felt-sense-end.wav')
N = round(DUR * SR)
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
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1
    return e

def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)

def noise(d): return rng.standard_normal(int(d * SR))


# ═════════════════════════ FOLEY EFFECTS (papercut-red) ═════════════════════
def snip(d=0.22, **_):
    """Scissor snip: metallic blade slide + paper fiber snap"""
    t = tt(d)
    sweep_blade = bp(noise(d), 2800, 8500) * np.clip(t / 0.05, 0, 1) * np.exp(-np.maximum(0, t - 0.05) / 0.03)
    ring = np.sin(2 * np.pi * 3600 * t) * np.exp(-t / 0.035) * 0.25
    crack = np.zeros_like(t); s = int(0.05 * SR); c = hp(noise(0.015), 2000) * np.exp(-tt(0.015) / 0.003)
    crack[s:s + len(c)] = c * 1.5
    body = lp(noise(d), 900) * np.exp(-t / 0.02) * 0.3
    x = sweep_blade * 0.7 + ring + crack + body
    return lp(x, 7000) * 0.7

def swish(d=0.45, **_):
    """Paper sliding / gentle flutter"""
    t = tt(d); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return bp(noise(d), 600, 4500) * e * 0.45

def tap(d=0.10, **_):
    """Finger pressing paper / paper crease tap"""
    t = tt(d)
    return (bp(noise(d), 350, 2400) * np.exp(-t / 0.015) + np.sin(2 * np.pi * 650 * t) * np.exp(-t / 0.018) * 0.4) * 0.6

def whoosh(d=0.35, **_):
    """Soft acoustic air displacement"""
    n = noise(d); lo, hi = lp(n, 450), lp(n, 1800)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.45

def woodblock(d=0.15, **_):
    """Resonant hollow woodblock tap"""
    t = tt(d)
    x = (np.sin(2 * np.pi * 820 * t) + 0.4 * np.sin(2 * np.pi * 1640 * t) + 0.2 * np.sin(2 * np.pi * 2460 * t)) * np.exp(-t / 0.025)
    return (x + lp(noise(d), 1200) * np.exp(-t / 0.01) * 0.3) * 0.65

def thud(d=0.45, **_):
    """Dull cardboard footstep on floor"""
    t = tt(d); f = 60 * (1 + 0.5 * np.exp(-t / 0.05))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12) + lp(noise(d), 300) * np.exp(-t / 0.05) * 0.6
    return x * 0.75

def snap(d=0.25, **_):
    """Paper unfold 'pa' snap"""
    t = tt(d)
    x = hp(noise(d), 800) * np.exp(-t / 0.015) * 1.2 + lp(noise(d), 350) * np.exp(-t / 0.04) * 0.6 + np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.04) * 0.5
    return x * 0.65

def gong(d=3.2, **_):
    """Warm, singing acoustic Tibetan/Chinese gong chime"""
    t = tt(d)
    f0 = 216.0 # A3 warm base
    f1 = 432.0 # octave
    f2 = 648.0 # fifth
    f3 = 864.0
    x = (
        np.sin(2 * np.pi * f0 * t) * np.exp(-t / 1.8) * 0.7 +
        np.sin(2 * np.pi * f1 * t) * np.exp(-t / 1.2) * 0.35 +
        np.sin(2 * np.pi * f2 * t) * np.exp(-t / 0.8) * 0.2 +
        np.sin(2 * np.pi * f3 * t) * np.exp(-t / 0.5) * 0.1
    )
    return lp(x, 2800) * 0.85

def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0


FX = dict(
    snip=snip, swish=swish, tap=tap, whoosh=whoosh, woodblock=woodblock,
    thud=thud, snap=snap, gong=gong, heartbeat=heartbeat
)
LEVEL = dict(
    snip=-12, swish=-15, tap=-13, whoosh=-16, woodblock=-12,
    thud=-11, snap=-12, gong=-9, heartbeat=-9
)


# ═════════════════════════ SOFT PAPER CUT: extra cues + felt score ═════════════════════════
def rustle(d=0.9, **_):
    """Dry leaves brushing: band-passed noise in soft grains."""
    n = noise(d); g = np.zeros_like(n)
    for k in range(18):
        c = int(rng.uniform(0, len(n) - 2000)); L = int(rng.uniform(600, 1800))
        g[c:c + L] += np.hanning(L) * rng.uniform(0.3, 1.0)
    x = bp(n, 1800, 7000) * g * env(len(n), 0.08, 0.5)
    return x

def chime(d=2.4, **_):
    """A small felt-wrapped bell: soft attack, two inharmonic partials."""
    t = tt(d); f = 1046.5
    x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t / 0.7)
    return x * np.minimum(1, t / 0.01)

def notify(**_):
    """(lab) a soft two-note message ding, so a viewer hears that a text arrived"""
    out = np.zeros(int(0.7 * SR))
    for k, (f, t0) in enumerate([(1318.5, 0.0), (1760.0, 0.11)]):
        pt = tt(0.55); y = (np.sin(2 * np.pi * f * pt) + 0.2 * np.sin(4 * np.pi * f * pt)) * np.exp(-pt / 0.16) * np.minimum(1, pt / 0.004)
        i = int(t0 * SR); out[i:i + len(y)] += y[:len(out) - i]
    return out
FX.update({'rustle': rustle, 'chime': chime, 'notify': notify})
LEVEL.update({'rustle': -17, 'chime': -20, 'notify': -9})

def music_felt():
    """Felt piano + music box in F major, 66 bpm: slow, warm, gentle. I-vi-IV-V voicings, soft hammer, no percussion."""
    t = np.arange(N) / SR; x = np.zeros(N)
    beat = 60 / 66; bar = beat * 4
    def note(f, d, amp):
        pt = tt(d)
        h = np.sin(2 * np.pi * f * pt) + 0.3 * np.sin(2 * np.pi * 2 * f * pt) * np.exp(-pt / 0.4) + 0.08 * np.sin(2 * np.pi * 3 * f * pt) * np.exp(-pt / 0.2)
        return h * np.exp(-pt / 1.1) * np.minimum(1, pt / 0.012) * amp
    F = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [[53, 60, 65, 69], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64]]  # F, Dm, Bb, C
    melody = [[72, 69, None, 67], [69, None, 65, None], [70, 69, 67, None], [67, None, 64, 65]]
    bars = int(np.ceil(DUR / bar)) + 1
    for b in range(bars):
        ch, mel = chords[b % 4], melody[b % 4]
        st = b * bar
        for k, m in enumerate(ch):                       # rolled chord, felt piano
            i = int((st + k * 0.06) * SR); s = note(F(m), 3.2, 0.22 if k else 0.3); n = min(len(s), N - i)
            if n > 0: x[i:i + n] += s[:n]
        for k, m in enumerate(mel):                      # music-box line on top, from bar 2
            if m is None or b < 1: continue
            i = int((st + k * beat) * SR); s = note(F(m + 12), 1.6, 0.13); n = min(len(s), N - i)
            if n > 0: x[i:i + n] += s[:n]
    x = lp(x, 3200)
    fl = int(1.2 * SR); fade = np.ones(N); fade[:fl] = np.linspace(0, 1, fl); fade[-fl:] = np.linspace(1, 0, fl)
    x *= fade
    return x / (np.abs(x).max() + 1e-9)


def music_sad():
    """Sad / emotional bed (added 2026-11-22): A minor, 58 bpm. Slow felt piano (Am-F-C-E, the E major chord gives the ache),
    a soft string pad underneath that swells and breathes, and a sparse falling melody from bar 3. No percussion."""
    t = np.arange(N) / SR; x = np.zeros(N)
    beat = 60 / 58; bar = beat * 4
    F = lambda m: 440 * 2 ** ((m - 69) / 12)
    def note(f, d, amp):
        pt = tt(d)
        h = np.sin(2 * np.pi * f * pt) + 0.25 * np.sin(2 * np.pi * 2 * f * pt) * np.exp(-pt / 0.5) + 0.06 * np.sin(2 * np.pi * 3 * f * pt) * np.exp(-pt / 0.25)
        return h * np.exp(-pt / 1.6) * np.minimum(1, pt / 0.015) * amp
    def pad(f, d, amp):                                  # detuned soft strings, slow attack and release
        pt = tt(d); v = np.zeros(len(pt))
        for det in (-0.004, 0.0, 0.0045):
            ph = 2 * np.pi * f * (1 + det) * pt
            v += np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
        a = np.minimum(1, pt / 1.2) * np.minimum(1, (d - pt) / 1.0)
        return v * np.clip(a, 0, 1) * amp
    chords = [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [48, 55, 60, 64, 67], [40, 47, 56, 59, 64]]  # Am, F, C, E
    melody = [[76, None, 74, 72], [72, None, None, 69], [71, 72, None, 67], [68, None, 71, None]]
    bars = int(np.ceil(DUR / bar)) + 1
    for b in range(bars):
        ch, mel = chords[b % 4], melody[b % 4]
        st = b * bar
        for k, m in enumerate(ch[:4]):                   # slow rolled piano chord
            i = int((st + k * 0.11) * SR); s = note(F(m), 4.0, 0.24 if k else 0.32); n = min(len(s), N - i)
            if n > 0: x[i:i + n] += s[:n]
        i = int((st + 2 * beat) * SR); s = note(F(ch[0] + 12), 2.4, 0.12); n = min(len(s), N - i)   # soft repeat on beat 3
        if n > 0: x[i:i + n] += s[:n]
        for m in ch[1:]:                                 # string pad holds the whole bar
            i = int(st * SR); s = pad(F(m), bar + 0.6, 0.045); n = min(len(s), N - i)
            if n > 0: x[i:i + n] += s[:n]
        for k, m in enumerate(mel):                      # falling melody from bar 3
            if m is None or b < 2: continue
            i = int((st + k * beat) * SR); s = note(F(m), 2.2, 0.17); n = min(len(s), N - i)
            if n > 0: x[i:i + n] += s[:n]
    x *= 0.85 + 0.15 * np.sin(2 * np.pi * t / 11.0) ** 2   # slow breathing swell
    x = lp(x, 2800)
    fl = int(1.5 * SR); fade = np.ones(N); fade[:fl] = np.linspace(0, 1, fl); fade[-fl:] = np.linspace(1, 0, fl)
    x *= fade
    return x / (np.abs(x).max() + 1e-9)


def music_file(f):
    """A downloaded track (studio/music/<file> or an absolute path): looped to the reel length, mono, faded in and out."""
    pth = Path(f)
    if not pth.is_absolute(): pth = Path(__file__).resolve().parents[2] / 'music' / f
    a = load_audio(pth).mean(1)
    st = int(float(script.get('music_start', 0)) * SR); a = a[st:] if st < len(a) else a
    reps = int(np.ceil(N / max(1, len(a)))); x = np.tile(a, reps)[:N]
    fl = int(1.5 * SR); fade = np.ones(N); fade[:fl] = np.linspace(0, 1, fl); fade[-fl:] = np.linspace(1, 0, fl)
    x = x * fade
    if script.get('music_norm') == 'rms':   # 2026-12-06: level downloaded tracks by average loudness (RMS -20 dBFS), not peak
        body = x[int(2 * SR):max(int(2 * SR) + 1, len(x) - int(2 * SR))]
        return x / (np.sqrt(np.mean(body ** 2)) + 1e-9) * db(-20)
    return x / (np.abs(x).max() + 1e-9)


# ═════════════════════════ ETHEREAL SCORE ═════════════════════════
def music_ethereal():
    """Ethereal Asian Pentatonic Score: Pipa/Zheng arpeggios + warm flute drone."""
    t = np.arange(N) / SR
    x = np.zeros(N)

    # 1. Warm atmospheric root drone (D2, A2, D3 with subtle slow swell)
    drone_f = [73.42, 110.0, 146.83, 220.0]
    for i, f in enumerate(drone_f):
        gain = 0.25 / (i + 1)
        x += np.sin(2 * np.pi * f * t + np.sin(t * 0.2 + i) * 0.4) * gain
    # Gentle breathing swell
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * t / 9.0) ** 2

    # 2. Chinese Pentatonic Arpeggios (D major pentatonic: D4, E4, F#4, A4, B4, D5, E5)
    scale = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99, 880.00]
    bpm = 72
    beat = 60 / bpm
    bar = beat * 4
    
    # Pluck simulation: snappy attack, rich harmonics, exponential decay
    def pluck(f, d=1.4):
        pt = tt(d)
        harm = (
            np.sin(2 * np.pi * f * pt) * 1.0 +
            np.sin(2 * np.pi * f * 2 * pt) * 0.45 +
            np.sin(2 * np.pi * f * 3 * pt) * 0.2 +
            np.sin(2 * np.pi * f * 4 * pt) * 0.08
        )
        return harm * np.exp(-pt / 0.35) * 0.3

    # Pattern loop: meditative ethereal progression
    patterns = [
        [0, 2, 3, 5, 4, 3, 2, 0],
        [1, 3, 4, 6, 5, 4, 3, 1],
        [0, 3, 5, 7, 6, 5, 3, 0],
        [2, 4, 5, 7, 8, 7, 5, 2]
    ]

    total_bars = int(np.ceil(DUR / bar)) + 1
    for b in range(total_bars):
        pat = patterns[b % len(patterns)]
        bar_st = int(b * bar * SR)
        for step, note_idx in enumerate(pat):
            note_time = bar_st + int(step * (bar / len(pat)) * SR)
            if note_time >= N: break
            freq = scale[note_idx]
            snd = pluck(freq)
            snd_len = min(len(snd), N - note_time)
            if snd_len > 0:
                x[note_time:note_time + snd_len] += snd[:snd_len]

    # Smooth low-pass and fades
    x = lp(x, 2600)
    fade_len = int(1.2 * SR)
    fade = np.ones(N)
    fade[:fade_len] = np.linspace(0, 1, fade_len)
    fade[-fade_len:] = np.linspace(1, 0, fade_len)
    x *= fade
    return x / (np.abs(x).max() + 1e-9)


def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    return a


mix = np.zeros((N, 2))

# 1. Voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12)
    voice *= db(-19) / rms
    mix += voice

# 1b. Retention arc (2026-12-05, from the reel study; owner: "for felt sense, from now add this"):
# no flat looping bed. The music sits a little lower under the hook, lifts toward the reveal line, drops to SILENCE for
# "reveal_drop" seconds (default 0.8) right before it so the voice lands close, then comes back softer for the calm ending.
# A soft Earshot riser swells into that silence. The reveal line = script.json "reveal" (0-based line index, SCRIPT-RULES rule 3),
# else the line starting nearest 68 % of the reel. Turn off with "music_arc": false; "riser": false drops only the riser.
ARC = None
_lf = P / 'data/lines.json'
if _lf.exists() and script.get('music_arc', True):
    _L = json.loads(_lf.read_text(encoding='utf-8'))['lines']
    if len(_L) >= 4:
        _ri = script.get('reveal', script.get('reveal_line'))  # SCRIPT-RULES rule 3 marks the reveal line as "reveal"
        if _ri is None: _ri = min(range(1, len(_L)), key=lambda i: abs(_L[i]['start'] - 0.68 * DUR))
        ARC = {'line': int(_ri), 'reveal': float(_L[_ri]['start']), 'hook_end': float(_L[0]['end']),
               'drop': float(script.get('reveal_drop', 0.8))}
        print(f"arc: reveal = line {ARC['line']} at {ARC['reveal']:.2f} s, silence {ARC['drop']} s before it: \"{_L[_ri]['text'][:60]}\"")

# 2. Ethereal Music Bed (Ducked under narration)
mus = script.get('music', 'ethereal')
if mus and mus != 'none':
    # "music": "felt" | "sad" | "ethereal" | "file:<name in studio/music/ or path>"
    # optional "music_db" (bed level under the voice, default -23) and "music_duck" (0-1, how much it dips under the voice, default 0.65)
    if mus == 'felt': m = music_felt()
    elif mus == 'sad': m = music_sad()
    elif str(mus).startswith('file:'): m = music_file(str(mus)[5:])
    else: m = music_ethereal()
    m = np.stack([m, m], 1) * db(float(script.get('music_db', -23)) if voice is not None else -18)
    if voice is not None:
        lev = np.abs(voice.mean(1))
        lev = signal.lfilter([1 - 0.9992], [1, -0.9992], lev)
        lev /= lev.max() + 1e-9
        # Duck when voice speaks (0.65 is about -9 dB)
        m *= (1 - float(script.get('music_duck', 0.65)) * np.clip(lev * 2.8, 0, 1))[:, None]
    if ARC:  # retention arc: quieter under the hook, lift toward the reveal, silence just before it, calmer return
        rv, dr = ARC['reveal'], ARC['drop']; ts = np.arange(N) / SR
        curve = np.interp(ts, [0, ARC['hook_end'], ARC['hook_end'] + 2.5, rv - dr - 0.12, rv + 0.6, rv + 2.6, DUR],
                          [-3, -3, -1.5, 1.0, -3, -3, -3])
        gate = np.interp(ts, [rv - dr - 0.12, rv - dr, rv + 0.6, rv + 2.6], [1, 0, 0, 1])
        m *= (db(curve) * gate)[:, None]
    mix += m

# 3. Sound Cues
# Real CC0 samples from studio/sfx/wyzowl (Wyzowl SFX Kit) when present; synthesized fallback otherwise.
# script.json "sfx": "synth" forces the old synthesized set.
KIT = Path(__file__).resolve().parents[2] / 'sfx' / 'wyzowl'
KIT_MAP = {   # cue type -> variants (rotated so the same file never plays twice in a row), base gain dB
    'swish': (['foley-paper-slide', 'swipe-slow-soft', 'foley-card-slide'], -4),
    'whoosh': (['whoosh-slow-soft', 'whoosh-medium-soft', 'reverse-whoosh-short-soft'], -3),
    'tap': (['foley-paper-touch', 'foley-card-touch', 'foley-wood-touch'], -3),
    'rustle': (['foley-fabric-slide', 'props-page-turn', 'foley-paper-slide'], -4),
    'thud': (['impact-medium-soft', 'impact-light-soft', 'impact-heavy-soft'], -6),
    'snip': (['props-scissors'], -6), 'snap': (['foley-card-touch'], -3), 'woodblock': (['foley-wood-touch'], -3),
    'gong': (['shimmer-long-soft'], -9),
}
# DEFAULT (2026-12-04, owner preferred it in an A/B): the Earshot pack (sfx/earshot, Wyzowl-format sounds.json, 3 code-rendered
# variants per cue, real heartbeat). script.json "sfx": "wyzowl" -> the old Wyzowl kit; "sfx": "synth" -> synthesized set.
KIT_NAME = 'Wyzowl SFX Kit (CC0)'
if script.get('sfx', 'earshot') == 'earshot' and (KIT.parent / 'earshot' / 'sounds.json').exists():
    KIT, KIT_NAME = KIT.parent / 'earshot', 'Earshot pack'
    KIT_MAP = {t: ([f'es-{t}-{k}' for k in (1, 2, 3)], g) for t, g in {
        'swish': -4, 'whoosh': -3, 'tap': -3, 'rustle': -4, 'thud': -6, 'snip': -6, 'snap': -3, 'woodblock': -3,
        'gong': -12, 'heartbeat': -8}.items()}
KIT_DATA = {}
if KIT.exists() and script.get('sfx', 'kit') != 'synth':
    KIT_DATA = {s['id']: s for s in json.loads((KIT / 'sounds.json').read_text(encoding='utf-8'))['sounds']}
_kit_cache, _turn = {}, {}

# 2026-12-06 owner: editing sounds quieter and softer (chimes, harp). script.json "sfx_soft": true swaps the transition / tap /
# impact cues for trimmed Pixabay harp, bell, chime and paper sounds (insta-animation/sfx/pixabay), levelled by RMS and set
# about 13-18 dB under the voice. Heartbeat and the reveal riser stay from the default kit (heartbeat 6 dB quieter). Off by default.
SOFT_DIR = Path(__file__).resolve().parents[2] / 'sfx' / 'pixabay'
SOFT = {}   # sound id -> (file, length s)
if script.get('sfx_soft') and SOFT_DIR.exists():
    _S = {'harp-up': ('soft-harp-up', 1.8), 'harp-chimes': ('soft-harp-chimes', 1.8), 'windchimes': ('soft-windchimes', 1.6),
          'page': ('soft-page-turn', 1.0), 'bell': ('soft-bell-clear', 1.4), 'celestial-short': ('soft-chime-celestial', 1.4),
          'paper': ('soft-paper-land', 0.9), 'celestial': ('soft-chime-celestial', 3.5), 'angelic': ('soft-harp-angelic', 3.5)}
    SOFT = {k: (SOFT_DIR / f'{f}.mp3', d) for k, (f, d) in _S.items() if (SOFT_DIR / f'{f}.mp3').exists()}
    _hb = KIT_MAP.get('heartbeat')
    KIT_MAP = {'whoosh': (['harp-up', 'harp-chimes', 'windchimes'], -16), 'swish': (['page', 'harp-up', 'windchimes'], -18),
               'tap': (['bell', 'celestial-short'], -19), 'snap': (['bell'], -19), 'woodblock': (['celestial-short'], -19),
               'rustle': (['page'], -18), 'thud': (['paper'], -17), 'snip': (['page'], -19), 'gong': (['celestial', 'angelic'], -15)}
    if _hb: KIT_MAP['heartbeat'] = (_hb[0], _hb[1] - 6)
    KIT_NAME += ' + soft Pixabay cues'

def soft_clip(sid):
    """Trim a long Pixabay sound to its first strike: start just before the onset, keep 'length' s, fade out, RMS -20 dBFS."""
    f, d = SOFT[sid]; a = load_audio(f); mono = np.abs(a.mean(1))
    on = int(np.argmax(mono > 0.2 * mono.max())); s = max(0, on - int(0.02 * SR))
    x = a[s:s + int(d * SR)].copy(); fl = min(len(x), int(0.6 * d * SR))
    x[-fl:] *= np.linspace(1, 0, fl)[:, None] ** 2
    x[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))[:, None]
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * db(-20)

def kit_sound(typ):
    """(stereo samples, sync seconds, gain dB) for a cue type, or None to synthesize."""
    if typ not in KIT_MAP or not (KIT_DATA or SOFT): return None
    ids, g = KIT_MAP[typ]; k = _turn.get(typ, 0); _turn[typ] = k + 1
    sid = ids[k % len(ids)]
    if sid in SOFT:
        if sid not in _kit_cache: _kit_cache[sid] = soft_clip(sid)
        return _kit_cache[sid], 0.02, g
    if sid not in KIT_DATA: return None
    if sid not in _kit_cache: _kit_cache[sid] = load_audio(KIT / KIT_DATA[sid]['file'])
    return _kit_cache[sid], float(KIT_DATA[sid]['sync']['at']), g

def piano_note(k):
    """Soft felt-piano note in the key of the felt score (F major): replaces the bell 'chime'."""
    f = 440 * 2 ** (([72, 69, 77, 65][k % 4] - 69) / 12); d = 2.2; pt = tt(d)
    h = np.sin(2 * np.pi * f * pt) + 0.25 * np.sin(2 * np.pi * 2 * f * pt) * np.exp(-pt / 0.3)
    return lp(h * np.exp(-pt / 0.9) * np.minimum(1, pt / 0.02), 2500)

# thin the cues: one sound per moment, no clutter (owner feedback 2026-11-20: 25 cues in 34 s was noise)
cues = sorted(cj['cues'], key=lambda c: c['t'])
PRIO = {'notify': 0, 'heartbeat': 0, 'chime': 0, 'gong': 0, 'thud': 1, 'snip': 1, 'rustle': 2, 'tap': 3, 'snap': 3, 'woodblock': 3, 'swish': 4, 'whoosh': 4}
kept = []   # meaningful sounds first (heart, letting go, impacts), transition air last; nothing within 0.9 s of a kept sound
for c in sorted(cues, key=lambda c: (PRIO.get(c['type'], 3), -c.get('gain', 0.4), c['t'])):
    if all(abs(c['t'] - k['t']) >= 0.9 for k in kept): kept.append(c)
if ARC:  # keep the silence before the reveal clean: no cue inside it
    kept = [c for c in kept if not (ARC['reveal'] - ARC['drop'] - 0.1 <= c['t'] <= ARC['reveal'] + 0.3)]
kept.sort(key=lambda c: c['t'])
print(f'cues: {len(cues)} -> {len(kept)} after thinning' + (f' · samples: {KIT_NAME}' if KIT_DATA else ' · samples: synthesized'))
nchime = 0
for c in kept:
    typ = c['type']; ks = kit_sound(typ); sync = 0.0
    if ks is not None:
        x, sync, g = ks; x = x * db(g) * (c.get('gain', 0.45) / 0.45)
    else:
        if typ == 'chime': y = piano_note(nchime); nchime += 1; lvl = -22
        else:
            fn = FX.get(typ)
            if not fn: print('unknown cue type, skipped:', typ); continue
            y = fn(**({'d': c['dur']} if c.get('dur') else {})); lvl = LEVEL.get(typ, -14)
        y = lp(y, 5000) * db(lvl) * c.get('gain', 1.0) / (np.abs(y).max() + 1e-9) * 0.9
        pan = c.get('pan', 0.0); x = np.stack([y * (1 - max(0, pan)), y * (1 + min(0, pan))], 1)
    i = int((c['t'] - sync) * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: mix[i:i + n] += x[:n]

# 3b. Soft riser into the reveal silence (Earshot "softriser"; its peak lands where the silence starts)
if ARC and script.get('riser', True) and KIT_DATA:
    _sid = f"es-softriser-{int(script.get('riser_variant', 1))}"
    if _sid in KIT_DATA:
        x = load_audio(KIT / KIT_DATA[_sid]['file']) * db(float(script.get('riser_db', -12)))
        _end = ARC['reveal'] - ARC['drop']
        i = int((_end - float(KIT_DATA[_sid]['sync']['at'])) * SR); x = x[:max(0, int(_end * SR) - i)]
        if i < 0: x = x[-i:]; i = 0
        x[-min(len(x), int(0.04 * SR)):] *= np.linspace(1, 0, min(len(x), int(0.04 * SR)))[:, None]  # clean cut into the silence
        n = min(len(x), N - i)
        if n > 0: mix[i:i + n] += x[:n]; print(f'riser: {_sid} peaking at {_end:.2f} s')
    else:
        print('riser: no softriser in this kit, skipped')

# Align the complete recording, including its intro, to the last video frame.
if script.get('end_sound', script.get('series') == 'ni'):
    piano = load_audio(END_SOUND)
    if len(piano) > N:
        raise ValueError('The recording is longer than this reel')
    start = N - len(piano)
    mix[start:] += piano * db(-10)
    print(f'Owner piano {start/SR:.3f} to {N/SR:.3f} s from {END_SOUND}')

# 4. Master Limiter: Peak at -1 dBFS, LUFS friendly
mix = np.tanh(mix * 1.15) / 1.15
mix *= db(-1) / (np.abs(mix).max() + 1e-9)

wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO'} · music: {mus} · {len(kept)} cues")
