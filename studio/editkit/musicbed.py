# Original music bed, synthesised in code (no samples, no licence needed). Usage: python musicbed.py plan.json out.wav
# plan.json = {"duration": 125.5, "bpm": 96, "sections": [{"style": "tense"|"soft", "start": 0, "end": 61.1, "fade_in": .3, "fade_out": 0}]}
#   tense: sub drone, a pulsing muted bass on eighths, a heartbeat kick, ticking hats, a dissonant high pad that swells.
#   soft:  a warm, slow pad with a gentle sub. No rhythm.
#   pluck: playful pizzicato in C major (C, Am, F, G), a bouncing bass, a woodblock on 2 and 4, a soft shaker. For light,
#          "look at this" showcase moments (added in Skims v3 for the plinths).
#   drive: four-on-the-floor + offbeat bass + 16th hats for explainer stretches (Skims loop 1). A section may set its own "bpm".
#   Any section may set "tapestop": seconds at its end that slow to a stop (a deflating cut).
# Each section is cut hard at its end unless fade_out is set, so the music can stop dead on a punchline.
import json, sys, numpy as np
SR = 48000
rng = np.random.default_rng(11)
def lp(x, fc, passes=2):
    # fast FFT low-pass (brick-ish, smoothed) for long buffers
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / fc) ** (2 * passes)); return np.fft.irfft(X, len(x))
def hp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 - 1 / (1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))
def saw(freq, t): return 2 * ((t * freq) % 1) - 1
def note(m): return 440 * 2 ** ((m - 69) / 12)

def tense(dur, bpm):
    n = int(dur * SR); t = np.arange(n) / SR; beat = 60 / bpm; out = np.zeros(n)
    # sub drone D1 + A1, slowly breathing
    out += .32 * np.sin(2 * np.pi * note(26) * t) * (.8 + .2 * np.sin(2 * np.pi * t / 7))
    out += .12 * np.sin(2 * np.pi * note(33) * t)
    # pulsing bass: D2 eighths, filtered saw, accent on the beat
    bass = np.zeros(n); e8 = beat / 2
    for k in range(int(dur / e8) + 1):
        s = int(k * e8 * SR); L = int(.22 * SR);
        if s >= n: break
        seg = np.arange(min(L, n - s)) / SR; m = 38 if (k // 16) % 4 != 3 else 41   # D2, lifts to F2 every 4th bar
        env = np.exp(-seg / .07) * (1 if k % 2 == 0 else .6)
        bass[s:s + len(seg)] += env * saw(note(m), seg)
    out += .22 * lp(bass, 420)
    # heartbeat kick on beats 1 and 3 (and a ghost after 1)
    for k in range(int(dur / beat) + 1):
        for off, g in ((0, 1.0), (.28, .5)) if k % 2 == 0 else ():
            s = int((k * beat + off) * SR); L = int(.25 * SR)
            if s >= n: continue
            seg = np.arange(min(L, n - s)) / SR; f = 48 + 60 * np.exp(-seg / .03)
            out[s:s + len(seg)] += .55 * g * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-seg / .11)
    # ticking hats on sixteenths, quiet, the offbeats a touch louder
    hats = np.zeros(n); noise = rng.standard_normal(int(.03 * SR))
    for k in range(int(dur / (beat / 4)) + 1):
        s = int(k * beat / 4 * SR)
        if s >= n: break
        L = min(len(noise), n - s); hats[s:s + L] += noise[:L] * np.exp(-np.arange(L) / SR / .008) * (.5 if k % 2 else .25)
    out += .05 * hp(hats, 7000)
    # dissonant high pad: D5 + Eb5, swelling over 8 bars
    sw = .5 - .5 * np.cos(2 * np.pi * t / (beat * 32))
    pad = np.sin(2 * np.pi * note(74) * t + .3 * np.sin(2 * np.pi * 5 * t)) + .8 * np.sin(2 * np.pi * note(75) * t)
    out += .035 * pad * sw
    return np.tanh(out * 1.4) / 1.4

