"""Builds the 1K / Your Stories carousel (1080x1350) and story frames (1080x1920) as PNGs with headless Chrome."""
import random, shutil, subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
LAB = Path('D:/cluade-animations/insta-animation')
FONTS = LAB / 'engine-lab/engine/fonts'
ART = {
    'morning': LAB / 'projects/E_2am_friend/review/art/t36.90.jpg',
    'night': LAB / 'projects/E_2am_friend/review/art/t3.60.jpg',
    'door': LAB / 'projects/E_2am_friend/review/art/t9.00.jpg',
    'circle': LAB / 'projects/E_2am_friend/review/art/t23.30.jpg',
    'end': LAB / 'projects/E_2am_friend/review/art/t43.50.jpg',
    'reply': LAB / 'projects/D_home/review/art/t40.50.jpg',
}
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
HANDLE = '@the_felt.sense_studio'

(HERE / 'art').mkdir(exist_ok=True); (HERE / 'fonts').mkdir(exist_ok=True)
for k, p in ART.items(): shutil.copy(p, HERE / 'art' / f'{k}.jpg')
for f in FONTS.glob('*.ttf'): shutil.copy(f, HERE / 'fonts' / f.name)


def torn(top=True, seed=1, n=34, amp=16):
    r = random.Random(seed); pts = []
    for i in range(n + 1):
        x = 100 * i / n; y = r.uniform(0, amp) / 10
        pts.append(f'{x:.2f}% {y:.2f}%' if top else f'{x:.2f}% {100 - y:.2f}%')
    return ('polygon(' + ', '.join(pts) + ', 100% 100%, 0% 100%)') if top else ('polygon(0% 0%, 100% 0%, ' + ', '.join(reversed(pts)) + ')')


CSS = """
@font-face { font-family: Fraunces; src: url(fonts/Fraunces.ttf); font-weight: 100 900; }
@font-face { font-family: Instrument; src: url(fonts/InstrumentSerif.ttf); }
* { margin: 0; box-sizing: border-box; }
body { width: %(W)dpx; height: %(H)dpx; overflow: hidden; background: #E9D6C8; font-family: Fraunces, serif; color: #4A2A2A; position: relative; }
.paper { position: absolute; inset: 0; background: #F3E9DD; }
.grain { position: absolute; inset: 0; pointer-events: none; opacity: .5; mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .42  0 0 0 0 .35  0 0 0 .22 0'/></filter><rect width='300' height='300' filter='url(%%23n)'/></svg>"); }
.art { position: absolute; left: 0; right: 0; top: 0; background-size: 1080px auto; background-repeat: no-repeat; }
.sheet { position: absolute; left: 0; right: 0; bottom: 0; background: #F3E9DD; filter: drop-shadow(0 -6px 10px rgba(80,40,30,.25)); }
.sheet .in { position: absolute; inset: 0; padding: 96px 120px 0; }
.num { position: absolute; top: 40px; right: 120px; font: 600 30px Fraunces; color: #B5656A; letter-spacing: .06em; }
.handle { position: absolute; bottom: 44px; left: 120px; font: 32px Instrument; color: #8A5A55; }
.heart { position: absolute; bottom: 46px; right: 120px; width: 34px; height: 34px; }
h1 { font-weight: 800; font-size: 76px; line-height: 1.04; letter-spacing: -.01em; }
h1 u { text-decoration: none; background: linear-gradient(transparent 82%%, #D98A8E 82%%, #D98A8E 94%%, transparent 94%%); }
p { font: 44px/1.28 Instrument; color: #5E3A37; margin-top: 30px; }
.small { font: 32px/1.3 Instrument; color: #8A5A55; }
.kicker { font: italic 40px Instrument; color: #B5656A; margin-bottom: 18px; }
ol { list-style: none; padding: 0; margin-top: 34px; }
ol li { display: flex; gap: 26px; align-items: baseline; font: 44px/1.25 Instrument; color: #5E3A37; margin-bottom: 26px; }
ol li b { flex: none; width: 62px; height: 62px; border-radius: 50%%; background: #C9767B; color: #F3E9DD; font: 700 34px/62px Fraunces; text-align: center; transform: translateY(-6px); }
.banner { position: absolute; left: 80px; right: 80px; background: #F6EEE4; padding: 56px 70px 60px; text-align: center; transform: rotate(-1.2deg);
  filter: drop-shadow(0 10px 14px rgba(70,30,30,.35)); }
.banner h1 { font-size: 96px; }
.banner .sub { font: 44px Instrument; color: #8A5A55; margin-top: 18px; }
.tag { position: absolute; background: #F6EEE4; padding: 14px 30px; font: 36px Instrument; color: #6A3F3B; transform: rotate(-2deg); filter: drop-shadow(0 6px 8px rgba(70,30,30,.3)); }
.tag:before { content: ''; position: absolute; top: -10px; left: 50%%; width: 16px; height: 16px; border-radius: 50%%; background: #C9767B; }
.sticker { position: absolute; left: 190px; right: 190px; height: 150px; border: 5px dashed rgba(243,233,221,.9); border-radius: 30px;
  display: flex; align-items: center; justify-content: center; font: italic 40px Instrument; color: #F3E9DD; background: rgba(60,25,25,.25); }
"""
HEART = "<svg class='heart' viewBox='0 0 24 24'><path fill='#C9767B' d='M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.4 5c2.1 0 3.5 1.2 4.1 2.3.4.8 2.6.8 3 0C14.1 6.2 15.5 5 17.6 5 21 5 23.1 8.6 21.6 11.9 19.5 16.4 12 21 12 21z'/></svg>"


