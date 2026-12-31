"""timeline.json + the storyboard's shot list -> assets/shots.json (shot times and word-locked cues).
python src/shots_json.py      Run after every retime. Captions, mascot and sound read these times, so nothing else needs hand edits.
A cue is (word, offset): the first word in that shot starting with `word`, plus offset seconds. Plain numbers are fixed seconds."""
import json
from pathlib import Path
P = Path(__file__).resolve().parent.parent
BASE = P.parent/'story1'/'shots.json'                      # read only: framing, mascot, caption anchors, notes
CUES = {
 's01': dict(type=.72, zero=('IShow', .5)), 's02': dict(face=('face', 0)), 's03': dict(five=('five', 0)), 's04': dict(rip=('have', 0)), 's06': dict(loud=('loudest', .05), post=('posted', 0)),
 's07': dict(one=('another', 0), two=('another.', 0)), 's08': dict(card=('paid', -.12)), 's09': dict(one=('one', 0), five=('five', 0), per=('per', 0)), 's10': dict(crowd=('Bloomberg', 0)),
 's11': dict(still=('still', 0), box=('edits', .1), speed=('Speed', 0)), 's12': dict(lens=('why', -.1)), 's13': dict(duck=('see', -.05)), 's14': dict(p1=('one', 0), p2=('face', 0), p3=('five', 0), p4=('different', 0), p5=('accounts', 0), lunch=('lunch', 0)),
 's15': dict(huh=('huh', 0), all=('Everyone', 0)), 's16': dict(pop=('find', 0)), 's17': dict(out=('delivered', -.2), label=('delivered', .15)),
}
def main():
    tl = json.loads((P/'timeline.json').read_text()); T = {s['id']: s for s in tl['shots']}
    base = json.loads(BASE.read_text(encoding='utf8')); out = []
    for s in base['shots']:
        q = dict(s); t = T[s['id']]; q['t0'], q['d'] = t['t0'], t['d']; q['voice'] = t['lines']; c = {}
        for k, v in CUES.get(s['id'], {}).items():
            if isinstance(v, tuple):
                ws = [w for w in t['words'] if w[0].lower().startswith(v[0].lower())]
                if not ws: raise SystemExit(f"cue word missing: {s['id']} {v}")
                v = ws[0][1] + v[1]
            c[k] = round(max(0, v), 3)
        q['cues'] = c; out.append(q)
    (P/'assets'/'shots.json').write_text(json.dumps(dict(title=base['title'], total=tl['end'], shots=out), indent=1, ensure_ascii=False), encoding='utf8')
    print('shots.json', len(out), 'shots, end', tl['end'])
if __name__ == '__main__': main()
