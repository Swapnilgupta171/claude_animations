"""Write the 40 TOP20 projects (20 topics x {T trial, M main}) into insta-animation/projects/TP<nn><T|M>_<slug>/.
  python build.py           write projects that don't exist yet
  python build.py --force   rewrite script.json/scenes.json of every TP project
  python build.py --only TP01T,TP01M
Topics and lines: topics.py. Plan: PLAN.md. Looks: LOOKS below (new palettes added to engine-lab 2026-12-20).
"""
import json, re, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
from topics import TOPICS

FORCE = '--force' in sys.argv
ONLY = set(sys.argv[sys.argv.index('--only') + 1].split(',')) if '--only' in sys.argv else None

# The new visual set: same Soft Paper Cut material and characters, new hue families, fonts and grades.
LOOKS = {
    'sage':       dict(palette='sage',       warm='peach', font='Georgia',           finish='aspiration'),
    'slate':      dict(palette='slate',      warm='amber', font='Constantia',        finish='pain'),
    'midnight':   dict(palette='midnight',   warm='rose',  font='Fraunces',          finish='pain'),
    'lavender':   dict(palette='lavender',   warm='peach', font='Candara',           finish='validation'),
    'terracotta': dict(palette='terracotta', warm='amber', font='Bookman Old Style', finish='aspiration'),
}
ORDER = list(LOOKS)
MUSIC = ['sad-piano-1', 'emotional-piano-1', 'strings-quartet', 'sad-piano-rain', 'ambient-melancholic', 'emotional-piano-2',
         'sad-piano-story-past', 'cello', 'strings-violin', 'sad-piano-2', 'hopeful-warm']
TWO = {'cafe', 'split', 'umbrella', 'doorway', 'bench', 'lens', 'scales', 'inner_window', 'memory', 'kidhome'}
OPT_KEYS = {'night', 'leaves', 'alone', 'table', 'frost', 'items', 'set', 'rows', 'lit', 'cards', 'who', 'inside', 'crowd',
            'spot', 'me_x', 'morning', 'mode', 'blanket', 'dark', 'jar', 'mist', 'sun', 'mood', 'glow', 'kind', 'open'}


def clean(text):
    return text.replace('*', '')


def keys_of(text):
    return [m.lower() for m in re.findall(r"\*([^*]+)\*", text)]


def caps_of(text):
    """'She *watches* before…' → 'SHE *WATCHES | BEFORE …', chunks of at most 4 words."""
    words = text.split()
    out = []
    for w in words:
        star = w.startswith('*') or '*' in w[:2]
        bare = w.replace('*', '').upper()
        out.append(('*' if star else '') + bare)
    chunks, cur = [], []
    for w in out:
        cur.append(w)
        if len(cur) == 4 or w.endswith(('.', ',', '?', '!')) and len(cur) >= 2:
            chunks.append(' '.join(cur)); cur = []
    if cur:
        if chunks and len(cur) == 1 and len(chunks[-1].split()) < 4: chunks[-1] += ' ' + cur[0]
        else: chunks.append(' '.join(cur))
    return ' | '.join(chunks)


def word_in(text, w):
    toks = [t.strip(".,?!:;'\"").lower() for t in clean(text).replace('—', ' ').split()]
    return w.lower() in toks


