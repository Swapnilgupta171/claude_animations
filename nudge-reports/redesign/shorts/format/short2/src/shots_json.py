"""timeline.json + the Short 2 storyboard (below) -> assets/shots.json (shot times and word-locked cues).
python src/shots_json.py      Run after every retime. Captions, mascot and sound read these times, so nothing else needs hand edits.
A cue is (word, offset[, k]): the k-th word in that shot starting with `word` (default the first), plus offset seconds. Plain numbers are fixed seconds."""
import json
from pathlib import Path
P = Path(__file__).resolve().parent.parent
# id: (what it shows, mascot key or None, source label or None, caption y)
BOARD = {
 's01': ('Roadside: his little red car coughs, the hood pops, steam. He grabs his head.', None, None, 1150),
 's02': ('Yellow burst: he holds up a longboard, then a juice bottle. Grin grows.', None, None, 1150),
 's03': ('Open road: a 2020 road sign, then he rolls in on the board, filming himself.', None, None, 1150),
 's04': ('Selfie screen: he sips the juice, eyes shut, music notes drift, head nods.', None, None, 1150),
 's05': ('A tiny screen on a stand plays the clip, the bar runs out, replay. Ghost shrugs.', 'shrug', None, 1150),
 's06': ('Red burst: copies of the clip pop up on phones everywhere.', None, None, 1150),
 's07': ('Record player: dust blows off the old record, a week ticks by, a stream counter runs up.', None, 'BILLBOARD VIA ABC7, OCT 2020', 1150),
 's08': ('His front door: knock knock, a coupon slides under the door and gets a big NO.', None, None, 1150),
 's09': ('Street: a pickup skids in, dust. He drops his jaw in the doorway.', None, None, 1150),
 's10': ('Close on the truck: a bow pops on the hood, bottles fill the back.', None, 'ABC7, OCT 2020', 1150),
 's11': ('Ghost detective on the yellow spot, a toy truck drives round a question mark.', 'why', None, 1610),
 's12': ('The truck with a giant thank-you card; pull back: it is inside a phone that is filming.', None, None, 1150),
 's13': ('Phone labelled VIDEO 1 plays his skate clip; a HIS stamp lands.', None, None, 1150),
 's14': ('Phone labelled VIDEO 2: a spotlight, a caped juice bottle flexes on the truck.', None, None, 1150),
 's15': ('Office corridor: a man in a suit wobbles past on a skateboard with a bottle.', None, None, 1150),
 's16': ('Cork board: the pinned PLAN for video 1 tears off and flutters away. Ghost shrugs.', 'plan', None, 1150),
 's17': ('Stopwatch spins faster, very, very; the truck blasts through with a VIDEO 2 flag.', None, None, 1150),
 's18': ('Sunset: he sits on the tailgate, sipping, board leaning on the wheel. Quiet.', None, None, 1150),
 's19': ('Big ghost detective holds the bottle; a chalk tally counts what he said; on "Twice" the bottle sprays him.', 'who', None, 1610),
}
CUES = {
 's01': dict(broke=('broke', 0), down=('down', 0)),
 's02': dict(board=('skateboard', 0), juice=('juice', 0), bottle=('bottle', 0)),
 's03': dict(year=('2020', 0), nate=('Nathan', 0), films=('films', 0), roll=('rolling', 0), road=('road', 0)),
 's04': dict(drink=('drinking', 0), ocean=('Ocean', 0), music=('Fleetwood', 0), playing=('playing', 0)),
 's05': dict(it=('it.', 0), whole=('whole', 0), video=('video', 0)),
 's06': dict(goes=('goes', 0), every=('everywhere', 0)),
 's07': dict(week=('week', 0), old=('old', 0), eight=('eight', 0), streams=('streams', 0), us=('US', 0)),
 's08': dict(brand=('brand', 0), dont=("don't", 0), send=('send', 0), coupon=('coupon', 0)),
 's09': dict(truck=('truck', 0), send=('send', 0)),
 's10': dict(new=('new', 0), back=('back', 0), full=('full', 0), juice=('juice', 0)),
 's11': dict(why=('why', -.08), truck=('truck', 0)),
 's12': dict(thanks=('thank', 0), big=('big', 0), video=('another', 0)),
 's13': dict(first=('first', 0), his=('his', 0)),
 's14': dict(second=('second', 0), hero=('hero', 0), hero2=('hero', 0, 1), juice=('juice', 0), company=('company', 0)),
 's15': dict(ceo=('CEO', 0), joined=('joined', 0)),
 's16': dict(cant=("can't", 0), plan=('plan', 0), first=('first', 0)),
 's17': dict(v1=('very', 0), v2=('very', 0, 1), fast=('fast', 0), second=('second', 0)),
 's18': dict(got=('got', 0), truck=('truck', 0)),
 's19': dict(got=('got', 0), me=('me', 0), saying=('saying', 0), ocean=('Ocean', 0), spray=('Spray', 0), twice=('Twice', 0)),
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
    (P/'assets'/'shots.json').write_text(json.dumps(dict(title='He Drank Juice on a Skateboard... and Got a Truck', total=tl['end'], shots=out), indent=1, ensure_ascii=False), encoding='utf8')
    print('shots.json', len(out), 'shots, end', tl['end'])
if __name__ == '__main__': main()
