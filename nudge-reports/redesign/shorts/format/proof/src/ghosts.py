"""Ghost body frames (no hands: the canvas animates those) + prop sprites, from the untouched rig.
python src/ghosts.py -> assets/g/<shot>_<frame>.png, assets/sprites/*.png, assets/ghosts.json"""
import json, sys, copy
from pathlib import Path
from multiprocessing import Pool
P = Path(__file__).resolve().parent.parent
RIG = P.parent.parent.parent / 'mascot' / 'rig'
sys.path.insert(0, str(RIG)); sys.dont_write_bytecode = True
from rig import Rig
from PIL import Image, ImageDraw
TL = json.loads((P/'timeline.json').read_text()); FPS = 30

def key(tab, t):
    v = tab[0][1]
    for k in tab:
        if t >= k[0]: v = k[1]
    return v
def ease(u): u = max(0, min(1, u)); return u*u*(3-2*u)
def lerpkey(tab, t, d=.14):          # eased step keys, tuples or floats
    prev = cur = tab[0][1]; t0 = tab[0][0]
    for a, v in tab:
        if t >= a: prev, cur, t0 = cur, v, a
    u = ease((t-t0)/d); f = lambda a, b: a+(b-a)*u
    return tuple(f(a, b) for a, b in zip(prev, cur)) if isinstance(cur, tuple) else f(prev, cur)
def blink(tab, t):
    for b in tab:
        u = (t-b)/.18
        if 0 <= u <= 1: return 1 - abs(u-.5)*1.4 if abs(u-.5) > .2 else 1
    return 0
SHOTS = {
 'feed': dict(t0=2.15, t1=5.1, scale=.5, pose=[(0,'curious'),(2.68,'surprised'),(3.62,'skeptical')], rest=[(0,'closed'),(2.98,'O'),(4.2,None)],
   look=[(0,(.6,-.8)),(2.7,(.5,-.95)),(3.1,(0,.05)),(3.42,(.7,-.8)),(3.95,(0,.05)),(4.45,(.8,-.75))], brow=[(0,.3),(2.68,.9),(3.62,.1),(4.0,.8),(4.5,0)], lid=[(0,0),(3.62,.12),(4.4,.3)], blinks=[2.42,3.55,4.38]),
 'fact': dict(t0=6.9, t1=10.25, scale=.5, pose=[(0,'curious'),(7.46,'surprised'),(8.02,'thinking'),(8.6,'surprised'),(9.12,'skeptical')], rest=[(0,'closed'),(7.95,'O'),(8.05,'closed'),(9.1,'frown'),(9.12,'closed')],
   look=[(0,(.8,-.5)),(7.46,(0,.05)),(8.0,(.9,-.2)),(8.25,(0,.05)),(8.62,(.2,-1.)),(9.14,(0,.05)),(9.5,(.8,-.4))], brow=[(0,.4),(7.46,.9),(8.0,.2),(8.62,1.),(9.12,-.3)], lid=[(0,0),(9.12,.3)], blinks=[7.3,8.1,9.14,9.4]),
 'who': dict(t0=9.9, t1=14.2, scale=1.1, pose=[(0,'front'),(13.06,'surprised'),(13.62,'skeptical')], rest=[(0,'closed'),(13.06,'O'),(13.62,None)],
   look=[(0,(0,.05)),(10.5,(0,.05)),(10.98,(-.95,.1)),(11.28,(.95,-.05)),(11.56,(0,.05)),(12.7,(.6,.3)),(12.95,(.2,.95)),(13.3,(.3,1.)),(13.62,(0,.05))],
   brow=[(0,(-.2,.5)),(10.62,(.6,.9)),(10.98,(-.2,.3)),(11.56,(.1,.8)),(11.93,(-.3,1.)),(12.95,(.8,.8)),(13.62,(-.2,.6))], lid=[(0,0),(10.98,.18),(11.56,0),(13.62,.1)], blinks=[10.3,11.2,11.5,12.72,13.56],
   costume=[(0,['beard']),(13.02,[])]),
}
def mouth(t, rest):
    for a, b, m in TL['visemes']:
        if a <= t+.02 < b: return m if m != 'closed' else rest
    return rest
def rig(s):
    R = Rig(scale=s); b = R.data['wardrobe']['beard']; b['w'] = 272; b['off'] = [2, 24]; b['mouth_hole'] = {'c': [0, 24], 'r': [44, 34]}; return R
RR = {}
def one(j):
    name, f = j; S = SHOTS[name]; t = f/FPS
    R = RR.setdefault(name, rig(S['scale']) if name not in RR else None) or RR[name]
    pose = key(S['pose'], t)
    im = R.render_frame(pose=pose, mouth=mouth(t, key(S['rest'], t)), t=t*1.35, tail_amp=30,
        eyes=dict(look=lerpkey(S['look'], t), brow=lerpkey(S['brow'], t), blink=blink(S['blinks'], t), lid_u=lerpkey(S['lid'], t)),
        costume=key(S.get('costume', [(0, [])]), t), hands=dict(L='none', R='none'), mouth_boost=.84 if name == 'who' and t < 13.02 else None)
    im = R.sticker(im, width=max(5, 10*S['scale'])); bb = im.getbbox(); im = im.crop(bb)
    im.save(P/'assets'/'g'/f'{name}_{f}.png', compress_level=2)
    ax, ay = R.canvas_to_stage(640, 1208)
    return f'{name}_{f}', [round(ax-bb[0], 2), round(ay-bb[1], 2), S['scale']]
def sprites():
    out = P/'assets'/'sprites'; out.mkdir(exist_ok=True, parents=True); R = Rig(scale=1); m = {}
    L = RIG/'layers'; pad = 14
    def save(n, im, piv):
        c = Image.new('RGBA', (im.width+2*pad, im.height+2*pad)); c.paste(im, (pad, pad)); R.sticker(c, 11).save(out/f'{n}.png'); m[n] = [piv[0]+pad, piv[1]+pad]
    for h in ('relaxed','pointing','shrug','presenting','fist','grip','whisper'):
        H = R.data['hands'][h]; save(h, Image.open(L/H['img']).convert('RGBA'), H['grip'] if h == 'grip' else H['c']); m[h] += [H.get('faces', 'L')]
    W = R.data['wardrobe']
    for k in ('fedora','beard'):
        w = W[k]; save(k, Image.open(L/w['img']).convert('RGBA'), [w['pivot'][0]*w['size'][0], w['pivot'][1]*w['size'][1]])
    im = Image.open(L/W['magnifier']['img']).convert('RGBA'); a = im.getchannel('A'); d = ImageDraw.Draw(a); d.ellipse((163-121,168-125,163+120,168+122), fill=0); im.putalpha(a)
    c = Image.new('RGBA', (im.width+2*pad, im.height+2*pad)); c.paste(im, (pad, pad)); c.save(out/'magnifier.png'); m['magnifier'] = [159+pad, 461+pad]
    return m
if __name__ == '__main__':
    (P/'assets'/'g').mkdir(exist_ok=True)
    pick = sys.argv[1:] or list(SHOTS)
    jobs = [(n, f) for n in pick for f in range(int(SHOTS[n]['t0']*FPS), int(SHOTS[n]['t1']*FPS)+2)]
    p = P/'assets'/'ghosts.json'; meta = json.loads(p.read_text()) if p.exists() else dict(g={})
    with Pool(8) as pool: meta['g'].update(pool.map(one, jobs, chunksize=4))
    meta['s'] = sprites(); p.write_text(json.dumps(meta)); print(len(jobs))