def shot(lines, role, spec, text, look, *, hook=False):
    scene, beats_s, extra = spec
    extra = dict(extra)
    keys = keys_of(text)
    key = keys[0] if keys else None
    s = {'lines': lines, 'role': role, 'scene': scene}
    cast = extra.pop('cast', None)
    if cast is None:
        cast = {'me': 'woman'}
        if scene in TWO: cast['other'] = 'man'
        if scene in ('peel', 'shadow', 'unfold', 'details'): cast = {'other': 'woman'}
    if 'other' in extra and scene == 'stage': cast['other'] = extra.pop('other')
    s['cast'] = cast
    who = extra.pop('who', None)
    beats = []
    for b in beats_s.split():
        do, w = b.split('@')
        w = key if w == 'KEY' else w
        if not w or not word_in(text, w):
            print(f'  ! {scene}: beat word "{w}" not in line: {clean(text)}'); continue
        d = {'on': w.split()[0], 'do': do}
        if do in ('turn_away', 'turn_back', 'look_away') and who: d['who'] = who
        beats.append(d)
    if beats: beats[-1]['key'] = True
    s['beats'] = beats
    syms = extra.pop('symbols', None)
    if syms:
        ok = []
        for sy in syms:
            if not word_in(text, sy['on']): print(f'  ! symbol word "{sy["on"]}" not in line'); continue
            ok.append(sy)
        if ok: s['symbols'] = ok
    opts = {}
    chat = extra.pop('chat', None)
    if chat:
        c = {'time': chat['time'], 'from': chat['from'], 'in': chat['in'], 'out': ['', ''], 'typed': chat.get('typed', '')}
        if 'old' in chat: c['old'] = chat['old']
        opts['mode'] = 'call'; opts['chat'] = c
    path_me = extra.pop('path_me', False)
    extra.pop('warm', None)
    for k in list(extra):
        if k in OPT_KEYS: opts[k] = extra.pop(k)
    if extra: print(f'  ! unused keys {list(extra)} on {scene}')
    if opts: s['options'] = opts
    if scene == 'home':
        first = beats[0]['on'] if beats else None
        if chat and first:
            s['path'] = [{'at': 'me', 'size': 'mid'}, {'on': first, 'at': 'phone', 'size': 'detail', 'dur': 0.9}]
        else:
            s['path'] = [{'at': 'me', 'size': 'mid'}]
    return s


PACE = {'af_nicole': 1.15, 'af_kore': 0.92, 'af_bella': 0.92, 'bf_isabella': 1.0, 'bf_emma': 0.95, 'af_heart': 0.95}   # others 1.04. bf_isabella at 1.15 read 2.9 words/s (too quick; target ~2.6). 2026-12-20: first voice (af_nicole) read 115 words in 60 s; the December batch ran ~1.15-1.2
FALLBACK = ['stage', 'wide', 'room', 'mirror', 'road', 'cafe']


def fix_scene_counts(shots):
    """Lint: a scene in at most 3 shots, never 3 in a row. Swap extra middle shots (never the hook or the last shot)
    to a one-person scene that is still free; actor beats carry over, scene-only options are dropped."""
    from collections import Counter
    def bad():
        c = Counter(s['scene'] for s in shots)
        for i in range(1, len(shots) - 1):
            sc = shots[i]['scene']
            row = i >= 2 and shots[i - 1]['scene'] == shots[i - 2]['scene'] == sc
            if c[sc] > 3 or row: return i
        return None
    for _ in range(20):
        i = bad()
        if i is None: return
        c = Counter(s['scene'] for s in shots)
        near = {shots[j]['scene'] for j in (i - 1, i + 1) if 0 <= j < len(shots)}
        new = next(f for f in FALLBACK if c[f] < 3 and f not in near and f != shots[i]['scene'])
        s = shots[i]
        print(f'    scene fix: shot {i} {s["scene"]} -> {new}')
        s['scene'] = new
        s['cast'] = {'me': s['cast'].get('me', 'woman') if s['cast'].get('me') not in ('child', 'boy') else 'woman'}
        if new == 'cafe': s['cast']['other'] = 'woman'
        s.pop('path', None)
        opts = {k: v for k, v in (s.pop('options', {}) or {}).items() if new == 'wide' and k == 'frost'}
        if opts: s['options'] = opts
        s['beats'] = [b for b in s['beats'] if b['do'] in ACTOR] or [{'on': s['beats'][0]['on'], 'do': 'look_down', 'key': True}] if s['beats'] else []
        if s['beats']: s['beats'][-1]['key'] = True


ACTOR = {'weary', 'open_smile', 'crack', 'sad', 'calm', 'tear', 'laugh', 'smile', 'forced_smile', 'eyes_close', 'eyes_open',
         'look_down', 'look_up', 'blush', 'straighten', 'slump', 'light_on', 'light_bright', 'light_dim', 'halo', 'cloud_in',
         'cloud_heavy', 'cloud_ease', 'turn_away', 'turn_back', 'lean_in', 'step_back'}


def line(text, **k):
    return dict(text=clean(text), caps=caps_of(text), **k)


