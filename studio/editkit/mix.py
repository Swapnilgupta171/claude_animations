# Final audio mix: dialogue + ducked music bed + SFX, then loudness to target with a true-peak ceiling.
# Usage: python mix.py mix.json
# mix.json = {"dialogue": "stems/dialogue.wav", "music": "stems/music.wav" | null, "out": "stems/mix.wav", "duration": 125.5,
#   "lufs": -15, "tp": -1.5, "music_db": -9, "duck_db": 6,
#   "kit": "D:/.../sfx/wyzowl", "sfx": [{"id": "whoosh-fast-hard", "t": 16.2, "db": -4, "why": "whip into Hayley"}],
#   "music_gain": [[t0, t1, db], ...] }   # extra music level per range (e.g. drop to silence for a punchline)
# SFX times are the moment the sound should meet; the kit's sync point is subtracted automatically. "until": cut the sound dead there.
import json, os, subprocess, sys, numpy as np
SR = 48000
def load(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def save(path, a):
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s24le', path], stdin=subprocess.PIPE)
    p.stdin.write(a.astype(np.float32).tobytes()); p.stdin.close(); p.wait()
def lufs(path):
    out = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = out[out.rfind('Summary:'):]; I = float(tail.split('I:')[1].split('LUFS')[0]); tp = float(tail.split('Peak:')[1].split('dBFS')[0]); return I, tp
def env(x, att=.03, rel=.35):
    # RMS follower of the dialogue, 20 ms blocks, then attack/release smoothing
    blk = int(.02 * SR); m = np.sqrt(np.mean((x[: len(x) // blk * blk].mean(1).reshape(-1, blk)) ** 2, axis=1) + 1e-12)
    a_at, a_rel = np.exp(-.02 / att), np.exp(-.02 / rel); e = np.zeros_like(m); s = 0.0
    for i, v in enumerate(m): s = a_at * s + (1 - a_at) * v if v > s else a_rel * s + (1 - a_rel) * v; e[i] = s
    return np.repeat(e, blk)
def main():
    cfg = json.load(open(sys.argv[1])); base = os.path.dirname(os.path.abspath(sys.argv[1])); P = lambda p: p if os.path.isabs(p) else os.path.join(base, p)
    n = int(cfg['duration'] * SR); dlg = load(P(cfg['dialogue']))[:n]; dlg = np.pad(dlg, ((0, n - len(dlg)), (0, 0)))
    mix = dlg.copy(); report = []
    if cfg.get('music'):
        mu = load(P(cfg['music']))[:n]; mu = np.pad(mu, ((0, n - len(mu)), (0, 0)))
        # music level: set the bed so its loud parts sit music_db below the dialogue
        d_rms = np.sqrt(np.mean(dlg[np.abs(dlg).max(1) > .01] ** 2)); m_rms = np.sqrt(np.mean(mu[np.abs(mu).max(1) > .01] ** 2)) + 1e-9
        g = d_rms / m_rms * 10 ** (cfg.get('music_db', -9) / 20)
        e = env(dlg); e = np.pad(e, (0, max(0, n - len(e))))[:n]; on = np.clip(e / (np.percentile(e[e > 1e-4], 50) + 1e-9), 0, 1)
        gain = g * 10 ** (-cfg.get('duck_db', 6) * on / 20)
        for t0, t1, db in cfg.get('music_gain', []): gain[int(t0 * SR):int(t1 * SR)] *= 10 ** (db / 20)
        mix += mu * gain[:, None]
    kit = cfg['kit']; meta = {s['id']: s for s in json.load(open(os.path.join(kit, 'sounds.json')))['sounds']}
    for c in cfg.get('sfx', []):
        s = meta[c['id']]; a = load(os.path.join(kit, s['file'])) * 10 ** (c.get('db', 0) / 20)
        st = int((c['t'] - s['sync']['at']) * SR)
        if c.get('until'):   # cut the sound dead at this time (8 ms fade), e.g. a riser that stops into silence
            keep = max(0, int(c['until'] * SR) - st); a = a[:keep].copy(); f = min(len(a), int(.008 * SR))
            if f: a[-f:] *= np.linspace(1, 0, f)[:, None]
        if st < 0: a = a[-st:]; st = 0
        e = min(n, st + len(a)); mix[st:e] += a[: e - st]; report.append(f"{c['t']:7.2f}  {c['id']:<32} {c.get('db', 0):+5.1f} dB  {c.get('why', '')}")
    tmp = P(cfg['out']).replace('.wav', '_pre.wav'); save(tmp, mix)
    I, tp = lufs(tmp); target, ceil = cfg.get('lufs', -15), cfg.get('tp', -1.5)
    gain = 10 ** ((target - I) / 20); y = mix * gain
    # true-peak-safe limiter: 4x oversampled peak detection, 1.5 ms lookahead, 80 ms release
    lim = 10 ** ((ceil - .3) / 20); up = 4
    pk = np.abs(y).max(1)
    for ch in range(2):   # oversample each channel by FFT zero-padding to catch inter-sample peaks
        X = np.fft.rfft(y[:, ch]); Y = np.zeros(len(y) * up // 2 + 1, complex); Y[: len(X)] = X
        pk = np.maximum(pk, np.abs(np.fft.irfft(Y, len(y) * up) * up).reshape(-1, up).max(1)); del X, Y
    need = np.minimum(1, lim / np.maximum(pk, 1e-9)); w = 1
    while w < int(.0015 * SR): need = np.minimum(need, np.roll(need, -w)); w *= 2   # lookahead (window of ~2.7 ms)
    g = np.empty_like(need); s = 1.0; rel = np.exp(-1 / (.08 * SR))
    for i, v in enumerate(need): s = v if v < s else rel * s + (1 - rel) * v; g[i] = s
    y = y * g[:, None]; save(P(cfg['out']), y); os.remove(tmp)
    I2, tp2 = lufs(P(cfg['out']))
    rep = P(cfg['out']).replace('.wav', '_report.txt')
    # where the limiter worked hardest (each second with more than 2 dB reduction), so a loud SFX can be found and turned down
    gs = 20 * np.log10(g[: len(g) // SR * SR].reshape(-1, SR).min(1)); hard = [f"  {i:4d}-{i + 1:<4d} s  {v:5.1f} dB" for i, v in enumerate(gs) if v < -2]
    open(rep, 'w', encoding='utf-8').write(f"loudness {I2:.1f} LUFS, true peak {tp2:.1f} dBTP, limiter max reduction {20 * np.log10(g.min()):.1f} dB\n"
        + ('limiter over 2 dB at:\n' + '\n'.join(hard) + '\n' if hard else '') + '\n' + '\n'.join(report) + '\n')
    print(f'mix {I2:.1f} LUFS, true peak {tp2:.1f} dBTP, limiter max {20 * np.log10(g.min()):.1f} dB ->', P(cfg['out']))
if __name__ == '__main__': main()
