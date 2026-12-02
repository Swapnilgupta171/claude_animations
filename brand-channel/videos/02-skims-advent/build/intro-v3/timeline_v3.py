# Step 2 intro v2: order, trims and timing. Writes timeline_v3.json, which the scenes, the compositor and the cue builder all read.
# Everything is tied to narration lines and words (words/<vo>.json from WhisperX), so when the cloned voice replaces the
# placeholder: regenerate vo/, re-run transcribe.py on the new narration.wav files, then this script, then the rest of the build.
import json, os, re
B = os.path.dirname(os.path.abspath(__file__)); VO = os.path.normpath(os.path.join(B, '..', 'intro', 'vo')); WD = os.path.join(B, 'words')
norm = lambda w: re.sub(r"[^a-z0-9$']", '', w.lower().replace('’', "'"))
# Clips: (id, [(file, in, out)], shape, credit, quote parts, grade). Quote parts are lists of display words; a word ending in * is
# highlighted orange. Display words are matched in order to the clip's spoken words to time the word-by-word pop.
SEQ = [
 # v3: the TODAY statement plays in full first (near full-screen), then the real headlines slam in one by one over the score
 ('clip', 'K08a', [('K08a.mp4', 0.0, 6.02)], 'f', 'TODAY on YouTube, Nov 2026', [], 'base'),
 ('montage', 'hl', 5.6),
 ('vo', 'v1'),
 # v3: parts may carry a 4th value = source time where the clip's audio starts fading; the picture keeps playing to `out`,
 # so a clip never stops mid-sentence (the owner's note: "keep the video play a sec extra")
 ('clip', 'K03', [('K03L.mp4', 8.36, 10.30), ('K03L.mp4', 14.50, 15.95, 15.40)], 'h', 'Haylo Hayley on YouTube, Nov 2026', ["What is this? A hair tie? …A bra* strap*"], 'cool'),
 ('clip', 'K13', [('K13.mp4', 3.30, 6.45, 6.28)], 'v', '@lodixonn on TikTok, Nov 2026', ["…they spent all their money on the packaging*."], 'cool'),
 ('clip', 'K02', [('K02L.mp4', 6.56, 10.30, 9.42)], 'h', 'Kiki Chanel on YouTube, Nov 2026', ["‘Essentials’… they think we’re stupid*."], 'cool'),
 ('vo', 'v2'),
 ('clip', 'K16', [('K16L.mp4', 7.76, 14.15, 14.0)], 'h', 'anna oop on YouTube, Nov 2026', ["Skims actually caved*!"], 'cool'),
 ('vo', 'v3'),
 ('clip', 'K06', [('K06q.mp4', 0.08, 1.52), ('K06.mp4', 5.05, 8.40, 7.62)], 'v', 'TMZ on Instagram, Nov 2026',
  ["TMZ reporter: What do you want to say to the haters*?", "Emma Grede: I don’t worry about that*. It’s a new day."], 'cool'),
 ('vo', 'v4'), ('vo', 'v5'), ('vo', 'v6'), ('vo', 'v7'),
]
MUTE = {'K02': [(8.11, 8.73)]}          # source-time ranges to silence (a swear word); kept from v1
COLD_END = 'v4'                          # the cold open ends where this block starts
TAIL = .16                               # in the cold open, a narration block ends this long after its last word
XF_AFTER = {'v6': .3, 'v7': .3}          # gentle dissolves after the cold open; everything else is a hard cut

def words_of(name):
    p = os.path.join(WD, name + '.json'); return json.load(open(p))['words'] if os.path.exists(p) else []
