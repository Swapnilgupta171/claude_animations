"""Short 5 mascot performance, rendered from the untouched rig (read only).
python src/ghosts.py [shot ids]  -> assets/g/<key>_<frame>.png + assets/ghosts.json, assets/sprites/fedora.png + assets/sprites.json.
Frame numbers are absolute (30 fps); table times are seconds into the shot. Mouth comes from the visemes."""
import json, math, sys, time
from pathlib import Path
from multiprocessing import Pool
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
RIG = P.parent.parent.parent / 'mascot' / 'rig'
sys.path.insert(0, str(RIG))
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
PS = w('s21', 'person'); NB = w('s21', 'nobody'); NM = w('s21', 'normal')
S = {
 # "They're in a lawsuit."  pops up surprised at the stack
 's03': dict(key='law', scale=.42, pose=[(0, 'curious'), (w('s03', 'lawsuit') - .08, 'surprised')], rest='closed',
     look=[(0, (.8, -.8)), (w('s03', 'lawsuit'), (.6, -.9))], brow=[(0, (.3, .5)), (w('s03', 'lawsuit'), 1.)], lid=[(0, 0)], blinks=[.1]),
 # "Quote. [whispers] Do NOT make the videos feel like ads or promotions."  leans in, hand to mouth, eyes darting
 's13': dict(key='wsp', scale=.42, pose=[(0, 'thinking'), (w('s13', '"do') - .1, 'whisper')], rest='closed',
     look=[(0, (.6, -.8)), (w('s13', '"do'), YOU), (w('s13', 'ads'), (.8, -.3)), (w('s13', 'promotions'), YOU)],
     brow=[(0, (.2, .6)), (w('s13', '"do'), (-.4, .9)), (w('s13', 'not'), (-.6, 1.))], lid=[(0, .1), (w('s13', '"do'), .3)], blinks=[.3, w('s13', 'videos') + .2]),
 # "Now, those are allegations."  calm, presenting the tape, one brow up
 's14': dict(key='alg', scale=.6, pose=[(0, 'front'), (w('s14', 'allegations') - .1, 'skeptical')], rest='closed',
     look=[(0, (.7, -.5)), (w('s14', 'those'), YOU)], brow=[(0, .4), (w('s14', 'allegations'), (-.5, .9))], lid=[(0, 0), (w('s14', 'allegations'), .3)], blinks=[.15],
     hands=lambda t: {'L': 'none', 'R': H('presenting', 960, 760, -10)}),
 # "[curious] But why would anyone bother with all that?"  detective, magnifier, eyes follow the orbiting things
 's17': dict(key='why', scale=.78, pose=[(0, 'thinking'), (w('s17', 'why') - .06, 'curious'), (w('s17', 'bother') - .06, 'confused')], rest='closed', costume=DET + ['magnifier'],
     look=[(0, YOU), (w('s17', 'why'), (.7, -.8)), (w('s17', 'bother'), (-.7, -.6)), (w('s17', 'that'), YOU)], brow=[(0, (-.2, .5)), (w('s17', 'why'), (.2, 1.)), (w('s17', 'that'), (1., .6))],
     lid=[(0, .2), (w('s17', 'why'), 0.)], blinks=[.06, w('s17', 'that') + .3]),
 # outro "[amused] You skip ads. ... Nobody skips a normal person."  leans to us amused, points at the disguised AD on "person", smug half-lids
 's21': dict(key='out', scale=1.0, pose=[(0, 'front'), (NM - .1, 'reveal'), (PS - .06, 'aha')], rest=[(0, 'smile')],
     look=[(0, YOU), (NM - .1, (.9, -.2)), (PS + .25, YOU)],
     brow=[(0, (.5, .5)), (NB, (-.4, .9)), (PS, (.9, .9)), (PS + .4, (-.6, .8))],
     lid=[(0, .2), (NB, .35), (PS, 0.), (PS + .4, .45)], blinks=[.05, NM - .25, PS + 1.1],
     hands=lambda t: {'L': 'relaxed', 'R': 'none'} if t < PS - .06 else {'L': 'relaxed', 'R': H('pointing', 1040, 580, -45)}),
}
def mouth(T, q, t):
    for a, b, m in TL['visemes']:
        if a <= T+.02 < b and m != 'closed': return m
    r = q['rest']; return key(r, t) if isinstance(r, list) else r
RR = {}
def one(j):
    sid, f = j; q = S[sid]; T = f/FPS; t = T-SH[sid]['t0']; sc = q['scale']
    if sc not in RR:
        R = Rig(scale=sc); b = R.data['wardrobe']['beard']; b['w'] = 290; b['off'] = [b['off'][0], b['off'][1]+44]; RR[sc] = R
    R = RR[sc]; kw = {'hands': q['hands'](t)} if 'hands' in q else {}
    if not kw.get('hands'): kw.pop('hands', None)
    im = R.render_frame(pose=key(q['pose'], t), mouth=mouth(T, q, t), t=T*1.35, tail_amp=30, costume=(q['costume'](t) if callable(q.get('costume')) else q.get('costume')), eyes=dict(look=lerpkey(q['look'], t), brow=lerpkey(q['brow'], t), blink=1 if 'shut' in q and q['shut'][0] <= t < q['shut'][1] else blink(q['blinks'], t), lid_u=lerpkey(q['lid'], t)), **kw)
    im = R.sticker(im, width=max(4, 10*sc)); bb = im.getbbox(); im.crop(bb).save(P/'assets'/'g'/f"{q['key']}_{f}.png", compress_level=1)
    ax, ay = R.canvas_to_stage(640, 1208); return f"{q['key']}_{f}", [round(ax-bb[0], 2), round(ay-bb[1], 2), sc]
def sprites():
    from PIL import Image
    out = P/'assets'/'sprites'; out.mkdir(parents=True, exist_ok=True); R = Rig(scale=1); W = R.data['wardrobe']; m = {}; pad = 14
    for k in ('fedora',):
        w_ = W[k]; im = Image.open(RIG/'layers'/w_['img']).convert('RGBA'); c = Image.new('RGBA', (im.width+2*pad, im.height+2*pad)); c.paste(im, (pad, pad))
        R.sticker(c, 11).save(out/f'{k}.png'); m[k] = [w_['pivot'][0]*w_['size'][0]+pad, w_['pivot'][1]*w_['size'][1]+pad]
    (P/'assets'/'sprites.json').write_text(json.dumps(m))
if __name__ == '__main__':
    t0 = time.time(); (P/'assets'/'g').mkdir(parents=True, exist_ok=True); pick = sys.argv[1:] or list(S); p = P/'assets'/'ghosts.json'; meta = json.loads(p.read_text()) if p.exists() else {}
    sprites()
    jobs = [(i, f) for i in pick for f in range(int(SH[i]['t0']*FPS)-1, int((SH[i]['t0']+SH[i]['d'])*FPS)+14)]
    with Pool(4) as pool: meta.update(pool.map(one, jobs, chunksize=4))
    p.write_text(json.dumps(meta)); print(len(jobs), 'mascot frames', round(time.time()-t0, 1), 's')