def soft(dur, bpm):
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    chords = [[62, 69, 74, 76, 81], [58, 65, 70, 74, 77], [60, 67, 72, 76, 79], [57, 64, 69, 72, 76]]   # Dm9-ish, Bb, C, Am: warm, unresolved
    bar = 60 / bpm * 4 * 2
    for k in range(int(dur / bar) + 1):
        s = int(k * bar * SR); L = int((bar + 1.5) * SR); e = min(n, s + L)
        if s >= n: break
        seg = np.arange(e - s) / SR; env = np.minimum(1, seg / 1.2) * np.minimum(1, np.maximum(0, (bar + 1.5 - seg) / 1.5))
        ch = chords[k % len(chords)]; v = sum(np.sin(2 * np.pi * note(m) * seg + .2 * np.sin(2 * np.pi * .3 * seg + i)) / (1 + .4 * i) for i, m in enumerate(ch))
        out[s:e] += .06 * env * v
    out += .12 * np.sin(2 * np.pi * note(38) * t) * (.7 + .3 * np.sin(2 * np.pi * t / 9))
    return lp(out, 2500)

def pluck(dur, bpm):
    n = int(dur * SR); out = np.zeros(n); beat = 60 / bpm; e8 = beat / 2
    def add(s, sig):
        if s >= n: return
        L = min(len(sig), n - s); out[s:s + L] += sig[:L]
    def pz(m, L=.4, tau=.11):   # pizzicato string: bright attack, quick decay, a little body
        seg = np.arange(int(L * SR)) / SR; f = note(m)
        tone = np.sin(2 * np.pi * f * seg) + .45 * np.sin(4 * np.pi * f * seg) * np.exp(-seg / .04) + .2 * np.sin(6 * np.pi * f * seg) * np.exp(-seg / .025)
        return tone * np.exp(-seg / tau) * np.minimum(1, seg / .002)
    bars = [(48, [64, 67, 72, 76]), (45, [64, 69, 72, 76]), (41, [65, 69, 72, 77]), (43, [62, 67, 71, 74])]   # C, Am, F, G
    arp = [None, 1, 2, 3, None, 2, 1, 0]                                                                        # chord-tone index per eighth
    for k in range(int(dur / e8) + 1):
        root, ch = bars[(k // 8) % 4]; s = int(k * e8 * SR); i = k % 8
        if i in (0, 4): add(s, .5 * pz(root, .5, .16))
        if i == 6 and (k // 8) % 2: add(s, .3 * pz(root + 7, .35, .1))   # a walking pickup every other bar
        if arp[i] is not None: add(s + int(.012 * SR), .22 * pz(ch[arp[i]]))
        if i in (2, 6):   # woodblock on 2 and 4
            seg = np.arange(int(.05 * SR)) / SR; add(s, .18 * np.sin(2 * np.pi * 1750 * seg) * np.exp(-seg / .012))
        nz = rng.standard_normal(int(.04 * SR)); add(s, .03 * nz * np.exp(-np.arange(len(nz)) / SR / .012) * (1 if i % 2 else .5))
    return lp(out, 6000)

def drive(dur, bpm):
    # driving bed for explainer stretches: four-on-the-floor kick, offbeat bass, sixteenth hats, a quiet minor arp, light pump.
    # Fast enough to keep attention, sparse enough in the mids to sit under narration.
    n = int(dur * SR); beat = 60 / bpm; s16 = beat / 4; out = np.zeros(n); kick = np.zeros(n); pump = np.ones(n)
    def add(buf, s, sig):
        if s >= n: return
        L = min(len(sig), n - s); buf[s:s + L] += sig[:L]
    bars = [(38, [62, 65, 69, 74]), (34, [58, 62, 65, 70]), (41, [60, 65, 69, 72]), (36, [60, 64, 67, 72])]   # Dm, Bb, F, C
    arp = [0, 1, 2, 3, 2, 1, 0, 2]
    for k in range(int(dur / s16) + 1):
        s = int(k * s16 * SR); i = k % 16; root, ch = bars[(k // 16) % 4]
        if i % 4 == 0:   # kick
            seg = np.arange(int(.22 * SR)) / SR; f = 50 + 90 * np.exp(-seg / .025)
            add(kick, s, .7 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-seg / .1))
            L = min(int(.18 * SR), n - s); pump[s:s + L] = np.minimum(pump[s:s + L], 1 - .45 * np.exp(-np.arange(L) / SR / .06))
        if i in (4, 12):   # soft clap
            nz = rng.standard_normal(int(.12 * SR)); add(out, s, .16 * hp(np.concatenate([nz, np.zeros(2048)]), 1400)[:len(nz)] * np.exp(-np.arange(len(nz)) / SR / .045))
        nz = rng.standard_normal(int(.03 * SR)); add(out, s, .05 * nz * np.exp(-np.arange(len(nz)) / SR / (.012 if i % 2 else .006)) * (1 if i % 4 == 2 else .45))   # hats
        if i % 4 == 2:   # offbeat bass
            seg = np.arange(int(.2 * SR)) / SR; add(out, s, .28 * np.tanh(2 * saw(note(root + 12), seg)) * np.exp(-seg / .09) * np.minimum(1, seg / .004))
        if i % 2 == 0:   # arp on eighths, quiet, alternating octave
            m = ch[arp[(k // 2) % 8]] + (12 if (k // 32) % 2 else 0); seg = np.arange(int(.25 * SR)) / SR
            add(out, s, .07 * (np.sin(2 * np.pi * note(m) * seg) + .3 * np.sin(4 * np.pi * note(m) * seg)) * np.exp(-seg / .07) * np.minimum(1, seg / .003))
    out = lp(out, 7000) * pump + kick
    return np.tanh(out * 1.3) / 1.3

def main():
    plan = json.load(open(sys.argv[1])); dur = plan['duration']; bpm = plan.get('bpm', 96)
    mix = np.zeros((int(dur * SR) + SR, 2))
    for sec in plan['sections']:
        d = sec['end'] - sec['start']; mono = {'tense': tense, 'soft': soft, 'pluck': pluck, 'drive': drive}[sec['style']](d, sec.get('bpm', bpm))
        if sec.get('tapestop'):   # the last N seconds slow to a stop, like a tape machine losing power
            N = int(sec['tapestop'] * SR); s0 = len(mono) - N; idx = s0 + np.cumsum(np.linspace(1, 0, N) ** 1.4)
            mono = np.concatenate([mono[:s0], np.interp(idx, np.arange(len(mono)), mono) * np.linspace(1, .6, N)])
        L = len(mono); env = np.ones(L)
        fi, fo = int(sec.get('fade_in', .3) * SR), int(sec.get('fade_out', 0) * SR)
        if fi: env[:fi] = np.linspace(0, 1, fi)
        if fo: env[-fo:] *= np.linspace(1, 0, fo)
        else: env[-int(.012 * SR):] *= np.linspace(1, 0, int(.012 * SR))   # 12 ms, so the hard stop doesn't click
        mono = mono * env * sec.get('gain', 1.0)
        # a little width: delay the right channel 9 ms on the upper part
        hi = hp(mono, 300); d9 = int(.009 * SR); r = mono.copy(); r[d9:] = mono[d9:] - hi[d9:] + hi[:-d9]
        s = int(sec['start'] * SR); mix[s:s + L, 0] += mono; mix[s:s + L, 1] += r
    mix = mix[:int(dur * SR)]; peak = np.abs(mix).max(); mix = mix / peak * .7
    import wave
    with wave.open(sys.argv[2], 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
    print('wrote', sys.argv[2], round(dur, 2), 's')

if __name__ == '__main__': main()
