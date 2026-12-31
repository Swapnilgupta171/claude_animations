"""Preview-sized assets from media/ (gathered footage) and the approved 2-minute cut. python -B src/prep.py [only...]
Clips: muted, 30 fps, keyframe every 0.5 s (fast seeking), trimmed AROUND the CREDITS.md 'avoid' ranges.
Pages: head shot -> pg_*.jpg; quote close-up cropped to its paragraph box -> pq_*.jpg (+ box position in assets/img/quotes.json)."""
import json, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageOps
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent
M, A, LONG = F / 'media', F / 'assets', F.parent / 'long'
(A / 'img').mkdir(parents=True, exist_ok=True); (A / 'vid').mkdir(exist_ok=True); (F / 'tmp').mkdir(exist_ok=True)
ONLY = set(sys.argv[1:])
def ff(*a): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *a], check=True)

# key, file, start, dur, width   (start/dur in seconds inside the gathered file)
CLIPS = [
    ('sx1', 'vid_speed_shanghai_extra/vid_speed_shanghai_extra_65-86s.mp4', 0, 17, 1280),   # arms spread, tether (chat usernames top right: cropped in the player)
    ('sx2', 'vid_speed_shanghai_extra/vid_speed_shanghai_extra_185-199s.mp4', 3, 11, 1280), # drone: Jin Mao, towers, skyline
    ('rb1', 'vid_speed_robot/vid_speed_robot_2170-2192s.mp4', 0, 14, 1280),                 # Speed + robot + host
    ('rb2', 'vid_speed_robot/vid_speed_robot_2228-2250s.mp4', 4.5, 18, 1280),               # the fight
    ('ex1', 'vid_expedia_travel_like_speed/vid_expedia_travel_like_speed.mp4', 0, 38, 1280),# Expedia's own ad (short excerpts only)
    ('ex2', 'vid_expedia_travel_like_speed/vid_expedia_travel_like_speed.mp4', 64, 8, 1280),# speedboat
    ('eg', 'vid_expedia_going_places/vid_expedia_going_places.mp4', 0, 18.4, 1280),         # stops before the crowd/children at 18+
    ('g2a', 'vid_gta6_trailer2/vid_gta6_trailer2_6-18s.mp4', 0, 12, 1280),
    ('g2b', 'vid_gta6_trailer2/vid_gta6_trailer2_34-46s.mp4', 0, 12, 1280),
    ('g2c', 'vid_gta6_trailer2/vid_gta6_trailer2_126-128s.mp4', 0, 2, 1280),
    ('g2d', 'vid_gta6_trailer2/vid_gta6_trailer2_154-163s.mp4', 0, 6.8, 1280),             # cut before the old-date end card
    ('gla', 'vid_gta6_launch_trailer/vid_gta6_launch_trailer_14-28s.mp4', 5.6, 8.4, 1280),  # after the gun shot at 4 s
    ('glb', 'vid_gta6_launch_trailer/vid_gta6_launch_trailer_44-58s.mp4', 2.2, 5.6, 1280),  # skips the dancer (0-2) and the gun (8-9.5)
    ('glc', 'vid_gta6_launch_trailer/vid_gta6_launch_trailer_44-58s.mp4', 9.8, 4.2, 1280),
    ('gld', 'vid_gta6_launch_trailer/vid_gta6_launch_trailer_75-86s.mp4', 1.5, 9.5, 1280),  # logo, Nov 19 card
    ('wsj1', 'vid_wsj_tiktok/vid_wsj_tiktok_0-22s.mp4', 0, 22, 1280),
    ('wsj2', 'vid_wsj_tiktok/vid_wsj_tiktok_43-80s.mp4', 3, 28.5, 1280),                    # skips the profanity (0-2) and the upset person (32-37)
    ('os', 'vid_oceanspray_truck/vid_oceanspray_truck.mp4', 29, 20, 1280),
    ('st', 'vid_abc7_stanley/vid_abc7_stanley_0-30s.mp4', 4, 24, 1280),
    ('km1', 'vid_kingofmeat_mrbeast/vid_kingofmeat_mrbeast_0-30s.mp4', 0, 30, 1280),
    ('km2', 'vid_kingofmeat_mrbeast/vid_kingofmeat_mrbeast_86-113s.mp4', 0, 23, 1280),
]
for k, f, ss, d, w in CLIPS:
    if ONLY and k not in ONLY: continue
    out = A / 'vid' / f'{k}.mp4'
    ff('-ss', str(ss), '-t', str(d), '-i', str(M / f), '-an', '-vf', f'scale={w}:-2,fps=30', '-c:v', 'libx264', '-crf', '29',
       '-preset', 'medium', '-g', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out))
    print(k, round(out.stat().st_size / 1e6, 1), 'MB', flush=True)

# the approved 2-minute cut's clips, stills and cold-open clip audio (copied, untouched)
if not ONLY or 'long' in ONLY:
    for k in ('a1', 'a2', 'b1'): shutil.copy2(LONG / 'assets' / 'vid' / f'{k}.mp4', A / 'vid' / f'{k}.mp4')
    for f in (LONG / 'assets' / 'img').glob('*.jpg'): shutil.copy2(f, A / 'img' / f.name)
    shutil.copy2(LONG / 'tmp' / 'a1_audio.wav', F / 'tmp' / 'a1_audio.wav')

