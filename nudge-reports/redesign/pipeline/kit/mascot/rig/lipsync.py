"""Voice + lip-sync timing for the mascot rig.

Run with the venv that has kokoro_onnx, faster_whisper and scipy:
    D:\\faceless-shorts-home\\venv\\Scripts\\python.exe lipsync.py lines.json OUT_DIR

lines.json: [{"id": "l1", "text": "...", "speed": 1.0, "voice": "am_fenrir"},          # synthesise with Kokoro
             {"id": "l2", "text": "...", "wav": "D:/path/owner_clone_take.wav"}]       # or align an existing take
Writes OUT_DIR/<id>.wav (24 kHz mono, synthesised lines only) and OUT_DIR/visemes.json:
  [{"id", "text", "wav", "dur", "words": [[word, t0, t1], ...],
    "visemes": [[t0, t1, shape], ...]}]          # times in seconds from the start of that wav
Shapes are the rig's mouth names: closed, mbp, small, wide, O, smile, frown, teeth, fv.

How: Whisper (faster-whisper base.en, local) gives word start/end times; espeak (via kokoro's
phonemizer) gives each word's phonemes; the word's time is shared out over its phonemes by a
duration weight (vowels long, stops short); each phoneme maps to a mouth. M/B/P always get a
closed-lips 'mbp' of at least 2 frames, so the lips visibly close.
"""
import json, sys, re
from pathlib import Path
import numpy as np

KOKORO = 'D:/faceless-shorts-home/kokoro/'
WHISPER_ROOT = r'D:\cluade-animations\models'
SR = 24000
FPS = 30

VOWEL_MOUTH = {
    'i': 'teeth', 'ɪ': 'teeth', 'e': 'teeth', 'ɛ': 'wide', 'æ': 'wide', 'a': 'wide', 'ɑ': 'wide', 'ʌ': 'wide',
    'ɐ': 'small', 'ə': 'small', 'ɚ': 'small', 'ɜ': 'small', 'ᵻ': 'small',
    'o': 'O', 'ɔ': 'O', 'ʊ': 'O', 'u': 'O', 'ɒ': 'O',
}
CONS_MOUTH = {
    'p': 'mbp', 'b': 'mbp', 'm': 'mbp',
    'f': 'fv', 'v': 'fv',
    'w': 'O', 'ɹ': 'O', 'r': 'O',
    's': 'teeth', 'z': 'teeth', 'ʃ': 'teeth', 'ʒ': 'teeth', 'ʧ': 'teeth', 'ʤ': 'teeth', 'θ': 'teeth', 'ð': 'teeth',
    't': 'small', 'd': 'small', 'n': 'small', 'l': 'small', 'k': 'small', 'ɡ': 'small', 'g': 'small', 'ŋ': 'small',
    'h': 'small', 'j': 'teeth', 'ɾ': 'small', 'ʔ': 'small',
}
WEIGHT = {'v': 1.7, 'mbp': 0.9, 'stop': 0.6, 'c': 1.0}


def phone_units(ph):
    """Split an espeak IPA string into (symbol, mouth, weight) units; diphthongs collapse to their first vowel."""
    ph = re.sub(r'[ˈˌːˑ\-\.]', '', ph)
    units = []
    i = 0
    while i < len(ph):
        c = ph[i]
        two = ph[i:i + 2]
        if two in ('tʃ', 'dʒ'):
            units.append((two, 'teeth', 1.0)); i += 2; continue
        if c in ('ʧ', 'ʤ'):
            units.append((c, 'teeth', 1.0)); i += 1; continue
        if c in VOWEL_MOUTH:
            m = VOWEL_MOUTH[c]
            # diphthong: aɪ aʊ eɪ oʊ ɔɪ -> keep first, lengthen
            j = i + 1
            while j < len(ph) and ph[j] in VOWEL_MOUTH: j += 1
            units.append((ph[i:j], m, WEIGHT['v'] * (1.25 if j - i > 1 else 1))); i = j; continue
        if c in CONS_MOUTH:
            m = CONS_MOUTH[c]
            w = WEIGHT['mbp'] if m == 'mbp' else (WEIGHT['stop'] if c in 'tdkgɡʔɾ' else WEIGHT['c'])
            units.append((c, m, w)); i += 1; continue
        i += 1  # unknown symbol: skip
    return units


