"""timeline.json + the Short 5 storyboard (below) -> assets/shots.json (shot times and word-locked cues).
python src/shots_json.py      Run after every retime. Captions, mascot and sound read these times, so nothing else needs hand edits.
A cue is (word, offset[, k]): the k-th word in that shot starting with `word` (default the first), plus offset seconds. Plain numbers are fixed seconds."""
import json
from pathlib import Path
P = Path(__file__).resolve().parent.parent
# Source labels. The court is never named on screen (the case may have moved); the filing is "the complaint".
LS, FOS = 'THE COMPLAINT (CONSUMER GROUP), JUNE 2026', 'FRONT OFFICE SPORTS, 26 JUN 2026'
# id: (what it shows, mascot key or None, source label or None, caption y)
BOARD = {
 's01': ('Our AD character (a red box with legs, megaphone, BUY NOW) yells; on "doesn\'t" a disguise drops on him (cap, glasses, moustache) and the loud red world turns calm; "hey guys :)".', None, None, 1330),
 's02': ('A sketched INSTRUCTIONS booklet slams onto a desk under a lamp, pages flutter.', None, None, 1330),
 's03': ('The booklet is clipped onto a tall tied stack of legal paper marked LAWSUIT. Small ghost pops up, surprised.', 'law', None, 1290),
 's04': ('A wall calendar: months flip, JUNE lands, 2026 stamps.', None, None, 1330),
 's05': ('A generic consumer group marches with a banner and a rolled filing; on "sues" it flies right; on "betting site" cut to a generic betting-site screen (dice, chips, arrows; no brand) that the filing slaps onto.', None, LS, 1330),
 's06': ('ALLEGED board (dashed colourless sketch): a poster films a clip, $1 coin, view counter to 1,000, clips fly out.', None, LS, 1200),
 's07': ('ALLEGED board: a sleeve hands the poster a GUIDE booklet; it opens.', None, LS, 1200),
 's08': ('A sketched page RULE 1 slaps onto the cork board under ALLEGED tape.', None, LS, 1200),
 's09': ('ALLEGED board: a sketched phone builds a profile; on "quote" the exact words card: "authentic and trustworthy".', None, LS, 1200),
 's10': ('RULE 2 page slaps in from the other side.', None, LS, 1200),
 's11': ('ALLEGED board: a phone with a thermometer warming up, DAY 1-2-3 ticks; on "looks" zoom to a feed of ordinary posts.', None, LS, 1200),
 's12': ('RULE 3 page drops from above.', None, LS, 1200),
 's13': ('"Quote." the guide opens, giant quote marks. From "Do" the exact-words card, words land as said; small ghost whispers.', 'wsp', LS, 1200),
 's14': ('Ghost unrolls a long ALLEGED tape across the three pinned sketch rules.', 'alg', None, 1000),
 's15': ('Generic balance scales wobble level; NOT PROVEN stamp slams (no court named).', None, None, 1330),
 's16': ('The same generic betting-site screen; a big magnifier labelled AUDIT sweeps a row of promo clips.', None, FOS, 1330),
 's17': ('Big ghost detective on the red spot; the profile, the DAY 1-3 calendar and the guide orbit him.', 'why', None, 1640),
 's18': ('A viewer on the couch; the loud AD character marches in; a shield pops up on "guard" and he bonks off it on "up".', None, None, 1330),
 's19': ('The shield drops; cut to the phone feed: a random guy with cereal waves, hearts, the thumb taps like.', None, None, 1330),
 's20': ('Phone: the AD character yells; a thumb taps SKIP and he is flung out of the screen.', None, None, 1330),
 's21': ('Outro: big ghost, mischievous; the disguised AD character strolls in waving; ghost points at him on "person", smug to camera.', 'out', None, 1660),
}
CUES = {
 's01': dict(make=('make', 0), ad=('ad', 0), doesnt=("doesn't", 0), look=('look', 0), ad2=('ad', 0, 1)),
 's02': dict(inst=('instructions', 0)),
 's03': dict(law=('lawsuit', 0)),
 's04': dict(june=('June', 0), yr=('2026', 0)),
 's05': dict(cons=('consumer', 0), sues=('sues', 0), bet=('betting', 0), poly=('Polymarket', 0)),
 's06': dict(claims=('claims', 0), paid=('paid', 0), dollar=('dollar', 0), thou=('thousand', 0), views=('views', 0), post=('post', 0), clips=('clips', 0)),
 's07': dict(claims=('claims', 0), got=('got', 0), guide=('guide', 0)),
 's08': dict(one=('one', 0)),
 's09': dict(profile=('profile', 0), feels=('feels', 0), quote=('quote', 0), auth=('"authentic', 0), trust=('trustworthy', 0)),
 's10': dict(two=('two', 0)),
 's11': dict(warm=('Warm', 0), three=('three', 0), days=('days', 0), looks=('looks', 0), normal=('normal', 0)),
 's12': dict(three=('three', 0)),
 's13': dict(quote=('Quote', 0), do=('"Do', 0), no=('NOT', 0), videos=('videos', 0), feel=('feel', 0), ads=('ads', 0), promo=('promotions', 0)),
 's14': dict(now=('Now', 0), alleg=('allegations', 0)),
 's15': dict(nothing=("Nothing's", 0), proven=('proven', 0), court=('court', 0)),
 's16': dict(poly=('Polymarket', 0), says=('says', 0), audit=('auditing', 0), content=('content', 0)),
 's17': dict(why=('why', -.05), bother=('bother', 0), that=('that?', 0)),
 's18': dict(because=('Because', 0), guard=('guard', 0), up=('up', 0), ads=('ads', 0)),
 's19': dict(dont=("don't", 0), random=('random', 0), guy=('guy', 0), feed=('feed', 0)),
 's20': dict(skip=('skip', 0), ads=('ads', 0)),
 's21': dict(nobody=('Nobody', 0), skips=('skips', 0), normal=('normal', 0), person=('person', 0)),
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
    (P/'assets'/'shots.json').write_text(json.dumps(dict(title="How To Make An Ad That Doesn't Look Like One", total=tl['end'], shots=out), indent=1, ensure_ascii=False), encoding='utf8')
    print('shots.json', len(out), 'shots, end', tl['end'])
if __name__ == '__main__': main()