def img(src, out, w=None, h=None, crop=None, q=84):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    if crop: im = im.crop(crop)
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    if h and im.height > h: im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    im.save(A / 'img' / out, 'JPEG', quality=q); return im.size

if not ONLY or 'img' in ONLY:
    PH = F.parents[1] / 'shorts' / 'photos'
    for k in ['ps5', 'scissors', 'phone_hand', 'phone_coffee', 'cranberry_harvest', 'stanley_shop', 'gta6_tram', 'gta6_miami']:
        print(k, img(M / f'photo_{k}' / f'photo_{k}.jpg', f'ph_{k}.jpg', w=1920, h=1600))
    print(img(M / 'photo_stanley_limit2' / 'photo_stanley_limit2.png', 'ph_stanley_limit2.jpg', w=1400))
    print(img(M / 'thumb_speed_shanghai_stream' / 'thumb_speed_shanghai_stream.jpg', 'thumb_shanghai.jpg'))
    print(img(PH / 'speed-2021-arcade.jpg', 'speed2021.jpg', h=1000))
    # page heads: top of the page (2560 px wide captures), headline area
    HEAD = {  # name: crop box in capture pixels (x0, y0, x1, y1)
        'abc7_oceanspray': (0, 0, 2560, 1500), 'abc7_stanley': (0, 0, 2560, 1500), 'adweek_gta6': (0, 0, 2560, 1700),
        'arxiv_baumann': (0, 0, 2560, 1500), 'canada_release': (0, 0, 2560, 1500), 'cnbc_princeton': (0, 0, 2560, 1700),
        'contentrewards_gta6': (0, 0, 2560, 1000), 'deseret_stanley': (0, 0, 2560, 1700), 'dexerto_popeyes': (0, 0, 2560, 1700),
        'dexerto_speed_tears': (0, 0, 2560, 1700), 'digiday_clipping': (0, 0, 2560, 1500), 'digiday_expedia': (0, 0, 2560, 1500),
        'gamesradar_zelnick': (0, 0, 2560, 1700), 'hoteldive_expedia': (0, 0, 2560, 1700), 'kelleydrye_polymarket': (0, 0, 2560, 1500),
        'marketingdive_stanley': (0, 0, 2560, 1700), 'nrn_popeyes': (0, 0, 2560, 1750), 'pcgamer_trailer_views': (0, 0, 2560, 1700),
        'scripps_stanley': (0, 0, 2560, 1700), 'techradar_trailer_views': (0, 0, 2560, 1700), 'thewrap_clipping': (0, 0, 2560, 1700),
        'tubefilter_n3on': (0, 0, 2560, 1700), 'tubefilter_wsj': (0, 0, 2560, 1700), 'unboxholics_robot': (0, 0, 2560, 1700),
        'youtube_recs': (0, 0, 2560, 1500),
    }
    for k, c in HEAD.items(): print('pg', k, img(M / f'page_{k}' / f'page_{k}.png', f'pg_{k}.jpg', w=1600, crop=c, q=86))
    # quote close-ups: the paragraph box (CREDITS.md) with room around it
    BOX = {'tubefilter_n3on': [119, 470, 1456, 316], 'digiday_expedia': [170, 596, 1520, 248], 'youtube_recs': [144, 518, 1088, 403],
           'tubefilter_wsj': [119, 554, 1456, 333], 'cnbc_princeton': [574, 667, 1006, 105], 'kelleydrye_polymarket': [180, 554, 1373, 332],
           'abc7_oceanspray': [160, 636, 1287, 168], 'abc7_stanley': [160, 663, 1287, 112], 'scripps_stanley': [250, 1201, 1380, 180],
           'cnbc_stanley': [449, 601, 1170, 239], 'marketingdive_stanley': [272, 558, 1230, 323], 'deseret_stanley': [204, 451, 1480, 115],
           'pcgamer_trailer_views': [358, 665, 1204, 240], 'gamesradar_zelnick': [358, 629, 1204, 312], 'dexerto_popeyes': [0, 633, 1473, 174],
           'contentrewards_gta6': [304, 608, 1280, 224], 'contentrewards_gta6_notrockstar': [304, 608, 1280, 224]}
    Q = {}
    for k, (x, y, w, h) in BOX.items():
        page = k.replace('_notrockstar', '')
        src = M / f'page_{page}' / (f'page_{k}_quote.png')
        im = Image.open(src).convert('RGB')
        px, py = 110, 150
        c = (max(0, x - px), max(0, y - py), min(im.width, x + w + px), min(im.height, y + h + py))
        sz = img(src, f'pq_{k}.jpg', w=1500, crop=c, q=88)
        s = sz[0] / (c[2] - c[0])
        Q[k] = dict(w=sz[0], h=sz[1], box=[round((x - c[0]) * s), round((y - c[1]) * s), round(w * s), round(h * s)])
        print('pq', k, Q[k])
    json.dump(Q, open(A / 'img' / 'quotes.json', 'w'), indent=1)
