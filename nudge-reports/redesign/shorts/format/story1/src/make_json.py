"""Builds ../shots.json: the shot list the director reads. Durations come from TIMES (edit there)."""
import json
from pathlib import Path
H = Path(__file__).resolve().parent.parent
DIG, BLO = 'DIGIDAY, MAY 2025', 'BLOOMBERG, OCT 2025'
A = lambda words, key, x=500, y=1150, size=104: dict(words=words, key=key, x=x, y=y, size=size)
NONE = dict(absent=True)
def M(key, where, x, y, pose, look, costume=(), scale=.42, hands=None, talk=True, note=''):
    return dict(absent=False, key=key, where=where, x=x, y=y, rig_scale=scale, pose=pose, look=look, costume=list(costume), hands=hands or 'pose default', talks=talk, note=note)
DET = ['fedora', 'beard']
# id, file, voice ids, spoken, d, still, caption, source, mascot, camera, moves, sound, transition
S = [
 ('s01','01-never-searched.png',['a1'],'You never searched for IShowSpeed.',2.1,.97,A(['NEVER','searched'],0),None,NONE,'Medium, straight on','His name types itself into the search bar, then a red zero stamps in. The cat sleeps through it.','Key clicks, then a soft stamp on the zero','Hard cut'),
 ('s02','02-know-his-face.png',['a2'],'So why do you know his face?',1.9,.75,A(['know','his','FACE'],2,540),None,M('feed','small, bottom left',236,1690,'skeptical','up at the phone'),'Over the shoulder','The streamer bursts out of the phone waving like an old friend. The kid jolts back.','Pop on the burst','Hard cut'),
 ('s03','03-five-and-a-half-hours.png',['b1'],'His Shanghai stream ran more than five and a half hours.',3.2,.9,A(['five','and','a','HALF'],3),None,NONE,'Wide, outdoors at night','He jogs down a red road that is his own progress bar. The timer races to 5:39:54 and the hour signs pop up.','Fast clock ticking','Hard cut'),
 ('s04','04-you-didnt-sit.png',['b2','b3'],"You didn't sit through that. You didn't have to.",2.6,.86,A(["didn't",'HAVE','to'],1),None,M('cinema','in the scene, left cinema seat',234,1052,'front','bored, ahead',scale=.5,hands='none',note='popcorn is drawn over him'),'Medium, facing the seats','Your seat grows cobwebs while a skeleton keeps chewing popcorn. On the second sentence, your ticket tears in half.','Paper rip on "have to"','Hard cut'),
 ('s05','05-somebody-else.png',['c1'],'Somebody else did.',1.5,.6,A(['somebody','ELSE'],1,540,1590),None,M('who','BIG, centre',480,1476,'front','at us',DET+['magnifier'],1.0,'R grip, L relaxed'),'Big mascot, slow push in','The mascot is suddenly a detective. Scissors snip at the hanging film behind him.','Two scissor snips','Hard cut, music dips'),
 ('s06','06-the-loudest-few.png',['c2'],'They cut out a few seconds, the loudest few, and posted it.',3.2,.72,A(['the','LOUDEST','few'],1,480),None,NONE,'Close, seen from inside his monitor','A sleepless clipper snips the one loud moment out of the film. On "posted" the clip shoots up and away.','Snip, then a whoosh on "posted"','The clip flies up, hard cut'),
 ('s07','07-then-another.png',['c3','c4'],'Then another account did it. Then another.',2.4,.96,A(['then','ANOTHER'],1,540),None,NONE,'Camera pulls back twice','We pull out of one phone and find it inside another phone, and then another.','Two rising pops, one per pull','Hard cut'),
 ('s08','08-called-clippers.png',['d1','d2'],"They're called clippers. And this can be a paid job.",3.0,.84,A(['a','PAID','job'],1),None,M('job','small, bottom left',210,1700,'aha','up at the clipper',DET,.36,'R pointing, L relaxed'),'Wide, full body','He strolls to the office with giant scissors and a tie over his hoodie. His staff card swings in on "paid job".','Card slap','Hard cut'),
 ('s09','09-one-to-five-dollars.png',['d3'],'Digiday says marketers usually pay one to five dollars per thousand views.',4.8,.93,A(['per','THOUSAND'],1),DIG,M('pay','small, bottom left',210,1704,'curious','up at the scales',DET+['magnifier'],.36,'R grip, L none'),'Medium, shop counter','A marketer weighs a jar of a thousand eyeballs against dollar bills. The scale tips as the bills land.','Coin clink on each bill','Hard cut'),
 ('s10','10-more-than-a-thousand.png',['e1','e2'],'MrBeast? Bloomberg says he has more than a thousand of them.',3.7,.85,A(['more','than','a','THOUSAND'],3),BLO,M('crowd','hidden in the front row of the crowd',756,1105,'front','at us',DET,.29,'none',False,'joke for people who rewatch; needs no lip sync'),'From behind a director chair','The chair shows only a name. The camera drops back and the hill behind it fills with people waving scissors.','Crowd of snips building','Hard cut'),
 ('s11','11-founder-still-edits.png',['e3'],'And the guy who runs one big clipping company still edits for Speed.',4.0,.93,A(['still','EDITS'],1),BLO,M('peek','small, peeking round the desk',220,1726,'surprised','up at the desk',DET,.37,'none'),'Medium, corner office','The founder sits in the big chair, cutting film himself. A box marked SPEED slides in over the brass company plate.','Snips, then a box thud','Hard cut, music drops out at the end'),
 ('s12','12-why-does-it-work.png',['f1'],'So why does it work?',1.9,.7,A(['WHY','does','it','work'],0,520,1590),None,M('close','EXTREME CLOSE-UP, cropped by the frame',270,2050,'front','at us',DET,1.96,'none',note='rig frame rendered at 1.75, drawn at 1.12. The eye inside the lens is drawn in code'),'Extreme close-up, the one big push','A magnifying glass slides over his good eye and it swells.','Silence, then a low boing','Hard cut'),
 ('s13','13-never-see-a-campaign.png',['f2'],'Because you never see a campaign.',1.9,.36,A(['you','never','SEE'],2),None,M('bench','in the scene, on the bench',330,985,'skeptical','side-eye at the bushes',(),.41,note='plain again: the disguise is off'),'Over the shoulders of two hiding marketers','Eyes peek from the hedge behind the kid. He looks up, and the big CAMPAIGN sign drops out of sight.','Leaf rustle','Hard cut'),
 ('s14','14-five-accounts-before-lunch.png',['f3'],'You see one face, on five different accounts, before lunch.',3.5,.93,A(['FIVE','accounts'],0,520),None,NONE,'Top down','Five strangers push phones over an untouched sandwich, one by one. Every screen shows the same face.','Five quick taps','Hard cut'),
 ('s15','15-your-brain-goes-huh.png',['f4','f5','f6'],"And your brain goes... huh. Everyone's watching this guy.",3.8,.94,A(['HUH'],0,562),None,M('brain','small, bottom left',218,1720,'reveal','up at the head'),'Close on the kid','His hair flips open like a lid. A tiny clerk counts five screens and writes "= everyone".','Lid creak, chalk ticks','Hard cut'),
 ('s16','16-you-didnt-find-him.png',['g1'],"You didn't find him.",1.8,.85,A(["didn't",'FIND','him'],1),None,M('sneak','small, bottom left',226,1716,'whisper','at us',['cap'],.36),'Medium, your front door','The kid searches the wrong way with binoculars while the streamer pops out of a parcel beside him.','Jack-in-the-box spring','Hard cut'),
 ('s17','17-you-got-delivered.png',['g2'],'You got delivered.',2.4,.9,A(['DELIVERED'],0,560,800,132),None,M('courier','medium, left foreground',216,1730,'neutral','at us',['cap'],.57,'L relaxed, R fist'),'Starts close, pulls back','We start on the kid in bed-pose from shot 1, then pull back: he is the parcel, at the streamer\'s door.','Doorbell','Loops back to shot 1'),
]
# cue: seconds, or (word, offset): first word in the shot starting with it
CUES = {
 's01': dict(type=.72, zero=('IShow', .5)), 's03': dict(five=('five', 0)), 's04': dict(rip=('have', 0)), 's06': dict(loud=('loudest', .05), post=('posted', 0)),
 's07': dict(one=('another', 0), two=('another.', 0)), 's08': dict(card=('paid', -.12)), 's09': dict(one=('one', 0), five=('five', 0), per=('per', 0)), 's10': dict(crowd=('Bloomberg', 0)),
 's11': dict(still=('still', 0), box=('edits', .1), speed=('Speed', 0)), 's12': dict(lens=('why', -.1)), 's13': dict(duck=('see', -.05)), 's14': dict(p1=('one', 0), p2=('face', 0), p3=('five', 0), p4=('different', 0), p5=('accounts', 0), lunch=('lunch', 0)),
 's15': dict(huh=('huh', 0), all=('Everyone', 0)), 's16': dict(pop=('find', 0)), 's17': dict(out=('delivered', -.2), label=('delivered', .15)),
}
TL = json.loads((H.parent / 'preview1/timeline.json').read_text()) if (H.parent / 'preview1/timeline.json').exists() else dict(shots=[])
TL = {s['id']: s for s in TL['shots']}
def cues(id):
    o = {}
    for k, v in CUES.get(id, {}).items():
        if isinstance(v, tuple):
            ws = [w for w in TL.get(id, {}).get('words', []) if w[0].lower().startswith(v[0].lower())]
            if not ws: print('no word', id, v); continue
            v = ws[0][1] + v[1]
        o[k] = round(max(0, v), 3)
    return o
def main():
    out, t = [], 0.0
    for id, f, v, line, d, still, cap, src, m, cam, mv, snd, tr in S:
        if id in TL: t, d = TL[id]['t0'], TL[id]['d']
        out.append(dict(id=id, n=int(id[1:]), fn=f'SH.{id}(t, d)', file=f, voice=v, line=line, t0=round(t, 3), d=d, still=still, cues=cues(id), caption=cap, source=src, mascot=m, camera=cam, moves=mv, sound=snd, transition=tr)); t += d
    out[16]['caption_early'] = dict(until='cue out', x=540, y=1590, why='the shot opens close on his face, so "You got" sits lower')
    (H / 'shots.json').write_text(json.dumps(dict(title='Why IShowSpeed is everywhere you look', total=round(t, 3), shots=out), indent=1, ensure_ascii=False), encoding='utf8'); print(round(t, 2), 's')
main()
