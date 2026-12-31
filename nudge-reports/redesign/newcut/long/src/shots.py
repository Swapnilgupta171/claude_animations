"""Approved headline screenshots (owner OK 2026-12-22). Headless Chrome, viewport only, no login, no form input.
D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe -B src/shots.py [key ...]"""
import sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT = Path(__file__).resolve().parent.parent / 'media' / 'pages'; OUT.mkdir(parents=True, exist_ok=True)
PAGES = {
 'bloomberg': 'https://www.bloomberg.com/news/articles/2025-10-28/paid-armies-of-clippers-boost-internet-stars-like-mrbeast',
 'spokesman': 'https://www.spokesman.com/stories/2025/oct/28/paid-armies-of-clippers-boost-internet-stars-like-',
 'contentrewards': 'https://contentrewards.com/articles/gta-6-clipping',
 'gameinformer': 'https://gameinformer.com/tips-tricks/2026/11/25/grand-theft-auto-vis-breakout-star-is-cool-dog-heres-how-to-meet-them',
 'earlygame': 'https://earlygame.com/news/influencers/ishowspeed-delivers-a-speech-in-mandarin-from-a-skyscraper-ledge-1-100-feet-above-shanghai',
 'globaltimes': 'https://www.globaltimes.cn/page/202612/1375803.shtml',
}
keys = sys.argv[1:] or list(PAGES)
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True)
    ctx = b.new_context(viewport={'width': 1440, 'height': 1000}, device_scale_factor=1.5, locale='en-US',
                        user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36')
    for k in keys:
        pg = ctx.new_page()
        try:
            pg.goto(PAGES[k], wait_until='domcontentloaded', timeout=45000); time.sleep(5)
            # decline / close consent banners where a reject button exists (privacy-preserving choice)
            for label in ['Reject all', 'Reject All', 'Decline', 'Only necessary', 'Necessary only', 'Do not consent']:
                try:
                    el = pg.get_by_role('button', name=label)
                    if el.count(): el.first.click(timeout=1500); time.sleep(1); break
                except Exception: pass
            pg.screenshot(path=str(OUT / f'{k}.png'))
            # also a taller capture so the headline + first lines are available for framing
            pg.screenshot(path=str(OUT / f'{k}_tall.png'), clip={'x': 0, 'y': 0, 'width': 1440, 'height': 1800}, full_page=True)
            print(k, 'ok', pg.title()[:90])
        except Exception as e:
            print(k, 'FAIL', str(e)[:150])
        pg.close()
    b.close()