def visemes_for(words, phon, total):
    """words: [(word, t0, t1)], phon: function(word)->ipa. Returns [[t0, t1, shape], ...] covering 0..total."""
    seq = []
    for w, t0, t1 in words:
        units = phone_units(phon(w)) or [('?', 'small', 1)]
        tw = sum(u[2] for u in units)
        t = t0
        for sym, m, wt in units:
            d = (t1 - t0) * wt / tw
            seq.append([t, t + d, m]); t += d
    # closed in gaps; MBP minimum 2 frames; merge tiny non-MBP shapes into neighbours
    out = []
    cur = 0.0
    for t0, t1, m in seq:
        if t0 - cur > 0.09:
            out.append([cur, t0, 'closed'])
        elif out and t0 > cur:
            out[-1][1] = t0
        if m == 'mbp' and t1 - t0 < 2 / FPS:
            t1 = t0 + 2 / FPS
        out.append([max(t0, cur), t1, m]); cur = t1
    if total > cur: out.append([cur, total, 'closed'])
    # drop slivers shorter than one frame (except mbp), giving their time to the previous shape
    clean = []
    for v in out:
        if clean and v[2] != 'mbp' and v[1] - v[0] < 1 / FPS:
            clean[-1][1] = v[1]; continue
        if clean and clean[-1][2] == v[2]:
            clean[-1][1] = v[1]; continue
        clean.append(v)
    return [[round(a, 3), round(b, 3), m] for a, b, m in clean]


def main(lines_path, out_dir):
    out_dir = Path(out_dir); out_dir.mkdir(parents=True, exist_ok=True)
    lines = json.load(open(lines_path))
    from scipy.io import wavfile
    from kokoro_onnx.tokenizer import Tokenizer
    from faster_whisper import WhisperModel
    tok = Tokenizer()
    phon = lambda w: tok.phonemize(re.sub(r"[^A-Za-z']", '', w) or w, 'en-us')
    kok = None
    wm = WhisperModel('base.en', device='cpu', compute_type='int8', download_root=WHISPER_ROOT, local_files_only=True)
    res = []
    for L in lines:
        if 'wav' in L:
            wav = Path(L['wav'])
        else:
            if kok is None:
                import onnxruntime as rt
                from kokoro_onnx import Kokoro
                o = rt.SessionOptions(); o.intra_op_num_threads = 3
                kok = Kokoro.from_session(rt.InferenceSession(KOKORO + 'kokoro-v1.0.onnx', sess_options=o,
                                                              providers=['CPUExecutionProvider']), KOKORO + 'voices-v1.0.bin')
            x = kok.create(L['text'], voice=L.get('voice', 'am_fenrir'), speed=L.get('speed', 1.0), lang='en-us')[0]
            ix = np.where(abs(x) > .008)[0]; x = x[max(0, ix[0] - 240):ix[-1] + 600]
            x = x / max(.3, abs(x).max()) * .9
            wav = out_dir / f"{L['id']}.wav"
            wavfile.write(wav, SR, (x * 32000).astype('int16'))
        sr, a = wavfile.read(wav)
        dur = len(a) / sr
        segs, _ = wm.transcribe(str(wav), word_timestamps=True, language='en', condition_on_previous_text=False)
        words = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in s.words]
        # trust the script's words, Whisper's timing: drop hallucinated extras at the end,
        # and phonemise the script's spelling when the counts agree
        tw = L['text'].split()
        words = words[:len(tw)]
        if len(words) == len(tw):
            words = [(t, a, b) for t, (_, a, b) in zip(tw, words)]
        else:
            print('  note: whisper heard', len(words), 'words, script has', len(tw), '- using whisper words')
        vis = visemes_for(words, phon, dur)
        res.append(dict(id=L['id'], text=L['text'], wav=str(wav), dur=round(dur, 3),
                        words=[[w, round(a, 3), round(b, 3)] for w, a, b in words], visemes=vis))
        print(L['id'], round(dur, 2), 's', ' '.join(w for w, _, _ in words), '|', ' '.join(v[2] for v in vis))
    json.dump(res, open(out_dir / 'visemes.json', 'w'), indent=1)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
