# Word-level timestamps with WhisperX (CPU int8). Usage: python transcribe.py OUT_DIR media1 [media2 ...]
# Writes OUT_DIR/<name>.json = {"words":[{"w","s","e"}], "text"}. Skips files already done.
import os, sys, json, subprocess, tempfile
os.environ.setdefault('PYTHONUTF8', '1'); os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS', '1')
import whisperx
out_dir, files = sys.argv[1], sys.argv[2:]
todo = [f for f in files if not os.path.exists(os.path.join(out_dir, os.path.splitext(os.path.basename(f))[0] + '.json'))]
if not todo: print('nothing to do'); sys.exit()
model = whisperx.load_model(os.environ.get('WX_MODEL', 'large-v3'), 'cpu', compute_type='int8', language='en')
align, meta = whisperx.load_align_model(language_code='en', device='cpu')
for f in todo:
    name = os.path.splitext(os.path.basename(f))[0]
    wav = os.path.join(tempfile.gettempdir() if False else out_dir, name + '.16k.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', '16000', wav], check=True)
    audio = whisperx.load_audio(wav)
    r = model.transcribe(audio, batch_size=8, language='en')
    a = whisperx.align(r['segments'], align, meta, audio, 'cpu', return_char_alignments=False)
    words = [{'w': w['word'], 's': round(w['start'], 3), 'e': round(w['end'], 3)} for s in a['segments'] for w in s.get('words', []) if 'start' in w]
    json.dump({'text': ' '.join(s['text'].strip() for s in r['segments']), 'words': words}, open(os.path.join(out_dir, name + '.json'), 'w'), indent=1)
    os.remove(wav); print('done', name, len(words), 'words', flush=True)
