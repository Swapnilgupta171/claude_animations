"""Mascot performance for every shot, rendered from the untouched rig (read only).
python src/ghosts.py [shot ids]  -> assets/g/<key>_<frame>.png + assets/ghosts.json. Frame numbers are absolute (30 fps); table times are seconds into the shot."""
import json, math, sys, time
from pathlib import Path
from multiprocessing import Pool
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(P.parent.parent.parent / 'mascot' / 'rig'))
from rig import Rig
TL = json.loads((P/'timeline.json').read_text()); SH = {s['id']: s for s in TL['shots']}; FPS = 30
def w(s, word, k=0): return [a for x, a, b in SH[s]['words'] if x.lower().startswith(word.lower())][k]
def key(tab, t):
    v = tab[0][1]
    for a, x in tab:
        if t >= a: v = x
    return v
def lerpkey(tab, t, d=.13):
    prev = cur = tab[0][1]; t0 = tab[0][0]
    for a, v in tab:
        if t >= a: prev, cur, t0 = cur, v, a
    if isinstance(prev, tuple) != isinstance(cur, tuple): prev, cur = [q if isinstance(q, tuple) else (q, q) for q in (prev, cur)]
    u = max(0, min(1, (t-t0)/d)); u = u*u*(3-2*u); f = lambda a, b: a+(b-a)*u
    return tuple(f(a, b) for a, b in zip(prev, cur)) if isinstance(cur, tuple) else f(prev, cur)
def blink(tab, t):
    for b in tab:
        u = (t-b)/.17
        if 0 <= u <= 1: return 1 if abs(u-.5) < .2 else 1-abs(u-.5)*1.4
    return 0
YOU = (0., .05); s = math.sin; DET = ['fedora', 'beard']; N = {'L': 'none', 'R': 'none'}
def H(shape, x, y, r=0): return dict(shape=shape, at=(x, y), rot=r)
# shot: key, scale, tables
S = {
 's02': dict(key='feed', scale=.42, pose=[(0, 'curious'), (w('s02','his'), 'skeptical')], rest='small', look=[(0, (.5, -.9)), (w('s02','his')-.05, YOU)], brow=[(0, .5), (w('s02','face'), .9)], lid=[(0, 0), (w('s02','his'), .15)], blinks=[.62],
     hands=lambda t, u=w('s02','face'): {q: H('shrug', 640+m*(284+50*b), 856-170*b, m*(6+4*s(t*6))) for b in [max(0, min(1, (t-u)/.1))] for q, m in (('L', -1), ('R', 1))}),
 's04': dict(key='cinema', scale=.5, pose=[(0, 'front')], rest='closed', look=[(0, (0., -.35)), (.42, (.95, .1)), (.95, YOU)], brow=[(0, -.5), (.42, (-.2, .7)), (.95, (.1, .8)), (w('s04','have'), 1.)], lid=[(0, .5), (.42, .2), (w('s04','have'), 0.)], blinks=[.36, 1.16, 2.1], hands=lambda t: N),
 's05': dict(key='who', scale=1.0, pose=[(0, 'front')], rest='closed', costume=DET+['magnifier'], look=[(0, YOU), (w('s05','did'), (.75, .0))], brow=[(0, (-.3, .4)), (w('s05','else'), (.3, 1.))], lid=[(0, .28), (w('s05','else'), .02)], blinks=[.1, .93],
     hands=lambda t: {'R': H('grip', 985+10*s(t*3), 800-34*min(1, t/.5)+8*s(t*4)), 'L': 'relaxed'}),
 's08': dict(key='job', scale=.36, pose=[(0, 'aha'), (w('s08','and'), 'curious')], rest='smile', costume=DET, look=[(0, (.8, -.8)), (w('s08','and'), YOU), (w('s08','paid')+.1, (.9, -.2))], brow=[(0, .7), (w('s08','paid'), 1.)], lid=[(0, 0)], blinks=[w('s08','and')-.06, 2.3],
     hands=lambda t, u=w('s08','and'): {'R': H('pointing', 985, 690+22*s(t*14)) if t < u else H('presenting', 960, 790+12*s(t*5)), 'L': 'relaxed'}),
 's09': dict(key='pay', scale=.36, pose=[(0, 'curious'), (w('s09','five'), 'surprised'), (w('s09','thousand'), 'curious')], rest='closed', costume=DET+['magnifier'], look=[(0, YOU), (w('s09','marketers'), (.6, -.95)), (w('s09','one'), (.95, -.3)), (w('s09','per'), (.3, -1.)), (w('s09','views'), YOU)],
     brow=[(0, .2), (w('s09','one'), .7), (w('s09','five'), 1.), (w('s09','views'), (0., .9))], lid=[(0, .12), (w('s09','one'), 0.), (w('s09','views'), .2)], blinks=[.75, 2.15, 3.35, 4.1], hands=lambda t: {'L': 'none', 'R': H('grip', 1010, 660+26*s(t*2.6))}),
 's10': dict(key='crowd', scale=.17, pose=[(0, 'front')], rest='smile', mute=1, costume=DET, look=[(0, YOU)], brow=[(0, 0.), (2.2, 1.)], lid=[(0, 0)], blinks=[1.5, 2.7], hands=lambda t: N),
 's11': dict(key='peek', scale=.4, pose=[(0, 'curious'), (w('s11','still'), 'surprised'), (w('s11','speed'), 'skeptical')], rest='closed', costume=DET, look=[(0, (.8, -.8)), (w('s11','one'), YOU), (w('s11','clipping'), (.8, -.8)), (w('s11','speed'), YOU)], brow=[(0, .3), (w('s11','still'), 1.), (w('s11','speed'), (-.1, .9))], lid=[(0, .1), (w('s11','still'), 0.), (w('s11','speed'), .2)], blinks=[w('s11','one')-.06, 2.2, w('s11','speed')-.06], hands=lambda t: N),
 's12': dict(key='close', scale=1.75, pose=[(0, 'front')], rest='closed', costume=DET, look=[(0, (-.5, .1)), (.12, YOU)], brow=[(0, (-.2, .4)), (w('s12','why'), (-.3, 1.)), (w('s12','work'), (.4, 1.))], lid=[(0, .3), (w('s12','why'), 0.)], blinks=[w('s12','work')+.45], hands=lambda t: N),
 's13': dict(key='bench', scale=.5, pose=[(0, 'skeptical')], rest='closed', look=[(0, (.2, -1.)), (w('s13','never'), YOU), (w('s13','campaign')+.25, (.5, -.95))], brow=[(0, (-.2, .8)), (w('s13','see'), .9)], lid=[(0, .1)], blinks=[w('s13','never')-.05]),
 's15': dict(key='brain', scale=.42, pose=[(0, 'curious'), (w('s15','huh'), 'surprised'), (w('s15','every'), 'reveal')], rest='closed', look=[(0, YOU), (w('s15','brain'), (.7, -.95)), (w('s15','every')+.1, YOU)], brow=[(0, .3), (w('s15','huh'), 1.), (w('s15','every'), .6)], lid=[(0, 0), (w('s15','goes'), .25), (w('s15','huh'), 0.)], blinks=[w('s15','brain')-.05, w('s15','every')-.1, 3.4]),
 's16': dict(key='sneak', scale=.42, pose=[(0, 'whisper')], rest='smile', costume=['cap'], look=[(0, YOU), (w('s16','him'), (.9, -.7)), (1.3, YOU)], brow=[(0, .4), (w('s16','find'), 1.)], lid=[(0, .1)], blinks=[.12, 1.28]),
 's17': dict(key='courier', scale=.66, pose=[(0, 'neutral'), (1.25, 'skeptical')], rest='smile', costume=['cap'], look=[(0, (.8, -.3)), (w('s17','delivered'), YOU), (1.5, (.8, -.35)), (1.95, YOU)], brow=[(0, .2), (w('s17','delivered'), (.2, 1.)), (1.95, (-.2, 1.))], lid=[(0, 0), (1.25, .3)], blinks=[.3, 1.46, 1.92],
     hands=lambda t: {'L': 'relaxed', 'R': H('fist', 924, 800+10*s(t*5))}),
}
def mouth(T, S_):
    if not S_.get('mute'):
        for a, b, m in TL['visemes']:
            if a <= T+.02 < b and m != 'closed': return m
    return S_['rest']
