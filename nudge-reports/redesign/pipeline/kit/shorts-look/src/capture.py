"""Stills, storyboard and sound check from the live preview (headless Chrome over the local server, port 8800). No video render.
D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe src/capture.py sheet            -> storyboard.jpg (one frame per shot)
                                                              check [step]     -> tmp/check.jpg (a frame every step s, default .5)
                                                              stills t1 t2 ... -> tmp/s_<t>.jpg
                                                              mix              -> tmp/mix.wav + loudness (browser and ffmpeg ebur128)
                                                              perf             -> average draw time per frame"""
import base64, io, json, os, subprocess, sys, textwrap
from pathlib import Path
P = Path(__file__).resolve().parent.parent; os.environ['TMP'] = os.environ['TEMP'] = str(P / 'tmp')
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
URL = 'http://127.0.0.1:8800/' + P.relative_to(Path('D:/cluade-animations')).as_posix() + '/preview.html'
FONT = 'D:/cluade-animations/nudge-reports/redesign/shorts/format/assets/fonts/Inter-ExtraBold.otf'
def f(n): return ImageFont.truetype(FONT, n)
def page(p, still=True):
    b = p.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required']); pg = b.new_page(viewport={'width': 600, 'height': 900})
    pg.on('pageerror', lambda e: print('PAGE ERROR', e)); pg.on('console', lambda m: m.type in ('error', 'warning') and print('console', m.type, m.text))
    pg.goto(URL + ('?still' if still else '')); pg.wait_for_function('window.__ready === true', timeout=240000); return b, pg
def grab(pg, t):
    d = pg.evaluate("t => { __drawAt(t); return document.getElementById('c').toDataURL('image/jpeg', .9); }", t)
    return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
def main(a):
    with sync_playwright() as p:
        mode = a[0] if a else 'sheet'; b, pg = page(p, still=mode != 'mix')
        info = pg.evaluate("({total: TOTAL, title: SHORT.title, shots: SHOTS.map(s => ({i: s.i, t0: s.t0, d: s.d, note: s.note || '', key: s.key})), lines: TL.lines.map(l => ({id: l.id, t0: l.t0, end: l.t0 + l.dur, text: l.text}))})")
        if mode == 'sheet':
            cw, chh, cols = 300, 533, 6; rows = -(-len(info['shots']) // cols); th = 150
            out = Image.new('RGB', (cols * (cw + 12) + 12, 90 + rows * (chh + th + 12)), (17, 17, 19)); d = ImageDraw.Draw(out)
            d.text((14, 22), f"{info['title']}  |  storyboard  |  {len(info['shots'])} shots, {info['total']:.1f} s (stand-in voice)", font=f(30), fill=(255, 212, 59))
            for s in info['shots']:
                t = s['key'] if s['key'] is not None else s['t0'] + min(s['d'] * .7, s['d'] - .08)
                im = grab(pg, t).resize((cw, chh), Image.LANCZOS); x = 12 + (s['i'] % cols) * (cw + 12); y = 90 + (s['i'] // cols) * (chh + th + 12); out.paste(im, (x, y))
                said = ' '.join(l['text'] for l in info['lines'] if l['t0'] < s['t0'] + s['d'] - .05 and l['end'] > s['t0'] + .05)
                d.text((x, y + chh + 6), f"{s['i'] + 1}  {s['t0']:.1f}-{s['t0'] + s['d']:.1f} s", font=f(20), fill=(255, 212, 59))
                for k, ln in enumerate(textwrap.wrap(s['note'], 34)[:2]): d.text((x, y + chh + 32 + k * 22), ln, font=f(17), fill=(230, 230, 230))
                for k, ln in enumerate(textwrap.wrap('"' + said + '"', 38)[:3]): d.text((x, y + chh + 80 + k * 20), ln, font=f(15), fill=(150, 150, 155))
            out.save(P / 'storyboard.jpg', quality=88); print('storyboard.jpg', out.size)
        elif mode == 'check':
            step = float(a[1]) if len(a) > 1 else .5; ts = [round(i * step, 3) for i in range(int(info['total'] / step) + 1)]; cw, chh, cols = 216, 384, 10
            out = Image.new('RGB', (cols * cw, -(-len(ts) // cols) * chh), (0, 0, 0)); d = ImageDraw.Draw(out)
            for i, t in enumerate(ts):
                x, y = (i % cols) * cw, (i // cols) * chh; out.paste(grab(pg, t).resize((cw, chh)), (x, y)); d.rectangle((x, y, x + 74, y + 24), fill=(0, 0, 0)); d.text((x + 4, y + 2), f'{t:.1f}s', font=f(18), fill=(255, 255, 255))
            name = a[2] if len(a) > 2 else 'check.jpg'; out.save(P / 'tmp' / name, quality=85); print('tmp/' + name, len(ts), 'frames')
        elif mode == 'stills':
            for t in a[1:]: grab(pg, float(t)).save(P / 'tmp' / f's_{float(t):06.2f}.jpg', quality=90); print('tmp/s_' + t)
        elif mode == 'mix':
            b64 = pg.evaluate("async () => { const b = await (await fetch(window.__wav)).arrayBuffer(); let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }")
            (P / 'tmp' / 'mix.wav').write_bytes(base64.b64decode(b64)); print('browser MIX', pg.evaluate('MIX'))
            print('sfx', pg.evaluate("SFXLIST.length"), 'cues')
            r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(P / 'tmp' / 'mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
            print('\n'.join(r.stderr.strip().splitlines()[-12:]))
        elif mode == 'perf':
            ms = pg.evaluate("() => { const r = []; for (let i = 0; i < 90; i++) { const t0 = performance.now(); __drawAt(i * TOTAL / 90); r.push(performance.now() - t0); } r.sort((a, b) => a - b); return { median: r[45], p90: r[81], max: r[89] }; }")
            print('draw ms per frame', ms)
        b.close()
if __name__ == '__main__': main(sys.argv[1:])
