"""Stand-in voice + word times + visemes for SCRIPT-v2 (copy of the preview's voice step).
D:/faceless-shorts-home/venv/Scripts/python.exe -B voice.py [id ...]     (no ids = every line)
Add --align-only to redo word times from the existing wavs without recording again.
Writes ../voice/<id>.wav (24 kHz mono) and ../voice/voice.json. Same Kokoro voice, model and trim as
mascot/rig/lipsync.py (imported read-only for its viseme code). Times are seconds from the start of each wav.
'words' carry the written spelling for the screen; 'spoken_words' carry what the voice was given."""
import os, sys, re, json
from pathlib import Path
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent
os.environ.update(TMP=str(F / 'tmp'), TEMP=str(F / 'tmp'), HF_HOME=str(F / 'tmp' / 'hf'))
sys.path.insert(0, str(F / 'src'))
sys.path.insert(0, str(F.parents[1] / 'mascot' / 'rig'))
import numpy as np
from scipy.io import wavfile
import onnxruntime as rt
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio, pad_or_trim
from faster_whisper.tokenizer import Tokenizer as WTok
import lipsync as LS
from lines import L
from make_lines import SAY, SAY_LINE, say

VOICE = os.environ.get('VOICE', 'am_fenrir')
OUT = F / 'voice'
SR = LS.SR


def align(wm, tk, wav, spoken):
    """Forced alignment: Whisper's cross-attention places the text we already know on the audio, so numbers and
    names cannot be rewritten. Returns [[spoken_token, t0, t1], ...]."""
    a = decode_audio(str(wav), sampling_rate=16000)
    f = wm.feature_extractor(a)
    n = f.shape[-1] - 1
    res = wm.find_alignment(tk, [tk.encode(' ' + spoken)], wm.encode(pad_or_trim(f[:, :n])), n)[0]
    groups = []                                 # Whisper splits punctuation off; glue the pieces back into words
    for w in res:
        if w['word'].startswith(' ') or not groups:
            groups.append([])
        groups[-1].append(w)
    tokens = spoken.split()
    assert [''.join(w['word'] for w in g).strip() for g in groups] == tokens, (spoken, groups)
    out = []
    for t, g in zip(tokens, groups):
        voiced = [w for w in g if re.search(r'[A-Za-z0-9]', w['word'])] or g      # pauses sit on punctuation
        out.append([t, float(voiced[0]['start']), float(voiced[-1]['end'])])
    return out


def sound_spans(x):
    """[(t0, t1)] where the take is not silent (10 ms steps, gaps under 80 ms bridged)."""
    hop = SR // 100
    on = [np.sqrt(np.mean(x[k:k + hop] ** 2)) > 0.012 for k in range(0, len(x), hop)]
    spans = []
    for k, v in enumerate(on):
        if v:
            if spans and k - spans[-1][1] < 8:
                spans[-1][1] = k + 1
            else:
                spans.append([k, k + 1])
    return [(s / 100, e / 100) for s, e in spans]


def tidy(words, x, dur, weight):
    """Keep word edges out of silence, and share an 'GTA six' pair by sound length (acronyms align badly)."""
    for i in range(len(words) - 1):
        if words[i][0].startswith('GTA') and words[i + 1][0].startswith('six'):
            t0, t1 = words[i][1], words[i + 1][2]
            cut = t0 + (t1 - t0) * weight('GTA') / (weight('GTA') + weight('six'))
            words[i][2] = words[i + 1][1] = cut
    spans = sound_spans(x)
    last = 0.0
    for w in words:
        for s, e in spans:
            if w[1] < e:                        # first sound that the word can belong to
                w[1] = max(w[1], s)
                break
        for s, e in reversed(spans):
            if w[2] > s:
                w[2] = min(w[2], e)
                break
        w[1] = round(min(max(w[1], last), dur - 0.02), 3)
        w[2] = round(min(max(w[2], w[1] + 0.02), dur), 3)
        last = w[2]
    return words


def main(only, align_only=False):
    OUT.mkdir(exist_ok=True)
    tok = Tokenizer()
    phon = lambda w: tok.phonemize(re.sub(r"[^A-Za-z']", '', w) or w, 'en-us')
    weight = lambda w: sum(u[2] for u in LS.phone_units(phon(w))) or 1.0
    o = rt.SessionOptions()
    o.intra_op_num_threads = 3
    kok = None if align_only else Kokoro.from_session(
        rt.InferenceSession(LS.KOKORO + 'kokoro-v1.0.onnx', sess_options=o, providers=['CPUExecutionProvider']),
        LS.KOKORO + 'voices-v1.0.bin')
    wm = WhisperModel('base.en', device='cpu', compute_type='int8', download_root=LS.WHISPER_ROOT, local_files_only=True)
    tk = WTok(wm.hf_tokenizer, wm.model.is_multilingual, task='transcribe', language='en')
    jp = OUT / 'voice.json'
    done = {r['id']: r for r in json.load(open(jp, encoding='utf-8'))} if (only or align_only) and jp.exists() else {}
    for lid, spoken, speed, sec, written in L:
        if only and lid not in only:
            continue
        wav = OUT / f'{lid}.wav'
        if align_only:
            assert done[lid]['spoken'] == spoken and done[lid]['speed'] == speed, (lid, 'changed: record it again')
            asr = done[lid].get('asr_check') or done[lid]['heard']
        else:
            x = kok.create(spoken, voice=VOICE, speed=speed, lang='en-us')[0]
            ix = np.where(abs(x) > .008)[0]
            x = x[max(0, ix[0] - 240):ix[-1] + 600]
            x = x / max(.3, abs(x).max()) * .9
            wavfile.write(wav, SR, (x * 32000).astype('int16'))
            segs, _ = wm.transcribe(str(wav), language='en', condition_on_previous_text=False)
            asr = ' '.join(s.text.strip() for s in segs)
        sr, x = wavfile.read(wav)
        x = x.astype(np.float32) / 32768
        dur = len(x) / sr
        sw = tidy(align(wm, tk, wav, spoken), x, dur, weight)
        words, at = [], 0
        for wtok in written.split():
            n = len(say(wtok, SAY_LINE.get(lid[1:], {})).split())
            if n:
                words.append([wtok, sw[at][1], sw[at + n - 1][2]])
                at += n
        assert at == len(sw), (lid, at, len(sw))
        done[lid] = dict(id=lid, section=sec, text=written, spoken=spoken, speed=speed, voice=VOICE, wav=str(wav),
                         dur=round(dur, 3), words=words, spoken_words=sw,
                         visemes=LS.visemes_for(sw, phon, dur), asr_check=asr)
        print(lid, f'{dur:5.2f}s', 'heard:', asr, flush=True)
    res = [done[l[0]] for l in L if l[0] in done]
    json.dump(res, open(jp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print('lines', len(res), 'spoken', round(sum(r['dur'] for r in res), 2), 's')


if __name__ == '__main__':
    args = sys.argv[1:]
    main([a for a in args if a != '--align-only'], '--align-only' in args)
