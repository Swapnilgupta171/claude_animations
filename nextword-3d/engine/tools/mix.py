"""Generic sound-mix renderer. Usage (from nextword-3d\\):
    python -I engine/tools/mix.py <sound.json> <out.wav>
See MIX_README.md. 48 kHz stereo float pipeline, numpy only (scipy is not installed on this machine,
so Butterworth filters are applied as zero-phase FFT magnitude responses)."""
import json, os, re, shutil, subprocess, sys
import numpy as np

SR = 48000
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LIB_L = "D:/ytvideos/assets/sound-library/"
LIB_W = "D:/cluade-animations/studio/sfx/wyzowl/"
SFX_DIR = os.path.join(ROOT, "sfx")
CONT_REF_DB = -10.0   # RMS (dBFS) of a continuous bed whose json level is 0 dB; json levels are relative to this
FADE_IN, FADE_OUT = 0.030, 0.120


def db(x): return 10 ** (x / 20.0)
def tn(t): return int(round(t * SR))


# ---------------------------------------------------------------- io
def run(cmd, **kw):
    return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, **kw)


def decode(path):
    r = run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"])
    if r.returncode: raise RuntimeError("ffmpeg decode failed: %s\n%s" % (path, r.stderr.decode()))
    return np.frombuffer(r.stdout, dtype="<f4").reshape(-1, 2).astype(np.float64)


def write_wav(path, x, codec="pcm_f32le"):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    r = run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
             "-c:a", codec, path], input=x.astype("<f4").tobytes())
    if r.returncode: raise RuntimeError(r.stderr.decode())


sources_logged = set()


def copy_in(src, rel):
    dst = os.path.join(SFX_DIR, rel)
    if not os.path.exists(dst):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)
    if rel not in sources_logged:
        sources_logged.add(rel)
        with open(os.path.join(SFX_DIR, "SOURCES.txt"), "a", encoding="utf-8") as f:
            f.write("%s  <-  %s\n" % (rel, src))
    return dst


def resolve(spec, pick=None):
    """'L:sfx/x.mp3' / 'W:cat/name' / 'W:impacts'+pick -> local copy under sfx/."""
    spec = spec.strip().split(" (")[0].strip()
    root, rel = spec[:2], spec[2:]
    if root == "L:":
        return copy_in(LIB_L + rel, "L/" + rel)
    if root == "W:":
        base = LIB_W + "sounds/"
        if pick: rel = rel.rstrip("/") + "/" + pick
        cat, _, name = rel.partition("/")
        cats = os.listdir(base)
        catdir = cat if cat in cats else next((c for c in cats if c.startswith(cat) or cat.startswith(c.split("-")[0])), cat)
        if "/" not in rel: raise RuntimeError("W: spec needs a name: " + spec)
        name = name.rsplit(".", 1)[0]
        return copy_in(base + catdir + "/" + name + ".wav", "W/%s/%s.wav" % (catdir, name))
    raise RuntimeError("bad file spec " + spec)


# ---------------------------------------------------------------- dsp
def fft_filter(x, kind, fc, order=4):
    """Zero-phase Butterworth-magnitude filter. kind lp|hp|bp (fc scalar or (lo,hi))."""
    n = x.shape[0]
    X = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(n, 1.0 / SR); f[0] = 1e-6
    if kind == "lp": H = 1 / np.sqrt(1 + (f / fc) ** (2 * order))
    elif kind == "hp": H = 1 / np.sqrt(1 + (fc / f) ** (2 * order))
    else:
        H = (1 / np.sqrt(1 + (f / fc[1]) ** (2 * order))) / np.sqrt(1 + (fc[0] / f) ** (2 * order))
    if x.ndim == 2: H = H[:, None]
    return np.fft.irfft(X * H, n=n, axis=0)


def smooth(m, sec):
    k = max(1, tn(sec))
    c = np.cumsum(np.concatenate([np.zeros(k), m, np.full(k, m[-1] if len(m) else 0)]))
    return ((c[2 * k:] - c[:-2 * k]) / (2 * k))[:len(m)]


def rms(x): return float(np.sqrt(np.mean(x ** 2)) + 1e-12)


def norm_rms(x, level_db=CONT_REF_DB): return x * (db(level_db) / rms(x))