def page(W, H, body):
    return f"<!doctype html><html><head><meta charset='utf-8'><style>{CSS % dict(W=W, H=H)}</style></head><body>{body}<div class='grain'></div></body></html>"


def art(name, h, y, size=1080, x=0):
    return f"<div class='art' style='height:{h}px;background-image:url(art/{name}.jpg);background-size:{size}px auto;background-position:{-x}px {-y}px'></div>"


def sheet(top, inner, seed, n=None, total=None):
    num = f"<div class='num'>{n}/{total}</div>" if n else ''
    return (f"<div class='sheet' style='top:{top}px;clip-path:{torn(True, seed)}'><div class='in'>{inner}</div>{num}"
            f"<div class='handle'>{HANDLE}</div>{HEART}</div>")


# ───────── FEED CAROUSEL 1080x1350 ─────────
T = 7
FEED = [
    # 1 cover: full art, torn banner
    art('morning', 1350, 0, 1250, 60) +
    "<div class='banner' style='top:760px;clip-path:" + torn(True, 11, 40, 22) + "'><h1>1,000 of you.<br><u>Thank you.</u></h1>"
    "<div class='sub'>and something new we're starting, together</div></div>"
    f"<div class='handle' style='color:#F3E9DD;bottom:40px'>{HANDLE}</div>",
    art('night', 640, 330) + sheet(560, "<div class='kicker'>your messages</div><h1>You changed<br>this page.</h1>"
        "<p>You asked where to find help. You told us stories you'd never told anyone.</p>", 2, 2, T),
    art('circle', 640, 380) + sheet(560, "<div class='kicker'>introducing</div><h1><u>Your Stories</u></h1>"
        "<p>Real experiences from this community, turned into reels for someone who feels just like you.</p>", 3, 3, T),
    sheet(0, "<div class='kicker' style='margin-top:40px'>how to join</div><h1>Three small steps.</h1><ol>"
        "<li><b>1</b><span>Tell us what you've been through, in your own words.</span></li>"
        "<li><b>2</b><span>Share what helps you cope, even a little.</span></li>"
        "<li><b>3</b><span>Choose how we share it: anonymous, first name, or a tag.</span></li></ol>", 4, 4, T),
    art('door', 640, 680) + sheet(560, "<div class='kicker'>your story is safe here</div><h1>Anonymous,<br>unless you say so.</h1>"
        "<p>Details changed for privacy. Ask us to remove it anytime by DM.</p>", 5, 5, T),
    art('reply', 640, 600) + sheet(560, "<div class='kicker'>not ready to share?</div><h1>That's okay too.</h1>"
        "<p>Like, comment, and send a reel to someone who needs it. That's how this place grows.</p>", 6, 6, T),
    art('end', 640, 430) + sheet(560, "<h1>Tell us<br><u>your story.</u></h1><p>The form is in our bio.</p>"
        "<p class='small' style='margin-top:40px'>We're not therapists. If you're struggling right now, please reach out to a local helpline.</p>", 7, 7, T),
]

# ───────── STORY FRAMES 1080x1920 ─────────
STORY = [
    art('morning', 1300, 0) + sheet(1240, "<p style='margin-top:250px;text-align:center'>something new is coming, and it's about you</p>", 25) +
    "<div class='banner' style='top:960px;clip-path:" + torn(True, 21, 40, 22) + "'><h1>We just crossed<br><u>1,000 of you.</u></h1>"
    "<div class='sub'>thank you for feeling with us</div></div>",
    art('night', 1100, 250) + sheet(1000, "<div class='kicker'>because of your messages</div><h1>We're starting<br><u>Your Stories.</u></h1>"
        "<p>Share what you've been through and how you cope. We'll turn it into a reel for someone who needs it.</p>", 22),
    art('door', 1100, 250) + sheet(1000, "<div class='kicker'>safe and gentle</div><h1>Anonymous,<br>unless you say so.</h1>"
        "<p>You choose how it's shared. Remove it anytime by DM.</p>", 23),
    art('end', 1300, 0) + sheet(1240, "<p style='margin-top:40px;text-align:center'>tap the link below to share yours</p>", 26) +
    "<div class='banner' style='top:300px;clip-path:" + torn(True, 24, 40, 22) + "'><h1>Tell us<br><u>your story.</u></h1>"
    "<div class='sub'>what you've been through, and what helps</div></div>"
    "<div class='sticker' style='top:1480px;border-color:#C9767B;color:#B5656A;background:rgba(201,118,123,.08)'>place link sticker here</div>",
]


def render(items, W, H, prefix):
    out = HERE / 'out'; out.mkdir(exist_ok=True)
    for i, body in enumerate(items, 1):
        h = HERE / f'_{prefix}{i}.html'; h.write_text(page(W, H, body), encoding='utf-8')
        png = out / f'{prefix}{i:02d}.png'
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                        f'--window-size={W},{H}', '--virtual-time-budget=3000', f'--screenshot={png}', h.as_uri()],
                       capture_output=True)
        print(png.name, png.exists())


render(FEED, 1080, 1350, 'feed_')
render(STORY, 1080, 1920, 'story_')
