"""Short 3 mascot performance, rendered from the untouched rig (read only).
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
VC = w('s20', 'vacation'); LAND = VC + .05
S = {
 # "Sounds insane, right?"  surprised: eyes jump to the gauge on "insane", back to us with brows up on "right?"
 'w08': dict(key='insane', scale=.42, pose=[(0, 'curious'), (w('w08', 'worried') - .05, 'surprised'), (9, 'skeptical')], rest=[(0, 'closed'), (w('w08', 'worried') + .4, 'O')],
     look=[(0, YOU), (w('w08', 'worried') - .05, (.75, -.8)), (9, YOU)], brow=[(0, .3), (w('w08', 'worried'), 1.), (9, (-.2, 1.))],
     lid=[(0, 0)], blinks=[.05, 9],
     hands=lambda t, a=w('w08', 'worried'): N if t < a else {q: H('shrug', 640 + m * 330, 760 - 60 * min(1, (t - a) / .12), m * 8) for q, m in (('L', -1), ('R', 1))}),
 # [whispers] They also built a war room. That's their word."  side-eye on "Well.", then hand to mouth and leans in
 's11': dict(key='well', scale=.42, pose=[(0, 'skeptical'), (w('s11', 'they') - .02, 'whisper'), (w('s11', 'their') - .1, 'skeptical')], rest='closed',
     look=[(0, (.85, -.4)), (w('s11', 'they') + .1, YOU), (w('s11', 'war') - .05, (.8, -.9)), (w('s11', 'their') - .05, YOU)],
     brow=[(0, (-.4, .6)), (w('s11', 'they'), (-.2, .3)), (w('s11', 'war'), (.6, .9)), (w('s11', 'their'), (-.3, 1.))],
     lid=[(0, .35), (w('s11', 'war'), 0.), (w('s11', 'their'), .3)], blinks=[.6, w('s11', 'built') - .1, w('s11', 'word') + .3]),

 # Nudge in a top hat, very proud of the award; then he admits it
 'n01': dict(key='host', scale=.52, pose=[(0, 'front'), (w('n01', 'The') - .05, 'neutral')], rest='smile', costume=['tophat', 'bowtie'], look=[(0, YOU), (w('n01', 'well') - .1, (.8, -.4)), (w('n01', 'streamer'), YOU)], brow=[(0, .3), (w('n01', 'well'), .8)], lid=[(0, .1)], blinks=[w('n01', 'The') - .1, w('n01', 'streamer') - .05], hands=lambda t: {'L': 'none', 'R': H('presenting', 1010, 700 + 6 * s(t * 2), 0)}),
 'n02': dict(key='oops', scale=.5, pose=[(0, 'confused'), (w('n02', 'nobody') - .05, 'skeptical')], rest='closed', costume=['tophat', 'bowtie'], look=[(0, (.7, -.3)), (w('n02', 'nobody') - .08, YOU)], brow=[(0, .4), (w('n02', 'nobody'), (-.2, 1.))], lid=[(0, .1), (w('n02', 'nobody'), .25)], blinks=[w('n02', 'nobody') - .12, w('n02', 'that') + .2], hands=lambda t, a=w('n02', 'nobody'): {q: H('shrug', 640 + m * 330, 760 - 50 * max(0, min(1, (t - a + .1) / .3)), m * 8) for q, m in (('L', -1), ('R', 1))}),
 'n19': dict(key='smug', scale=.5, pose=[(0, 'skeptical')], rest=[(0, 'closed'), (w('n19', 'ad') + .3, 'smile')], costume=['sunhat', 'lei', 'sunglasses'], look=[(0, YOU)], brow=[(0, (-.6, .2)), (w('n19', 'ad'), (-.3, 1.))], lid=[(0, .1)], blinks=[], hands=lambda t: {'L': 'none', 'R': H('pointing', 1000, 640 + 6 * s(t * 2), -12)}),
 # outro: "The new one just looks like a guy having a really good vacation."  holds up the phone, looks at it, back to us; sunglasses drop on "vacation", smug grin
 's20': dict(key='vac', scale=1.0, pose=[(0, 'front'), (w('s20', 'clip') - .05, 'curious'), (w('s20', 'him') - .05, 'front'), (w('s20', 'on') - .05, 'surprised'), (LAND, 'skeptical')],
     rest=[(0, 'closed'), (LAND, 'smile')], costume=lambda t: ['sunhat', 'lei'] + (['sunglasses'] if t >= LAND else []),
     look=[(0, YOU), (w('s20', 'clip') - .05, (.85, .1)), (w('s20', 'him') + .05, YOU), (w('s20', 'on'), (.2, -.2))],
     brow=[(0, (-.2, .5)), (w('s20', 'clip'), (.2, .8)), (w('s20', 'on'), (.8, 1.)), (LAND, (-.6, .2))],
     lid=[(0, 0), (w('s20', 'clip'), .2), (w('s20', 'on'), 0.)], blinks=[.3, w('s20', 'him') - .1, w('s20', 'on') - .25],
     hands=lambda t: {'L': 'relaxed', 'R': 'none'}),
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
    for k in ('fedora', 'sunglasses'):
        w_ = W[k]; im = Image.open(RIG/'layers'/w_['img']).convert('RGBA'); c = Image.new('RGBA', (im.width+2*pad, im.height+2*pad)); c.paste(im, (pad, pad))
        R.sticker(c, 11).save(out/f'{k}.png'); m[k] = [w_['pivot'][0]*w_['size'][0]+pad, w_['pivot'][1]*w_['size'][1]+pad]
    (P/'assets'/'sprites.json').write_text(json.dumps(m))
if __name__ == '__main__':
    t0 = time.time(); (P/'assets'/'g').mkdir(parents=True, exist_ok=True); pick = sys.argv[1:] or list(S); p = P/'assets'/'ghosts.json'; meta = json.loads(p.read_text()) if p.exists() else {}
    sprites()
    jobs = [(i, f) for i in pick for f in range(int(SH[i]['t0']*FPS)-1, int((SH[i]['t0']+SH[i]['d'])*FPS)+14)]
    with Pool(4) as pool: meta.update(pool.map(one, jobs, chunksize=4))
    p.write_text(json.dumps(meta)); print(len(jobs), 'mascot frames', round(time.time()-t0, 1), 's')
