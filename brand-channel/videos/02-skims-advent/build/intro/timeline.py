# Builds timeline.json: the order of clips and narration blocks for Step 2, with absolute times.
import json, os
B = os.path.dirname(os.path.abspath(__file__)); CUT = os.path.join(B, '..', '..', 'clips', 'cut')
SEQ = [
 ('clip', 'K08a', [('K08a.mp4', 0.00, 5.65)], 'h', 'TODAY on YouTube, Nov 2026', 'Kim Kardashian\u2019s Skims\u2026 went viral for all the wrong reasons.'),
 ('vo', 'v1'),
 ('clip', 'K03', [('K03L.mp4', 12.20, 16.45)], 'h', 'Haylo Hayley on YouTube, Nov 2026', 'What is this? A bra strap made into a hair tie.'),
 ('clip', 'K13', [('K13.mp4', 1.90, 6.15)], 'v', '@lodixonn on TikTok, Nov 2026', 'They spent all their money on packaging.'),
 ('clip', 'K02', [('K02L.mp4', 6.00, 8.95)], 'h', 'Kiki Chanel on YouTube, Nov 2026', 'Holiday essentials\u2026 they think we\u2019re stupid.'),
 ('vo', 'v2'),
 ('clip', 'K16', [('K16L.mp4', 6.30, 10.10)], 'h', 'anna oop on YouTube, Nov 2026', 'There\u2019s a massive update. Skims actually caved!'),
 ('vo', 'v3'),
 ('clip', 'K06', [('K06q.mp4', 0.00, 1.45), ('K06.mp4', 3.75, 8.20)], 'v', 'TMZ on Instagram, Nov 2026', 'TMZ reporter: What do you want to say to the haters?|Emma Grede: I don\u2019t worry about that. It\u2019s a new day.'),
 ('vo', 'v4'), ('vo', 'v5'), ('vo', 'v6'), ('vo', 'v7'),
]
MUTE = {'K02': [(8.22, 8.62)]}   # source-time ranges to silence (a swear word)
t = 0.0; segs = []; lines = []
for s in SEQ:
    if s[0] == 'vo':
        L = json.load(open(os.path.join(B, 'vo', s[1], 'data', 'lines.json')))
        segs.append({'kind': 'vo', 'id': s[1], 'start': round(t, 3), 'dur': L['duration']})
        for ln in L['lines']: lines.append({'vo': s[1], 'text': ln['text'], 'start': round(t + ln['start'], 3), 'end': round(t + ln['end'], 3)})
        t += L['duration']
    else:
        parts = [{'file': f, 'in': a, 'out': b, 'at': None} for f, a, b in s[2]]; d = 0
        for p in parts: p['at'] = round(t + d, 3); d += p['out'] - p['in']
        segs.append({'kind': 'clip', 'id': s[1], 'start': round(t, 3), 'dur': round(d, 3), 'parts': parts, 'shape': s[3], 'credit': s[4], 'quote': s[5], 'mute': MUTE.get(s[1], [])})
        t += d
json.dump({'duration': round(t, 3), 'segs': segs, 'lines': lines}, open(os.path.join(B, 'timeline.json'), 'w'), indent=1)
for g in segs: print(f"{g['start']:7.2f} {g['dur']:6.2f} {g['kind']:4s} {g['id']}")
print('total', round(t, 2))
