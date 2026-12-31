"""Short 2 mascot performance, rendered from the untouched rig (read only).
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
TW = w('s19', 'twice')
S = {
 # "That's it. That's the whole video."  amused: looks at the little screen, shrugs, then folds his arms with a smirk
 's05': dict(key='shrug', scale=.42, pose=[(0, 'curious'), (w('s05', 'it.') - .1, 'neutral'), (w('s05', 'whole') - .05, 'skeptical')], rest='smile',
     look=[(0, (.85, -.75)), (w('s05', 'it.') - .1, YOU), (w('s05', 'video') + .3, (.85, -.7))], brow=[(0, .3), (w('s05', 'it.'), 1.), (w('s05', 'whole'), (-.2, .9))],
     lid=[(0, 0), (w('s05', 'whole'), .3)], blinks=[.25, w('s05', 'whole') - .12],
     hands=lambda t, a=w('s05', 'it.') - .1, b=w('s05', 'whole') - .05: (N if t < a else {q: H('shrug', 640 + m * (300 + 40 * min(1, (t - a) / .12)), 820 - 140 * min(1, (t - a) / .12), m * 8) for q, m in (('L', -1), ('R', 1))}) if t < b else {}),
 # "So why a truck?"  curious: chin in hand, then eyebrows up at the question mark
 's11': dict(key='why', scale=.78, pose=[(0, 'thinking'), (w('s11', 'why') - .05, 'curious')], rest='closed', costume=DET,
     look=[(0, YOU), (w('s11', 'why'), (.85, -.8)), (w('s11', 'truck') + .25, YOU)], brow=[(0, (-.2, .5)), (w('s11', 'why'), (.2, 1.)), (w('s11', 'truck'), (-.3, 1.))],
     lid=[(0, .2), (w('s11', 'why'), 0.)], blinks=[.12, 1.15], hands=lambda t, a=w('s11', 'why') - .05: {} if t < a else {'L': 'none', 'R': H('pointing', 980, 640 + 10 * s(t * 8), -10)}),
 # "You can't plan the first video."  shakes it off: shrug, then eyes up at the torn plan
 's16': dict(key='plan', scale=.36, pose=[(0, 'skeptical'), (w('s16', "can't"), 'confused')], rest='closed', costume=DET,
     look=[(0, (.8, -.8)), (w('s16', "can't"), YOU), (w('s16', 'first'), (.7, -.9))], brow=[(0, .2), (w('s16', "can't"), (-.3, .9))], lid=[(0, .2)], blinks=[.1, 1.2],
     hands=lambda t, a=w('s16', "can't"): {} if t < a else {q: H('shrug', 640 + m * 330, 760 + 14 * s(t * 7), m * 8) for q, m in (('L', -1), ('R', 1))}),
 # outro: "They got me, saying Ocean Spray. Twice."  the bottle sprays him on "Twice" (bottle, right hand, spray and hat are drawn in the canvas)
 's19': dict(key='who', scale=1.0, pose=[(0, 'front'), (w('s19', 'me') - .04, 'surprised'), (w('s19', 'saying') - .04, 'skeptical'), (w('s19', 'ocean') - .04, 'curious'), (TW + .02, 'surprised'), (TW + .8, 'skeptical')],
     rest=[(0, 'closed'), (TW + .02, 'O'), (TW + .8, 'frown')], costume=['beard'],
     look=[(0, YOU), (w('s19', 'me') - .04, (.75, .15)), (w('s19', 'saying') - .02, YOU), (w('s19', 'ocean') - .04, (.8, .05)), (w('s19', 'spray') + .12, YOU), (TW + .8, YOU), (TW + 1.35, (.8, .1)), (TW + 1.7, YOU)],
     brow=[(0, (-.2, .5)), (w('s19', 'me'), (.5, 1.)), (w('s19', 'saying'), (-.3, .8)), (w('s19', 'ocean'), (.4, .7)), (TW + .02, (1., 1.)), (TW + .8, (-.5, -.2))],
     lid=[(0, 0), (w('s19', 'saying'), .32), (w('s19', 'ocean'), .1), (TW + .02, .2), (TW + .62, .5), (TW + .9, .42)], shut=(TW + .03, TW + .58),
     blinks=[.15, w('s19', 'spray') + .35, TW + 1.25, TW + 1.95], hands=lambda t: {'L': 'relaxed', 'R': 'none'}),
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
    im = R.render_frame(pose=key(q['pose'], t), mouth=mouth(T, q, t), t=T*1.35, tail_amp=30, costume=q.get('costume'), eyes=dict(look=lerpkey(q['look'], t), brow=lerpkey(q['brow'], t), blink=1 if 'shut' in q and q['shut'][0] <= t < q['shut'][1] else blink(q['blinks'], t), lid_u=lerpkey(q['lid'], t)), **kw)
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
