# Whisper transcript with word timestamps -> analysis/transcript.json + transcript.txt (lines with [hh:mm:ss])
import json, sys, time
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=8)
segs, info = m.transcribe(src, beam_size=1, vad_filter=True, condition_on_previous_text=False)
res, t0 = [], time.time()
with open(out + ".txt", "w", encoding="utf-8") as f:
    for s in segs:
        hh = f"{int(s.start//3600):02d}:{int(s.start%3600//60):02d}:{int(s.start%60):02d}"
        f.write(f"[{hh}] {s.text.strip()}\n"); f.flush()
        res.append({"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()})
json.dump(res, open(out + ".json", "w", encoding="utf-8"), indent=0)
print("done", len(res), "segments in", int(time.time() - t0), "s")
