"""timeline.json + the Short 4 storyboard (below) -> assets/shots.json (shot times and word-locked cues).
python src/shots_json.py      Run after every retime. Captions, mascot and sound read these times, so nothing else needs hand edits.
A cue is (word, offset[, k]): the k-th word in that shot starting with `word` (default the first), plus offset seconds. Plain numbers are fixed seconds."""
import json
from pathlib import Path
P = Path(__file__).resolve().parent.parent
ST, FTC = 'PRINCETON STUDY (MATHUR ET AL.), 2018', 'FTC, DISCLOSURES 101, 2019'
# id: (what it shows, mascot key or None, source label or None, caption y)
BOARD = {
 's01': ('Ten video thumbnails on a wall, each a creator holding up a product. On "nine" nine of them get a zip across the mouth; one waves an AD flag. 9/10 counter.', None, ST, 1150),
 's02': ('Two researchers in a night archive; a cart of video tapes rolls by, a counter climbs to 515,999 VIDEOS.', None, ST, 1150),
 's03': ('A big magnifier sweeps a sea of tiny tiles; under the lens chain links glow; 3,472 HAD LINKS tag drops.', None, ST, 1150),
 's04': ('The machine: a cursor clicks a link (click), a shopping bag drops (buy), a pie slides out a slice to the creator (cut).', None, None, 1150),
 's05': ('The creator happily eats the slice; FINE stamp. On "say so" he flips a sign: I GET A CUT. Small ghost, sarcastic.', 'fine', FTC, 1150),
 's06': ('A generic video page: player on top, title bars, then the description box; page scrolls, a lamp swings to the description.', None, ST, 1150),
 's07': ('Ten creators in a row, nine with tape over their mouths, ONE raises an AD sign. 1 IN 10. Small ghost whispers.', 'whisp', ST, 1150),
 's08': ('A cork pin board of 100 pinned cards; seven flip to yellow AD on "seven". 7% counter.', None, ST, 1150),
 's09': ('A dusty file box stamped 2017 slides off a shelf; dust puffs; DATA: AUG-SEP 2017 tag.', None, ST, 1150),
 's10': ('A reading scanner beam runs down description text (TEXT ONLY); on "out loud" the video above speaks with sound waves: ?', None, ST, 1150),
 's11': ('Big ghost detective on the red spot, magnifier up, a blank description slip spins past.', 'why', None, 1610),
 's12': ('The creator hugs a blender, heart eyes, bubble I LOVE THIS; a RECOMMENDATION ribbon pins on.', None, None, 1150),
 's13': ('Same creator, same blender: a price tag drops, cash register drawer slams, coins fly to him; SALES PITCH banner.', None, None, 1150),
 's14': ('Two identical blenders side by side, an equals sign stamps between them; both whir.', None, None, 1150),
 's15': ('A viewer in bed, phone light on the face; on the phone a creator with the blender and hearts; trust meter fills.', None, None, 1150),
 's16': ('A thumb drags the phone page down to the description; a highlighter marks a line with a link.', None, None, 1150),
 's17': ('Outro. Big ghost, caught: hides a blender behind his back on "Yeah", then points down at his own description on "Mine too", wink.', 'mine', None, 1610),
}
CUES = {
 's01': dict(nine=('nine', 0), ten=('ten', 0), didnt=("didn't", 0), tell=('tell', 0)),
 's02': dict(prin=('Princeton', 0), went=('went', 0), half=('half', 0), mil=('million', 0), vids=('videos', 0)),
 's03': dict(look=('looking', 0), one=('one', 0), aff=('Affiliate', 0), links=('links', 0)),
 's04': dict(when=('when', 0), click=('click', 0), buy=('buy', 0), creator=('creator', 0), cut=('cut', 0)),
 's05': dict(cut=('cut', 0), fine=('fine', 0), just=('just', 0), supposed=('supposed', 0), say=('say', 0)),
 's06': dict(videos=('videos', 0), links=('links', 0), many=('many', 0), said=('said', 0), desc=('description', 0)),
 's07': dict(one=('one', 0), ten=('ten', 0)),
 's08': dict(pin=('Pinterest', 0), seven=('seven', 0), pct=('percent', 0)),
 's09': dict(now=('Now', 0), year=('2017', 0), data=('data', 0)),
 's10': dict(only=('only', 0), read=('read', 0), text=('text', 0), maybe=('maybe', 0), said=('said', 0), loud=('loud', 0)),
 's11': dict(why=('why', -.05), leave=('leave', 0), out=('out', 0)),
 's12': dict(because=('Because', 0), love=('love', 0), rec=('recommendation', 0)),
 's13': dict(love=('love', 0), paid=('paid', 0), buy=('buy', 0), sales=('sales', 0), pitch=('pitch', 0)),
 's14': dict(same=('Same', 0), blender=('blender', 0)),
 's15': dict(trust=('trust', 0), some=('somebody', 0), fav=('favorite', 0), blender=('blender', 0)),
 's16': dict(scroll=('scroll', 0), down=('down', 0), read=('Read', 0), desc=('description', 0)),
 's17': dict(yeah=('Yeah', 0), mine=('Mine', 0), too=('too', 0)),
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
    (P/'assets'/'shots.json').write_text(json.dumps(dict(title="Nobody Tells You It's an Ad", total=tl['end'], shots=out), indent=1, ensure_ascii=False), encoding='utf8')
    print('shots.json', len(out), 'shots, end', tl['end'])
if __name__ == '__main__': main()