def build(t, ti, variant):
    vid = f"TP{t['id'][1:]}{variant}"
    name = f"{vid}_{t['slug']}"
    P = ROOT / name
    if P.exists() and not FORCE and (P / 'scenes.json').exists():
        return name, 'kept'
    lk_name = ORDER[ti % 5] if variant == 'T' else ORDER[(ti + 2) % 5]
    lk = LOOKS[lk_name]
    hk = t['hooks'][variant]
    body = t['body']
    n = 1 + len(body)
    rv = t['reveal']
    texts = [hk['text']] + [b[0] for b in body]
    # per-line voice: hook a touch quicker, proof 1.0-1.05, twist/reveal 0.9, last two slow and soft
    lines = []
    for i, tx in enumerate(texts):
        d = {}
        if i == 0: d.update(speed=1.0, gap=0.4)
        elif i < rv - 1: d.update(speed=1.03, gap=0.3)
        elif i == rv - 1: d.update(speed=0.95, gap=0.75)
        elif i == rv: d.update(speed=0.9, gap=0.45)
        elif i >= n - 2: d.update(speed=0.86, gap=0.6, vol=0.9)
        else: d.update(speed=0.97, gap=0.35)
        d['speed'] = round(d['speed'] * PACE.get('af_heart' if ti >= 5 else t['voice'], 1.04), 3)
        lines.append(line(tx, **d))
    roles = ['hook'] + ['feel'] * (rv - 1) + ['fact'] + ['cost'] * max(0, n - rv - 4) + ['help'] * 2 + ['warm']
    roles = (roles + ['warm'] * n)[:n]
    roles[-1] = 'warm'
    simple = ti >= 5   # 2026-12-21 owner: topics 06+ simple: old voice af_heart, no music bed, fewer cuts (2 lines per shot)
    shots = [shot([0], 'hook', hk['shot'], texts[0], lk, hook=True)]
    i = 1
    while i <= len(body):
        tx, spec = body[i - 1]
        pair = simple and i + 1 <= len(body) and i != rv and i + 1 != rv and i + 1 < n - 1
        shots.append(shot([i, i + 1] if pair else [i], roles[i], spec, tx, lk))
        i += 2 if pair else 1
    fix_scene_counts(shots)
    music = MUSIC[(ti * 2 + (0 if variant == 'T' else 1)) % len(MUSIC)]
    script = {
        'title': t['title'],
        'voice': 'af_heart' if simple else t['voice'], 'speed': 1.0, 'lead': 0.15, 'outro': 3.0, 'gap': 0.4,
        **({'music': 'none', 'sfx_soft': True} if simple else {'music': f'file:pixabay/{music}.mp3', 'music_norm': 'rms', 'music_db': -5, 'music_duck': 0.3, 'sfx_soft': True}),
        'caption_font': lk['font'], 'series': 'none',
        'reveal': rv,
        'hook_card': hk['card'], 'hook_card_t': 1.3,
        'cover': hk['cover'], 'cover_t': 2.0,
        'script_method': 'flip',
        'finish': {'look': lk['finish'], 'calm_from': n - 2},
        'sources': [f"Topic from {t['src_note']} (https://www.instagram.com/reel/{t['src']}/). Our own words; no lines copied.",
                    'competitor-intel/ 531-reel study (sheets/creator-funnels.xlsx).'],
        'post': {'caption': f"{t['caption']}\n\n{t['question']}", 'hashtags': t['tags']},
        'reel_lab': {'variant': vid, 'version': 'trial' if variant == 'T' else 'main', 'look': lk_name,
                     'source_reel': t['src'], 'batch': 'TOP20_remakes 2026-12-20', 'series': 'none (owner: no series for now)'},
        'lines': lines,
    }
    scenes = {'kit': 3, 'direction': 'world', 'palette': lk['palette'],
              'warm_turn': {'from_line': n - 2, 'to': lk['warm'], 'over_lines': 2}, 'shots': shots}
    P.mkdir(exist_ok=True)
    (P / 'script.json').write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding='utf-8')
    (P / 'scenes.json').write_text(json.dumps(scenes, indent=2, ensure_ascii=False), encoding='utf-8')
    if not (P / 'WISHLIST.md').exists(): (P / 'WISHLIST.md').write_text('none\n', encoding='utf-8')
    words = sum(len(clean(x).split()) for x in texts)
    return name, f'{lk_name:10} {music:22} {n} lines {words} words'


for ti, t in enumerate(TOPICS):
    for v in ('T', 'M'):
        vid = f"TP{t['id'][1:]}{v}"
        if ONLY and vid not in ONLY: continue
        name, st = build(t, ti, v)
        print(f'{name:45} {st}')
