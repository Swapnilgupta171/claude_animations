# Build the clone-voice manifest for a video: every narration line from each section's vo/<beat>/script.json,
# with a delivery style per line (expressiveness and pacing for Chatterbox).
# Usage: python make_manifest.py BUILD_DIR OUT.json [--extra extra.json]
import json, os, re, sys, zlib

SECTIONS = ['intro', 'loop1', 'loop2', 'rehook', 'loop3', 'loop4', 'loop5']
# exag: expressiveness (higher also speeds Chatterbox up); cfg: lower = slower, more deliberate.
STYLES = {
    'narrate': (.50, .45),   # calm explaining
    'punch':   (.68, .32),   # short landings: "Nobody.", "Zero for four."
    'reveal':  (.56, .30),   # "..." hesitations, slow turns
    'ask':     (.58, .40),   # questions to the viewer
    'number':  (.52, .40),   # prices and stats, said clearly
    'bright':  (.62, .45),   # plans, lists, sign-off energy
    'smug':    (.64, .40),   # the "easy take" read
}
# Beats with a set mood (from the recording script's directions).
BEAT_MOOD = {('intro', 'v4'): 'smug', ('intro', 'v5'): 'reveal', ('intro', 'v7'): 'bright', ('outro', 'o1'): 'bright'}
NUM = re.compile(r"\b(hundred|thousand|million|billion|dollars?|percent|twenty|nineteen|eighteen|seventeen)\b", re.I)

def style(sec, beat, text):
    words = re.findall(r"[\w'$]+", text)
    if '...' in text or '…' in text: return 'reveal'
    if len(words) <= 4 and text.strip()[-1:] in '.!': return 'punch'
    mood = BEAT_MOOD.get((sec, beat))
    if mood: return mood
    if text.strip().endswith('?'): return 'ask'
    if NUM.search(text): return 'number'
    return 'narrate'

def main():
    build, out = sys.argv[1], sys.argv[2]
    extra = sys.argv[sys.argv.index('--extra') + 1] if '--extra' in sys.argv else None
    rows = []
    def add(sec, beat, script):
        for i, ln in enumerate(script['lines']):
            t = ln['text'].strip(); st = style(sec, beat, t); ex, cf = STYLES[st]
            lid = f'{sec}__{beat}__{i:02d}'
            rows.append({'id': lid, 'sec': sec, 'beat': beat, 'i': i, 'text': t, 'style': st, 'exag': ex, 'cfg': cf,
                         'seed': zlib.crc32(lid.encode()) % 10000, 'gap': ln.get('gap', script.get('gap', .3))})
    for sec in SECTIONS:
        vo = os.path.join(build, sec, 'vo')
        for beat in sorted(os.listdir(vo)):
            p = os.path.join(vo, beat, 'script.json')
            if os.path.exists(p): add(sec, beat, json.load(open(p, encoding='utf-8')))
    if extra:
        for sec, beats in json.load(open(extra, encoding='utf-8')).items():
            for beat, script in beats.items(): add(sec, beat, script)
    json.dump({'lines': rows}, open(out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    from collections import Counter
    print(len(rows), 'lines', dict(Counter(r['style'] for r in rows)))

main()