RR = {}
def one(j):
    sid, f = j; q = S[sid]; T = f/FPS; t = T-SH[sid]['t0']; sc = q['scale']
    if sc not in RR:
        R = Rig(scale=sc); b = R.data['wardrobe']['beard']; b['w'] = 290; b['off'] = [b['off'][0], b['off'][1]+44]; RR[sc] = R
    R = RR[sc]; kw = {'hands': q['hands'](t)} if 'hands' in q else {}
    im = R.render_frame(pose=key(q['pose'], t), mouth=mouth(T, q), t=T*1.35, tail_amp=30, costume=q.get('costume'), eyes=dict(look=lerpkey(q['look'], t), brow=lerpkey(q['brow'], t), blink=blink(q['blinks'], t), lid_u=lerpkey(q['lid'], t)), **kw)
    im = R.sticker(im, width=max(4, 10*sc)); bb = im.getbbox(); im.crop(bb).save(P/'assets'/'g'/f"{q['key']}_{f}.png", compress_level=1)
    ax, ay = R.canvas_to_stage(640, 1208); return f"{q['key']}_{f}", [round(ax-bb[0], 2), round(ay-bb[1], 2), sc]
if __name__ == '__main__':
    t0 = time.time(); (P/'assets'/'g').mkdir(parents=True, exist_ok=True); pick = sys.argv[1:] or list(S); p = P/'assets'/'ghosts.json'; meta = json.loads(p.read_text()) if p.exists() else {}
    jobs = [(i, f) for i in pick for f in range(int(SH[i]['t0']*FPS)-1, int((SH[i]['t0']+SH[i]['d'])*FPS)+14)]       # a few extra for transitions
    with Pool(5) as pool: meta.update(pool.map(one, jobs, chunksize=4))
    p.write_text(json.dumps(meta)); print(len(jobs), 'mascot frames', round(time.time()-t0, 1), 's')
