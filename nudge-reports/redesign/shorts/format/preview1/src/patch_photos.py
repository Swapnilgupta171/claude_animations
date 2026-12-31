"""Photo edits on top of the storyboard's shots.js and scenes.js (run after patch_shots.py, on fresh copies).
Real people appear only as photos from photo.js; the drawn streamer body is removed where it stood in for him."""
from pathlib import Path
D = Path(__file__).parent
def edit(name, fn):
    p = D/name; t = p.read_text(encoding='utf8'); t = fn(t); p.write_text(t, encoding='utf8')
def sub(t, a, b):
    assert t.count(a) == 1, (t.count(a), a[:70]); return t.replace(a, b)
def cut(t, a, z, b):
    i = t.index(a); j = t.index(z, i); return t[:i] + b + t[j:]
def scenes(t):
    t = sub(t, "  streamer({ x: 520, y: 640, s: 1.5, rot: 4 + wob, legs: false, mouth: 'yell', wide: 1.2, brow: 1, look: [.1, .2], armL: [-190, 104, -20, 'none'], armR: [226, -190, 70, 'none'] });", "  PHOTO.feed(t);")
    return cut(t, "  at(520, 640, 1.5, 4 + wob, () => { for (let i = 3;", "  // like stack", "")
def shots(t):
    t = cut(t, "  const ph = t * 13, X = 640", "  at(236, 1430, h.pop(t, five", "  PHOTO.road(t, d);\n")
    t = sub(t, "streamer({ x: 816, y, s: .88, legs: false, mouth: 'yell', brow: 1, wide: 1.15, tilt: 5 + sin(t * 7) * 5, look: [-.8, .1], armL: [-150, -190 + wv, 0, 'open'], armR: [170, -170 - wv, 40, 'open'] });", "PHOTO.jack(816, y, t, g);")
    t = cut(t, "  streamer({ x: 600, y: 520 + Math.abs(sin(t * 7)) * -10, s: 1.1", "  R(-20, 850, 1120, 1100, 0, C.grey, 11);", "  PHOTO.screen(t);\n")
    t = sub(t, "text('MrBeast', 0, 0, 104, C.yellow)); });\n  });\n};", "text('MrBeast', 0, 0, 104, C.yellow)); });\n  });\n  PHOTO.beast(t, crowd);\n};")
    return t
edit('scenes.js', scenes); edit('shots.js', shots); print('photo patches applied')
