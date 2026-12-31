"""timeline.json + the Short 3 storyboard (below) -> assets/shots.json (shot times and word-locked cues).
python src/shots_json.py      Run after every retime. Captions, mascot and sound read these times, so nothing else needs hand edits.
A cue is (word, offset[, k]): the k-th word in that shot starting with `word` (default the first), plus offset seconds. Plain numbers are fixed seconds."""
import json
from pathlib import Path
P = Path(__file__).resolve().parent.parent
HD, DG = 'HOTEL DIVE, MAY 2026', 'DIGIDAY, MAY 2026'
# id: (what it shows, mascot key or None, source label or None, caption y)
BOARD = {
 's01': ('His photo on a phone with LIVE; SPONSORED tag slaps on; a 12-hour timer races while sun and moon swing over.', None, HD, 1150),
 's02': ('A fat SCRIPT binder drops into a paper shredder; strips spill out on "script".', None, None, 1150),
 's03': ('Tear-off calendar: pages rip away until APRIL 2026; palm outside the window.', None, None, 1150),
 's04': ('A suitcase; a luggage tag swings in with his photo; OFFICIAL stamp; TRAVEL PARTNER on the tag.', None, HD, 1150),
 's05': ('Sea map, drawn islands; his photo card hops island to island on a dotted arc.', None, HD, 1150),
 's06': ('Sponsor RULES clipboard: SCRIPT and PRODUCT PLACEMENT lines get struck out, a NOT REQUIRED stamp.', None, DG, 1150),
 's07': ('Press podium, nameplate COMMUNICATIONS, a generic exec at mics, flashbulbs.', None, DG, 1150),
 's08': ('INSANE-O-METER dial swings to the red; small ghost goes wide-eyed.', 'insane', None, 1150),
 's09': ('HIRED poster with his photo; on "chaos" the office around it explodes: chairs, papers, bolts.', None, None, 1150),
 's10': ('Race gate: the latch drops on "let", the card shoots off into the distance with speed lines.', None, None, 1150),
 's11': ('Dark war room: map table, monitor wall, red lamp. Ghost peeks in and whispers; WAR ROOM stencil lights; THEIR WORD tag.', 'well', DG, 1150),
 's12': ('War room crew at desks watching the stream; a claw picks the SAFE clip tile off the belt; it flies into a phone: POST.', None, DG, 1150),
 's13': ('Big ghost detective on the yellow spot; his photo card ricochets wildly around the frame.', 'why', None, 1610),
 's14': ('A river of film labelled STREAM; a THE AD signpost spins and points away from it.', None, None, 1150),
 's15': ('A mine entrance: THE STREAM over the beams; a cart rolls out, lantern swings.', None, None, 1150),
 's16': ('Gold pan: grit washes away, clip tiles glint as gold nuggets.', None, None, 1150),
 's17': ('A 12-hour clock, his photo in the middle, hand whirls round, chaos doodles orbit.', None, None, 1150),
 's18': ('A long grey 12-hour timeline; scissors snip out three bright bits that pop up.', None, None, 1150),
 's19': ('Old TV ad: cheesy starburst, pointing hand, BOOK NOW flashing.', None, None, 1150),
 's20': ('Beach. Big ghost in sun hat and lei holds a phone with his vacation postcard; sunglasses drop on "vacation".', 'vac', None, 1610),
}
CUES = {
 's01': dict(exp=('Expedia', 0), spons=('sponsored', 0), twelve=('twelve', 0), live=('livestream', 0)),
 's02': dict(gave=('gave', 0), no=('no', 0), script=('script', 0)),
 's03': dict(april=('April', 0), year=('2026', 0)),
 's04': dict(speed=('IShowSpeed', 0), official=('official', 0), travel=('travel', 0), partner=('partner', 0)),
 's05': dict(send=('send', 0), island=('island', 0), hop=('hopping', 0), across=('across', 0), carib=('Caribbean', 0)),
 's06': dict(no1=('No', 0), script=('script', 0), no2=('No', 0, 1), req=('required', 0), prod=('product', 0), place=('placement', 0)),
 's07': dict(frm=('from', 0), exp=("Expedia's", 0), comms=('communications', 0), boss=('boss', 0)),
 's08': dict(sounds=('Sounds', 0), insane=('insane', 0), right=('right', 0)),
 's09': dict(hire=('hire', 0), man=('man', 0), famous=('famous', 0), chaos=('chaos', 0)),
 's10': dict(just=('just', 0), let=('let', 0), go=('go', 0)),
 's11': dict(well=('Well', 0), they=('They', 0), built=('built', 0), war=('war', 0), room=('room', 0), their=('their', 0), word=('word', 0)),
 's12': dict(people=('People', 0), watch=('watching', 0), stream=('stream', 0), pick=('picking', 0), safe=('safest', 0), moments=('moments', 0), post=('post', 0), social=('social', 0)),
 's13': dict(why=('why', -.08), run=('run', 0), wild=('wild', 0)),
 's14': dict(because=('Because', 0), stream=('stream', 0), isnt=("isn't", 0), ad=('ad', 0)),
 's15': dict(stream=('stream', 0), mine=('mine', 0)),
 's16': dict(clips=('clips', 0), gold=('gold', 0)),
 's17': dict(chaos=('chaos', 0), twelve=('twelve', 0), hours=('hours', 0)),
 's18': dict(only=('only', 0), need=('need', 0), good=('good', 0), bits=('bits', 0)),
 's19': dict(old=('Old', 0), ads=('ads', 0), said=('said', 0), book=('book', 0), now=('now', 0)),
 's20': dict(new=('new', 0), just=('just', 0), looks=('looks', 0), guy=('guy', 0), having=('having', 0), really=('really', 0), good=('good', 0), vac=('vacation', 0)),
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
    (P/'assets'/'shots.json').write_text(json.dumps(dict(title='The new way brands are buying streamers', total=tl['end'], shots=out), indent=1, ensure_ascii=False), encoding='utf8')
    print('shots.json', len(out), 'shots, end', tl['end'])
if __name__ == '__main__': main()