def norm_peak(x): return x / (np.max(np.abs(x)) + 1e-12)


def fade(x, fi=FADE_IN, fo=FADE_OUT):
    n = len(x); fi, fo = min(tn(fi), n // 2), min(tn(fo), n // 2)
    if fi: x[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fo: x[n - fo:] *= np.linspace(1, 0, fo)[:, None]
    return x


def resample_speed(x, speed):
    """speed>1 = higher pitch, shorter."""
    n = int(len(x) / speed)
    pos = np.arange(n) * speed
    i = np.arange(len(x))
    return np.stack([np.interp(pos, i, x[:, c]) for c in range(2)], 1)


def vary_speed(x, speeds):
    """speeds: per-output-sample rate array."""
    pos = np.concatenate([[0], np.cumsum(speeds)[:-1]])
    pos = np.minimum(pos, len(x) - 1)
    i = np.arange(len(x))
    return np.stack([np.interp(pos, i, x[:, c]) for c in range(2)], 1)


def loop_to(x, n, xf=0.06):
    if len(x) >= n: return x[:n].copy()
    k = min(tn(xf), len(x) // 4)
    out = x.copy()
    w = np.linspace(0, 1, k)[:, None]
    while len(out) < n:
        a, b = out[-k:], x[:k]
        out = np.concatenate([out[:-k], a * np.sqrt(1 - w) + b * np.sqrt(w), x[k:]])
    return out[:n]


def pan_apply(x, pan):
    if not pan: return x
    m = x.mean(1)
    th = (pan + 1) * np.pi / 4
    return np.stack([m * np.cos(th) * 1.414, m * np.sin(th) * 1.414], 1)


def kf(points, t):
    p = np.array(points, float)
    return np.interp(t, p[:, 0], p[:, 1])


def add(bus, t, x):
    s = tn(t)
    if s >= len(bus) or s + len(x) <= 0: return
    a, b = max(0, -s), min(len(x), len(bus) - s)
    bus[s + a:s + b] += x[a:b]


def window_mask(n, wins, ramp=0.03):
    """1 outside wins, 0 inside (smooth edges)."""
    m = np.ones(n)
    k = tn(ramp)
    for a, b in wins:
        ia, ib = tn(a), tn(b)
        m[max(0, ia - k):ia] = np.minimum(m[max(0, ia - k):ia], np.linspace(1, 0, ia - max(0, ia - k), endpoint=False))
        m[ia:ib] = 0
        e = min(n, ib + k)
        m[ib:e] = np.minimum(m[ib:e], np.linspace(0, 1, e - ib, endpoint=False))
    return m


# ---------------------------------------------------------------- spec helpers
class Spec:
    def __init__(self, js):
        self.js = js
        self.dur = js["duration"]
        self.n = tn(self.dur)
        self.t = np.arange(self.n) / SR
        self.inten = kf(js["intensity"], self.t)
        self.persp = js["perspective"]
        self.beds = js.get("beds", {})
        self.cues = js.get("cues", [])
        self.silence = [tuple(w) for w in js.get("silence", [])]
        self.gap = None
        self.only = []   # (t, text) "only X remain" notes
        for c in self.cues:
            note = c.get("note", "")
            if "FALSE RELIEF" in note:
                m = re.search(r"until (\d+(?:\.\d+)?)", note)
                if m and not js.get("silence"): self.silence.append((c["t"], float(m.group(1))))
            if "SILENCE GAP" in note:
                m = re.search(r"(\d+(?:\.\d+)?) s", note); d = float(m.group(1)) if m else 0.23
                g = re.search(r"(-\d+) dB", note)
                self.gap = (c["t"], c["t"] + d, float(g.group(1)) if g else -30)
            if note.lower().startswith("only") or " only the voice" in note.lower():
                self.only.append((c["t"], note.lower()))

    def persp_mask(self, names):
        """0..1 mask (smoothed) of times where perspective in names."""
        m = np.zeros(self.n)
        p = self.persp
        for i, (t0, nm) in enumerate(p):
            t1 = p[i + 1][0] if i + 1 < len(p) else self.dur + 1
            if nm in names: m[tn(t0):tn(t1)] = 1
        return smooth(m, 0.15)

    def persp_names(self):
        return sorted({nm for _, nm in self.persp})


PERSP_BED = {  # name: (engine level dB, lowpass Hz, roar multiplier)
    "interior": (-18, 900, 0.6), "dashcam": (-20, 1500, 0.6),
    "exterior_front": (-16, 6000, 1.8), "exterior_flank": (-16, 6000, 1.8), "exterior_side": (-16, 6000, 1.8),
    "exterior_wide": (-22, 6000, 1.5),
}
WIND_DB = lambda nm: -24 if nm.startswith("exterior") else -30


# ---------------------------------------------------------------- beds
def brown(n, rng):
    x = np.cumsum(rng.standard_normal(n)); x = fft_filter(x, "hp", 20, 2)
    return x


def make_engine(S, rng):
    js = S.beds.get("engine", {})
    mph = kf(js.get("mph", [[0, 52], [S.dur, 52]]), S.t)
    f0 = 38 + (mph - 40) / 15.0 * 17          # 38 Hz @40 mph .. 55 Hz @55 mph
    f0 = np.clip(f0, 28, 70)
    # decel window: thin harmonics (and extra ~10 % pitch sag so the fall reads as foot-off)
    thin = np.ones(S.n)
    m = re.search(r"(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)", js.get("decel", ""))
    if m:
        a, b = float(m.group(1)), float(m.group(2))
        w = np.zeros(S.n); w[tn(a):tn(b)] = 1; w = smooth(w, 0.2)
        thin = 1 - 0.4 * w
        f0 = f0 * (1 - 0.0 * w)
    phase = 2 * np.pi * np.cumsum(f0) / SR
    wob = 1 + 0.06 * np.sin(2 * np.pi * 7.0 * S.t) + 0.03 * np.sin(2 * np.pi * 2.3 * S.t)
    e = np.zeros(S.n)
    for k, a in [(1, 1.0), (2, 0.7), (3, 0.5), (4, 0.3), (5, 0.18), (6, 0.1)]:
        e += a * np.sin(k * phase + k * 0.7) * (thin if k > 1 else 1)
    # saw-ish growl from the same phase
    e += 0.25 * (2 * ((phase / (2 * np.pi)) % 1) - 1)
    e *= wob
    e += 0.05 * fft_filter(rng.standard_normal(S.n), "lp", 200, 2)
    e = fft_filter(e, "lp", 800, 2)
    e = np.stack([e, e], 1)
    road = np.stack([fft_filter(brown(S.n, rng), "bp", (80, 400), 2) for _ in range(2)], 1)
    road *= (0.35 + 0.65 * np.clip(mph / 55.0, 0, 1.2))[:, None]
    return norm_rms(e, -6), norm_rms(road, -9)


def build_bed_engine(S, rng):
    eng, road = make_engine(S, rng)
    out = np.zeros((S.n, 2))
    names = S.persp_names()
    # "engine (-24 dB)" override in a late note
    late = None
    for t, txt in S.only:
        m = re.search(r"engine \((-?\d+) dB\)", txt)
        if m: late = (t, float(m.group(1)))
    for nm in names:
        lvl, lp, rm = PERSP_BED.get(nm, PERSP_BED["dashcam"])
        mix = fft_filter(eng + road * rm, "lp", lp, 4)
        mask = S.persp_mask([nm])
        g = db(lvl) * np.ones(S.n)
        if late:
            ramp = np.zeros(S.n); ramp[tn(late[0]):] = 1; ramp = smooth(ramp, 0.4)
            g = g * (1 - ramp) + db(late[1]) * ramp
        out += mix * (mask * g)[:, None]
    # engine weaker than road? normalise overall so json dB reads as RMS-ish level
    return out * db(CONT_REF_DB - 2)


def build_wind(S, rng):
    js = S.beds.get("wind")
    if not js or not js.get("file"): return np.zeros((S.n, 2))
    w = norm_rms(loop_to(decode(resolve(js["file"])), S.n, 1.5), 0)
    out = np.zeros((S.n, 2))
    for nm in S.persp_names():
        out += w * (S.persp_mask([nm]) * db(WIND_DB(nm)))[:, None]
    out *= db(3.0 * S.inten)[:, None]
    return out * db(CONT_REF_DB)


def build_music(S, voice_duck):
    js = S.beds.get("music")
    if not js or not js.get("file"): return np.zeros((S.n, 2))
    x = norm_rms(loop_to(decode(resolve(js["file"])), S.n, 2.0), 0)
    text = js.get("what", "")
    lo, hi = -32.0, -22.0
    m = re.search(r"Starts (-?\d+) dB.*?to (-?\d+) dB at (\d+(?:\.\d+)?)", text)
    full = float(m.group(3)) if m else 0.75
    if m: lo, hi = float(m.group(1)), float(m.group(2))
    lvl = lo + (hi - lo) * np.clip(S.inten / full, 0, 1)
    # windows: hard out / back in notes in the text, else whole clip
    outs = [float(v) for v in re.findall(r"[Hh]ard OUT at (\d+(?:\.\d+)?)", text)]
    back = re.search(r"back in at (\d+(?:\.\d+)?) low", text)
    out2 = re.search(r"OUT again (\d+(?:\.\d+)?)", text)
    back2 = re.search(r"back at (\d+(?:\.\d+)?) at (-?\d+) dB", text)
    fo = re.search(r"fades out over (\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)", text)
    gain = np.ones(S.n)
    def seg(a, b, ramp_in=0.04, ramp_out=0.04):
        m_ = np.zeros(S.n); m_[tn(a):tn(b)] = 1
        return smooth(m_, 0.02) if False else m_
    g = np.zeros(S.n)
    t_end = float(fo.group(2)) if fo else S.dur
    o1 = outs[0] if outs else S.dur
    g[:tn(o1)] = 1
    pre = np.ones(S.n); pre[:tn(1.5)] = np.linspace(0, 1, tn(1.5))
    g[:tn(o1)] *= pre[:tn(o1)]
    L = lvl.copy()
    if back and out2:
        a, b = float(back.group(1)), float(out2.group(1))
        seg_ = np.zeros(S.n); seg_[tn(a):tn(b)] = 1
        rin = np.ones(S.n); rin[tn(a):tn(a) + tn(1.0)] = np.linspace(0, 1, tn(1.0))
        g += seg_ * rin
        L = np.where((S.t >= a) & (S.t < b), lvl - 4.0, L)
    if back2:
        a, lv = float(back2.group(1)), float(back2.group(2))
        seg_ = np.zeros(S.n); seg_[tn(a):tn(t_end)] = 1
        rin = np.ones(S.n); rin[tn(a):tn(a) + tn(0.6)] = np.linspace(0, 1, tn(0.6))
        if fo:
            fa, fb = float(fo.group(1)), float(fo.group(2))
            rin[tn(fa):tn(fb)] *= np.linspace(1, 0, tn(fb) - tn(fa))
        g += seg_ * rin
        L = np.where(S.t >= a, lv, L)
    for a, b in [(outs[0], outs[0])] if False else []: pass
    # sharp edges: 40 ms smoothing on the hard cuts only
    g = smooth(np.clip(g, 0, 1), 0.02)
    return x * (g * db(L) * voice_duck * window_mask(S.n, S.silence + ([(S.gap[0], S.gap[1])] if S.gap else []), 0.04))[:, None] * db(CONT_REF_DB + 8)


def build_drone(S, rng):
    js = S.beds.get("drone")
    if not js: return np.zeros((S.n, 2))
    f = 40 + 20 * S.inten
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) + 0.5 * np.sin(2 * ph + 1.0)
    # slow rising sine within each active window (windows split by the silence list)
    edges = [0.0] + [v for w in S.silence for v in w] + [S.dur]
    segs = [(edges[i], edges[i + 1]) for i in range(0, len(edges) - 1, 2)]
    if S.gap: segs = [(a, b) if not (a < S.gap[0] < b) else (a, S.gap[0]) for a, b in segs] + [(S.gap[1], S.dur)] if False else segs
    ris = np.zeros(S.n)
    for a, b in segs:
        i0, i1 = tn(a), tn(min(b, S.dur))
        if i1 - i0 < 10: continue
        fr = np.linspace(90, 320, i1 - i0)
        ris[i0:i1] = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.linspace(0.15, 0.5, i1 - i0)
    x = norm_rms(sub + ris * 1.0, 0)
    lvl = -34 + 14 * S.inten
    wins = list(S.silence)
    if S.gap: wins.append((S.gap[0], S.gap[1]))
    for t, txt in S.only:
        if "drone" not in txt: wins.append((t, S.dur))
    m = window_mask(S.n, wins, 0.03)
    return np.stack([x, x], 1) * (db(lvl) * m * db(CONT_REF_DB))[:, None]


# ---------------------------------------------------------------- synth cues
def synth_cue(c, S):
    s = c["synth"].lower()
    t0 = c["t"]
    nums = lambda p: [float(v) for v in re.findall(p, s)]
    out = None
    if "riser" in s:
        m = re.search(r"(\d+)\s*->\s*(\d+) hz", s)
        f0, f1 = (float(m.group(1)), float(m.group(2))) if m else (200, 900)
        end = re.search(r"ends at (\d+(?:\.\d+)?)", s)
        d = float(re.search(r"(\d+(?:\.\d+)?) s", s).group(1)) if re.search(r"(\d+(?:\.\d+)?) s", s) else 1.0
        if end: d = min(d, float(end.group(1)) - t0)
        n = tn(d); tt = np.linspace(0, 1, n)
        fr = f0 * (f1 / f0) ** tt
        sine = np.sin(2 * np.pi * np.cumsum(fr) / SR)
        rng = np.random.default_rng(5)
        nz = fft_filter(rng.standard_normal(n), "hp", 1500, 2)
        env = tt ** 1.7
        x = (sine * 0.8 + nz * 0.5 * env) * env
        out = np.stack([x, x], 1); out = fade(out, 0.05, 0.01)
    else:
        m = re.search(r"(\d+(?:\.\d+)?) khz", s)
        f = float(m.group(1)) * 1000 if m else 1500
        if "blip" in s:
            cnt = int(re.match(r".*?(\d+)\s+(?:short )?blip", s).group(1))
            gap = float(re.search(r"(\d+) ms apart", s).group(1)) / 1000
            blen = min(0.04, gap * 0.6)
        else:
            cnt = int(re.search(r"x(\d+)", s).group(1)) if re.search(r"x(\d+)", s) else 1
            blen = float(re.search(r"khz\s*(\d+) ms", s).group(1)) / 1000 if re.search(r"khz\s*(\d+) ms", s) else 0.08
            gap = blen * 2.5
        n = tn(blen); tt = np.arange(n) / SR
        one = np.sin(2 * np.pi * f * tt) * np.minimum(1, np.minimum(tt / 0.003, (blen - tt) / 0.006))
        out = np.zeros((tn(gap * (cnt - 1)) + n, 2))
        for i in range(cnt): out[tn(gap * i):tn(gap * i) + n] += one[:, None]
    return out


# ---------------------------------------------------------------- cues
def jumpscare(c):
    layers = []
    for spec in c["jumpscare"]:
        path = resolve(spec); low = spec.lower()
        x = decode(path)
        if "tire-screech" in low:
            x = x[:tn(0.6)]
            x = resample_speed(x, 1.4)
            tail = x[len(x) // 2:][::-1]
            x = np.concatenate([x, tail]); x = fade(x, 0.005, 0.15)
            g = -2
        elif "glitch" in low: g = -6
        elif "metal" in low: g = -3
        else: g = 0
        layers.append(norm_peak(x) * db(g))
    n = max(len(l) for l in layers)
    mix = np.zeros((n, 2))
    for l in layers: mix[:len(l)] += l
    return norm_peak(mix)


def perspective_lp(S, x, t0, what):
    """'muffled in dashcam (LP 1.5 kHz)': low-pass in dashcam/interior sections, crossfaded."""
    m = re.search(r"muffled in (\w+).*?LP (\d+(?:\.\d+)?) kHz", what)
    if not m: return x
    fc = float(m.group(2)) * 1000
    names = [m.group(1)] + (["interior"] if m.group(1) == "dashcam" else [])
    mask = S.persp_mask(names)[tn(t0):tn(t0) + len(x)]
    if len(mask) < len(x): mask = np.pad(mask, (0, len(x) - len(mask)))
    lp = fft_filter(x, "lp", fc, 4)
    lp2 = fft_filter(x, "lp", 900, 4)
    inter = S.persp_mask(["interior"])[tn(t0):tn(t0) + len(x)]
    if len(inter) < len(x): inter = np.pad(inter, (0, len(x) - len(inter)))
    return x * (1 - mask)[:, None] + (lp * (1 - inter)[:, None] + lp2 * inter[:, None]) * mask[:, None]


def render_cue(c, S):
    t0 = c["t"]; what = c.get("what", "")
    gdb = c.get("gain_db", -12)
    if "jumpscare" in c:
        x = jumpscare(c)
        return x * db(gdb), t0
    if "synth" in c:
        x = synth_cue(c, S)
        return fade(x * db(gdb), 0.002, 0.01), t0
    if "file" not in c: return None, t0
    x = decode(resolve(c["file"], c.get("pick")))
    x = norm_peak(x)
    m = re.search(r"[Pp]itch up (\d+(?:\.\d+)?) ?%", what)
    sp = 1 + float(m.group(1)) / 100 if m else c.get("pitch", 1.0)
    if sp != 1: x = resample_speed(x, sp)
    end = c.get("loop_until", c.get("until"))
    if end is not None:
        n = tn(end - t0)
        x = loop_to(x, n)
    if "slowing" in what:
        n = len(x); sp_arr = np.linspace(1.0, 0.72, n)
        base = loop_to(decode(resolve(c["file"])), int(n * 1.2) + 10)
        x = norm_peak(vary_speed(base, sp_arr))
    if "high-passed copy" in what:
        k = fft_filter(x[:tn(0.09)].copy(), "hp", 2500, 4)
        x = x.copy(); x[:len(k)] += norm_peak(k) * 0.7
    x = perspective_lp(S, x, t0, what)
    # level boosts: "+2 dB at 17.44 (..) and 22.38 (..)"
    env = np.ones(len(x))
    for bm in re.finditer(r"\+(\d+(?:\.\d+)?) dB at (\d+(?:\.\d+)?)(?:[^,.]*? and (\d+(?:\.\d+)?))?", what):
        for tb in [bm.group(2), bm.group(3)]:
            if tb:
                i = tn(float(tb) - t0)
                if 0 <= i < len(env): env[i:] *= db(float(bm.group(1)))
    env = smooth(env, 0.05)
    x = x * env[:, None]
    x = pan_apply(x, c.get("pan", 0))
    x = x * db(gdb)
    if x.shape[0] > tn(0.2): x = fade(x)
    return x, t0


def voice_duck_gain(voice, thr_db=-45.0, depth=6.0, att=0.080, rel=0.300):
    mono = np.abs(voice).max(1)
    hop = SR // 1000
    env = np.sqrt(np.convolve((mono[:len(mono) // hop * hop].reshape(-1, hop) ** 2).mean(1), np.ones(20) / 20, "same"))
    active = (20 * np.log10(env + 1e-9) > thr_db).astype(float)
    g = np.zeros(len(active)); cur = 0.0
    ka, kr = np.exp(-1 / (att * 1000)), np.exp(-1 / (rel * 1000))
    for i, a in enumerate(active):
        k = ka if a > cur else kr
        cur = k * cur + (1 - k) * a
        g[i] = cur
    t_ctrl = (np.arange(len(g)) + 0.5) * hop
    full = np.interp(np.arange(len(voice)), t_ctrl, g)
    return db(-depth * full)


# ---------------------------------------------------------------- main
def measure(path):
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"])
    txt = r.stderr.decode(errors="ignore")
    i = float(re.findall(r"I:\s+(-?\d+(?:\.\d+)?) LUFS", txt)[-1])
    p = re.findall(r"Peak:\s+(-?\d+(?:\.\d+)?) dBFS", txt)
    return i, float(p[-1]) if p else None


def master(pre, out, target):
    tmp = out + ".pre.wav"
    write_wav(tmp, pre)
    f = "loudnorm=I=%g:TP=-1:LRA=11:print_format=json" % target
    r = run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", f, "-f", "null", "-"])
    j = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr.decode(errors="ignore"), re.S).group(0))
    f2 = ("loudnorm=I=%g:TP=-1:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true"
          ":print_format=summary" % (target, j["input_i"], j["input_tp"], j["input_lra"], j["input_thresh"], j["target_offset"]))
    r = run(["ffmpeg", "-y", "-hide_banner", "-i", tmp, "-af", f2 + ",aresample=%d" % SR, "-ar", str(SR), "-ac", "2",
             "-c:a", "pcm_s16le", out])
    i, p = measure(out)
    # fallback / trim: if loudnorm could not hit the target (dynamic mode or TP-limited), gain + alimiter, iterate
    for _ in range(4):
        if abs(i - target) <= 0.2 and (p is None or p <= -0.9): break
        gain = target - i
        af = "volume=%gdB,alimiter=limit=%g:attack=3:release=60:level=disabled" % (gain, db(-1.3))
        src = tmp if _ == 0 else out + ".it.wav"
        r = run(["ffmpeg", "-y", "-hide_banner", "-i", src, "-af", af, "-ar", str(SR), "-c:a", "pcm_s16le", out + ".next.wav"])
        os.replace(out + ".next.wav", out)
        shutil.copy(out, out + ".it.wav")
        i, p = measure(out)
        if abs(i - target) > 0.2 and _ >= 0:
            # limiter ate loudness; lift pre-limit gain and retry
            pass
    for e in (".pre.wav", ".it.wav"):
        if os.path.exists(out + e): os.remove(out + e)
    return i, p


def main():
    js_path, out = sys.argv[1], sys.argv[2]
    js = json.load(open(js_path, encoding="utf-8"))
    S = Spec(js)
    os.makedirs(SFX_DIR, exist_ok=True)
    for f, rel in [(LIB_L + "CREDITS.txt", "CREDITS.txt"), (LIB_W + "LICENSE", "WYZOWL-LICENSE.txt")]:
        if os.path.exists(f) and not os.path.exists(os.path.join(SFX_DIR, rel)): shutil.copy2(f, os.path.join(SFX_DIR, rel))
    note = os.path.join(SFX_DIR, "CREDITS-NOTE.txt")
    if not os.path.exists(note):
        open(note, "w").write("Files in sfx/L come from D:/ytvideos/assets/sound-library (see CREDITS.txt, copied from there).\n"
                              "Files in sfx/W come from D:/cluade-animations/studio/sfx/wyzowl (CC0, see WYZOWL-LICENSE.txt).\n"
                              "SOURCES.txt lists every copied file and its original path.\n")
    rng = np.random.default_rng(1234)

    # voice
    vp = os.path.join(ROOT, js["voice"])
    if not os.path.exists(vp): vp = os.path.join(ROOT, "engine", "public", "S28", "narration.wav")
    v = decode(vp)
    voice = np.zeros((S.n, 2)); voice[:min(S.n, len(v))] = v[:S.n]
    duck = voice_duck_gain(voice)

    engine = build_bed_engine(S, rng)
    wind = build_wind(S, rng)
    music = build_music(S, duck)
    drone = build_drone(S, rng)

    # cues
    sfx = np.zeros((S.n, 2))
    cutoffs = S.silence
    for c in S.cues:
        x, t0 = render_cue(c, S)
        if x is None: continue
        for a, b in cutoffs:   # cue starting before a false-relief window is cut at a
            if t0 < a and t0 + len(x) / SR > a:
                x = fade(x[:tn(a - t0)].copy(), 0.0, 0.03)
        add(sfx, t0, x)
    # false-relief windows are hard silences for everything but engine/wind/voice
    if cutoffs:
        sfx *= window_mask(S.n, cutoffs, 0.03)[:, None]
    bus_beds = engine + wind
    # silence gap before the jumpscare: all non-voice material ducks
    if S.gap:
        a, b, d = S.gap
        gm = np.ones(S.n); gm[tn(a):tn(b)] = db(d)
        gm = smooth(gm, 0.004)
        for arr in (engine, wind, music, drone, sfx): arr *= gm[:, None]
        # keep the riser from fading in the gap too early: nothing else to do
    # stems
    base = os.path.splitext(out)[0]
    stems = {"voice": voice, "beds": engine + wind, "music": music, "drone": drone, "sfx": sfx}
    for k, x in stems.items(): write_wav("%s_stem_%s.wav" % (base, k), x)
    pre = voice + engine + wind + music + drone + sfx
    i, p = master(pre, out, js.get("master_lufs", -14))
    print("integrated %.2f LUFS, peak %.2f dBFS (sample) -> %s" % (i, p if p is not None else float("nan"), out))


if __name__ == "__main__":
    main()