def time_quote(parts_text, clip_words, t_first):
    """Match each display word to a spoken word (in order); unmatched words follow the previous one by 0.14 s."""
    out = []; j = 0
    for part in parts_text:
        speaker = re.match(r'^([^:]+): (.*)$', part); body = speaker.group(2) if speaker else part
        ws = []; last = None
        for raw in body.split(' '):
            hi = raw.endswith('*') or raw.rstrip('.,!?…').endswith('*'); disp = raw.replace('*', '')
            key = norm(disp.split('…')[-1] or disp); t = None
            for k in range(j, min(j + 6, len(clip_words))):
                if norm(clip_words[k]['w']) == key or (key and norm(clip_words[k]['w']).startswith(key[:5]) and len(key) > 4): t = clip_words[k]['s']; j = k + 1; break
            if t is None and j < len(clip_words) and last is not None: t = clip_words[j]['s']; j += 1   # positional fallback (a word the model heard differently)
            if t is None: t = (last + .14) if last is not None else t_first
            ws.append({'w': disp, 't': round(t, 3), 'hi': hi}); last = t
        out.append(ws)
    return out

t = 0.0; segs = []; lines = []; words = {}; cold = True
for s in SEQ:
    if s[0] == 'vo':
        if s[1] == COLD_END: cold = False
        L = json.load(open(os.path.join(VO, s[1], 'data', 'lines.json'))); dur = L['duration']
        if cold: dur = min(dur, max(l['end'] for l in L['lines']) + TAIL)
        segs.append({'kind': 'vo', 'id': s[1], 'start': round(t, 3), 'dur': round(dur, 3), 'xf': 0 if cold or s[1] not in XF_AFTER else XF_AFTER[s[1]], 'cold': cold})
        for ln in L['lines']: lines.append({'vo': s[1], 'text': ln['text'], 'start': round(t + ln['start'], 3), 'end': round(t + ln['end'], 3)})
        words[s[1]] = [{'w': w['w'], 's': round(t + w['s'], 3), 'e': round(t + w['e'], 3)} for w in words_of(s[1])]
        t += dur
    elif s[0] == 'montage':
        segs.append({'kind': 'montage', 'id': s[1], 'start': round(t, 3), 'dur': s[2], 'xf': 0, 'cold': True}); t += s[2]
    else:
        _, cid, prts, shape, credit, quote, grade = s
        parts = []; d = 0; cw_abs = []; rel = []
        for k, pt in enumerate(prts):
            f, a, b = pt[:3]; at = round(t + d, 3); parts.append({'file': f, 'in': a, 'out': b, 'at': at, 'fade': pt[3] if len(pt) > 3 else None})
            cw = [w for w in words_of(os.path.splitext(f)[0]) if a - .05 <= w['s'] < b]
            cw_abs += [{'w': w['w'], 's': round(at + w['s'] - a, 3), 'e': round(at + w['e'] - a, 3)} for w in cw]
            rel.append(([{'w': w['w'], 's': round(at + w['s'] - a - t, 3)} for w in cw], round(at - t + .05, 3)))   # relative to the segment start
            d += b - a
        if not quote: qwords = []
        elif len(quote) == 1: qwords = time_quote(quote, sum((r[0] for r in rel), []), rel[0][1])     # one caption across all parts
        else: qwords = [time_quote([q], rel[k][0], rel[k][1])[0] for k, q in enumerate(quote)]   # one caption per part
        segs.append({'kind': 'clip', 'id': cid, 'start': round(t, 3), 'dur': round(d, 3), 'parts': parts, 'shape': shape, 'credit': credit,
                     'quote': '|'.join(quote).replace('*', ''), 'qwords': qwords, 'words': cw_abs, 'grade': grade, 'mute': MUTE.get(cid, []), 'xf': 0, 'cold': True})
        t += d
json.dump({'duration': round(t, 3), 'segs': segs, 'lines': lines, 'words': words}, open(os.path.join(B, 'timeline_v3.json'), 'w'), indent=1)
for g in segs:
    print(f"{g['start']:7.2f} {g['dur']:6.2f} {g['kind']:4s} {g['id']:5s}", ' '.join(f"{w['w']}@{w['t']:.2f}" for q in g.get('qwords', []) for w in q))
print('total', round(t, 2))
