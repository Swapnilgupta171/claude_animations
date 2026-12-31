# Assemble cloned lines into one narration file per beat, in the same shape as the Kokoro voice.py output
# (narration.wav + lines.json), so a build can swap voices without changing anything else.
# Usage: chatterbox/.venv/Scripts/python.exe chatterbox/assemble.py MANIFEST.json LINES_DIR WORDS_DIR QA.json BUILD_DIR OUT_DIR
#   Picks per line: a take that passed QA; among those, the livelier read (pitch movement), unless picks.json in OUT_DIR names one.
import json, os, sys, numpy as np, soundfile as sf, librosa
man, lines_dir, words_dir, qa_p, build, out = sys.argv[1:7]
rows = json.load(open(man, encoding='utf-8'))['lines']; qa = json.load(open(qa_p, encoding='utf-8'))
picks_p = os.path.join(out, 'picks.json'); forced = json.load(open(picks_p)) if os.path.exists(picks_p) else {}
SR = 24000; TARGET_DB = -20.0; TRIMMED = []

def liveliness(y):
    f0, vflag, _ = librosa.pyin(y, fmin=65, fmax=320, sr=SR, frame_length=1024)
    f = f0[vflag & ~np.isnan(f0)]
    return float(np.std(12 * np.log2(f / np.median(f)))) if len(f) > 10 else 0.0

def load_take(lid, take):
    y, sr = sf.read(os.path.join(lines_dir, f'{lid}.t{take}.wav'), dtype='float32')
    if y.ndim > 1: y = y.mean(1)
    if sr != SR: y = librosa.resample(y, orig_sr=sr, target_sr=SR)
    # Trim by sound level, not word timings: WhisperX can't time spoken numbers ("$148"), so word ends cut speech short.
    hop = int(.01 * SR); fr = np.sqrt(np.array([np.mean(y[i:i + hop] ** 2) for i in range(0, len(y) - hop, hop)]) + 1e-12)
    thr = fr.max() * 10 ** (-34 / 20); on = np.where(fr > thr)[0]
    if len(on) == 0: on = np.array([0, len(fr) - 1])
    last = on[-1]
    # Chatterbox sometimes adds a stray burst (a repeat, a mumble) after a pause at the end. After the last heard word,
    # the first silence of 0.4 s or more ends the line.
    W = json.load(open(os.path.join(words_dir, f'{lid}.t{take}.json'), encoding='utf-8'))['words']
    if W:
        k = int(W[-1]['e'] / .01); run = 0
        while k < last:
            run = run + 1 if fr[k] <= thr else 0
            if run >= 40: last = k - run; TRIMMED.append(f'{lid}.t{take}'); break
            k += 1
    a = max(0, on[0] * hop - int(.05 * SR)); b = min(len(y), (last + 1) * hop + int(.12 * SR))
    seg = y[a:b].copy()
    sp = seg[seg != 0]; rms = np.sqrt(np.mean(sp ** 2)) if len(sp) else 1e-4
    g = np.clip(TARGET_DB - 20 * np.log10(rms + 1e-9), -6, 9); seg *= 10 ** (g / 20)
    n_in, n_out = int(.008 * SR), int(.035 * SR)
    seg[:n_in] *= np.linspace(0, 1, n_in); seg[-n_out:] *= np.linspace(1, 0, n_out)
    return seg

chosen, report = {}, []
for r in rows:
    lid = r['id']; takes = qa.get(lid, {})
    if lid in forced: t = str(forced[lid])
    else:
        good = [t for t, v in takes.items() if v['ok']]
        if len(good) > 1:
            t = max(good, key=lambda t: liveliness(load_take(lid, t)))
        elif good: t = good[0]
        else:  # nothing clean: take the least wrong one, and say so
            t = min(takes, key=lambda t: takes[t]['missing'] + takes[t]['extra'], default=None)
    chosen[lid] = t
    report.append({'id': lid, 'take': t, 'ok': bool(t and takes.get(t, {}).get('ok')), 'takes': len(takes)})

full, beats = [], []
for sec_beat in dict.fromkeys((r['sec'], r['beat']) for r in rows):
    sec, beat = sec_beat; L = [r for r in rows if (r['sec'], r['beat']) == sec_beat]
    if any(chosen[r['id']] is None for r in L): print('skip (missing lines)', sec, beat); continue
    sp = os.path.join(build, sec, 'vo', beat, 'script.json')
    S = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else {'lead': .1, 'outro': .35, 'gap': .3}
    lead, outro = S.get('lead', .1), S.get('outro', .35)
    buf = [np.zeros(int(lead * SR), np.float32)]; t = lead; meta = []
    for r in L:
        seg = load_take(r['id'], chosen[r['id']]); meta.append({'i': r['i'], 'text': r['text'], 'start': round(t, 3), 'end': round(t + len(seg) / SR, 3)})
        buf.append(seg); t += len(seg) / SR
        if r is not L[-1]: gap = r['gap']; buf.append(np.zeros(int(gap * SR), np.float32)); t += gap
    buf.append(np.zeros(int(outro * SR), np.float32)); y = np.concatenate(buf)
    peak = np.max(np.abs(y)); y = y * (.89 / peak) if peak > .89 else y
    d = os.path.join(out, sec, beat, 'data'); os.makedirs(d, exist_ok=True)
    sf.write(os.path.join(d, 'narration.wav'), y, SR, subtype='PCM_16')
    json.dump({'duration': round(len(y) / SR, 3), 'voice': 'clone-chatterbox (ref_A)', 'speed': 1.0, 'lines': meta},
              open(os.path.join(d, 'lines.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    beats.append((sec, beat, round(len(y) / SR, 2))); full += [y, np.zeros(int(.7 * SR), np.float32)]
    print(f'{sec}/{beat}: {len(y) / SR:.1f} s', flush=True)
if full: sf.write(os.path.join(out, 'full_narration.wav'), np.concatenate(full), SR, subtype='PCM_16')
json.dump({'chosen': chosen, 'report': report, 'beats': beats, 'tail_trimmed': sorted(set(TRIMMED))}, open(os.path.join(out, 'assembly.json'), 'w'), indent=1)
print(sum(1 for x in report if x['ok']), 'of', len(report), 'lines clean;', len(set(TRIMMED)), 'takes had a stray tail cut')
