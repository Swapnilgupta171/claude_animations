"""Audio for the preview: synthesized light bed + Wyzowl CC0 SFX + Kokoro voice lines, mixed by ffmpeg,
then muxed with video_only.mp4 into ../preview-20s.mp4.  Usage: python mix.py"""
import json, math, subprocess, wave
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
SFX_ROOT = Path(r'D:\cluade-animations\studio\sfx\wyzowl\sounds')
SR = 48000
DUR = 20.3
T_JOLT, T_MULTI = 13.10, 16.40
SFX_INDEX = {p.stem: p for p in SFX_ROOT.rglob('*.wav')}

# ------------------------------------------------ music bed (original, synthesized)
def pluck(freq, dur, amp=0.3, decay=6.0):
    t = np.arange(int(SR * dur)) / SR
    env = np.exp(-decay * t) * np.minimum(1, t * 400)
    return amp * env * (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t) + 0.12 * np.sin(6 * np.pi * freq * t))


def note(n):  # midi -> Hz
    return 440 * 2 ** ((n - 69) / 12)


bed = np.zeros(int(SR * (DUR + 1)))
bpm = 104; beat = 60 / bpm
# section A+B: playful bouncy bass + offbeat "pizz" chords, stops dead on the jolt
prog = [(45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62]), (40, [55, 59, 64])]  # Am F G Em
t = 0.0; bar = 0
while t < T_JOLT - 0.05:
    root, chord = prog[bar % 4]
    for b in range(4):
        tb = t + b * beat
        if tb >= T_JOLT - 0.05: break
        x = pluck(note(root - 12 if b % 2 == 0 else root), 0.35, 0.32, 9); i = int(tb * SR); bed[i:i + len(x)] += x
        for c in chord:
            x = pluck(note(c + 12), 0.18, 0.06, 16); i = int((tb + beat / 2) * SR); bed[i:i + len(x)] += x
    t += 4 * beat; bar += 1
bed[int((T_JOLT - 0.02) * SR):] = 0
# section C (the trick): low sneaky ostinato, enters on the whisper, brightens on the reveal
t = 13.75; k = 0
pat = [45, 52, 48, 52]
while t < DUR - 0.2:
    x = pluck(note(pat[k % 4] - 12), 0.5, 0.3, 5); i = int(t * SR); bed[i:i + len(x)] += x
    if t >= T_MULTI:
        for c in (69, 72, 76):
            x = pluck(note(c + 12), 0.4, 0.045, 7); i = int((t + 0.08 * (c - 69) / 3) * SR); bed[i:i + len(x)] += x
    t += beat / 2; k += 1
bed = bed[:int(SR * DUR)]
fade = np.ones_like(bed); n = int(SR * 0.5); fade[-n:] = np.linspace(1, 0, n); bed *= fade
bed = bed / max(1e-6, abs(bed).max()) * 0.6
with wave.open(str(HERE / 'bed.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((bed * 32767).astype('<i2').tobytes())

# ------------------------------------------------ cue list: (time, sfx name, dB)
CUES = [
    (0.02, 'move-spring', -8), (0.10, 'pop-medium-in', -6),
    (0.38, 'pop-small-bubble', -8), (0.58, 'pop-small-in', -12), (1.55, 'click-snap-soft', -12),
    (2.80, 'pop-small-in', -10), (3.75, 'click-snap-soft', -12),
    (4.85, 'pop-medium-bubble', -9),
    (7.28, 'appear-poof', -5), (7.45, 'shimmer-short-sparkle', -10),
    (7.55, 'foley-paper-slide', -12),
    (9.98, 'whoosh-fast-soft', -8), (10.3, 'foley-card-touch', -10), (10.55, 'foley-card-touch', -12),
    (11.75, 'writing-marker-draw', -12), (12.25, 'click-snap-soft', -10),
    (12.80, 'reverse-whoosh-short-strong', -8),
    (T_JOLT, 'cinematic-slam-big', -4), (T_JOLT + 0.02, 'digital-glitch-clear', -8),
    (13.95, 'pop-medium-in', -9),
    (16.38, 'appear-burst', -6), (16.42, 'shimmer-medium-sparkle', -8),
    (18.0, 'sting-playful-short', -10),
    (19.25, 'pop-small-in', -10),
]
# flood of tiles (5.25 s onward) - soft pops, randomised level
for i in range(16):
    CUES.append((5.25 + i * 0.085, 'pop-small-in', -17 - (i % 3) * 2))
for i in range(12):
    CUES.append((T_MULTI + i * 0.07, 'pop-small-out', -16 - (i % 3)))
for i in range(7):
    CUES.append((10.0 + 0.62 + i * 0.13, 'data-tick', -16))

lines = json.load(open(HERE / 'lines.json'))
inputs = ['-i', str(HERE / 'bed.wav')]
filters = ['[0:a]volume=-20dB,aformat=sample_rates=48000:channel_layouts=stereo[bed]']
labels = ['[bed]']
idx = 1
for L in lines:
    inputs += ['-i', str(HERE / 'vo' / f"{L['id']}.wav")]
    d = int(L['start'] * 1000)
    filters.append(f'[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d},volume=0dB[v{idx}]')
    labels.append(f'[v{idx}]'); idx += 1
for t, name, db in CUES:
    p = SFX_INDEX[name]
    inputs += ['-i', str(p)]
    d = int(t * 1000)
    filters.append(f'[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d},volume={db}dB[s{idx}]')
    labels.append(f'[s{idx}]'); idx += 1
filters.append(''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{DUR},'
               'loudnorm=I=-15:TP=-1.5:LRA=11[out]')
subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', *inputs, '-filter_complex', ';'.join(filters),
                       '-map', '[out]', '-ar', '48000', str(HERE / 'mix.wav')])
out = HERE.parent / 'preview-20s.mp4'
subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(HERE / 'video_only.mp4'), '-i', str(HERE / 'mix.wav'),
                       '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', str(out)])
print('wrote', out)
