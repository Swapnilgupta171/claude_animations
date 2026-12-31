"""timeline.json + the Short 3 storyboard (below) -> assets/shots.json (shot times and word-locked cues).
python src/shots_json.py      Run after every retime. Captions, mascot and sound read these times, so nothing else needs hand edits.
A cue is (word, offset[, k]): the k-th word in that shot starting with `word` (default the first), plus offset seconds. Plain numbers are fixed seconds."""
import json
from pathlib import Path
P = Path(__file__).resolve().parent.parent
HD, DG, MB = 'HOTEL DIVE, MAY 2026', 'DIGIDAY, MAY 2026', 'MARKETING BREW, APR 2026'
# id: (what it shows, mascot key or None, source label or None, caption y)
BOARD = {
 'n01': ('Nudge in a top hat presents a gold-framed BEST MANNERS award with his photo.', 'host', None, 1150),
 'n02': ('Closer: NOPE stamp on the plate; Nudge shrugs.', 'oops', None, 1150),
 'n03': ('Globe, lens, his photo as a pin; the two quoted words on a clipping.', None, MB, 1150),
 'n04': ('His face, big, with bolts.', None, None, 1150),
 's04': ('Suitcase and luggage tag, OFFICIAL stamp.', None, HD, 1150), 's05': ('Island hopping map.', None, HD, 1150),
 's01': ('Phone, LIVE, the 12-hour timer.', None, HD, 1150), 's02': ('Script into the shredder.', None, DG, 1150),
 'w08': ('Worry-o-meter; small ghost goes wide-eyed.', 'insane', None, 1150), 's07': ('Podium, communications boss.', None, MB, 1150),
 's11': ('War room, ghost whispers.', 'well', DG, 1150), 's12': ('Crew picks the SAFE clip.', None, DG, 1150),
 's14': ('Film river, THE AD sign turns away.', None, None, 1150), 's15': ('Mine entrance.', None, None, 1150), 's16': ('Gold pan.', None, None, 1150),
 's17': ('12-hour clock.', None, None, 1150), 's18': ('Timeline, scissors.', None, None, 1150),
 's20': ('Beach, big ghost shows the clip on the phone.', 'vac', None, 1610), 'n19': ('The clip close up; AD label lands; ghost smug.', 'smug', None, 1150),
}
CUES = {
 'n01': dict(name=('IShowSpeed', 0), well=('well-mannered', 0)), 'n02': dict(nobody=('nobody', 0)), 'n03': dict(extreme=('"extreme', 0), cult=('cultures', 0)), 'n04': dict(guy=('guy', 0)),
 's04': dict(speed=('him', 0), official=('official', 0), travel=('travel', 0), partner=('partner', 0)),
 's05': dict(send=('send', 0), island=('island', 0), hop=('hopping', 0), across=('across', 0), carib=('Caribbean', 0)),
 's01': dict(spons=0, twelve=('twelve', 0), live=('hours', 0)), 's02': dict(gave=('With', 0), no=('no', 0), script=('script', 0)),
 'w08': dict(worried=('worried', 0)), 's07': dict(frm=('Their', 0), comms=('communications', 0), boss=('boss', 0), know=('know', 0)),
 's11': dict(they=('They', 0), built=('built', 0), war=('war', 0), room=('room', 0), their=('their', 0), word=('word', 0)),
 's12': dict(people=('People', 0), watch=('watching', 0), stream=('stream', 0), pick=('picking', 0), safe=('safest', 0), moments=('moments', 0), post=('post', 0), social=('post', .35)),
 's14': dict(because=('Because', 0), stream=('stream', 0), isnt=("isn't", 0), ad=('ad', 0)), 's15': dict(stream=('stream', 0), mine=('mine', 0)), 's16': dict(clips=('clips', 0), gold=('gold', 0)),
 's17': dict(chaos=('chaos', 0), twelve=('twelve', 0), hours=('hours', 0)), 's18': dict(only=('only', 0), need=('need', 0), good=('good', 0), bits=('bits', 0)),
 's20': dict(new=('So', 0), looks=('clip', 0), guy=('him', 0), really=('on', 0), vac=('vacation', 0)), 'n19': dict(was=('was', 0), ad=('ad', 0)),
}
def main():
    tl = json.loads((P/'timeline.json').read_text()); out = []
    for t in tl['shots']:
        what, key, src, cy = BOARD[t['id']]; c = {}
        for k, v in CUES.get(t['id'], {}).items():
            if isinstance(v, tuple):
                ws = [w for w in t['words'] if w[0].lower().startswith(v[0].lower())]
                if len(ws) <= (v[2] if len(v) > 2 else 0): raise SystemExit(f"cue word missing: {t['id']} {v}")
                v = ws[v[2] if len(v) > 2 else 0][1] + v[1]
            c[k] = round(max(0, v), 3)
        line = ' '.join(w[0] for w in t['words'])
        out.append(dict(id=t['id'], t0=t['t0'], d=t['d'], voice=t['lines'], line=line, shows=what, cues=c, source=src,
                        caption=dict(x=540, y=cy, size=104), mascot=dict(key=key) if key else dict(absent=True)))
    (P/'assets'/'shots.json').write_text(json.dumps(dict(title='The most well-mannered streamer on earth', total=tl['end'], shots=out), indent=1, ensure_ascii=False), encoding='utf8')
    print('shots.json', len(out), 'shots, end', tl['end'])
if __name__ == '__main__': main()
