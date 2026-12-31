"""Check a project's script.json and scenes.json BEFORE spending time on voice or rendering.
Every message says what is wrong and how to fix it. Exit code 0 = OK (warnings allowed), 1 = errors.

  python tools/lint.py <project>            both files (scenes words are checked once data/words.json exists)
  python tools/lint.py <project> --script   only script.json
"""
import sys as _sys
try: _sys.stdout.reconfigure(encoding='utf-8', errors='replace'); _sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
import json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CAT = json.loads((HERE.parent / 'catalog.json').read_text(encoding='utf-8'))
VOICES = ['af_heart', 'af_nicole', 'af_bella', 'bf_emma', 'bm_fable', 'bm_george', 'am_michael', 'am_puck', 'am_fenrir', 'am_onyx', 'af_kore', 'bf_isabella']
BANNED = ['scientifically proven', 'proven that psychic', 'guaranteed', 'cure', 'diagnos', 'always means', '100%']
norm = lambda w: re.sub(r"[^a-z0-9']+", '', w.lower())
errors, warns = [], []
E = errors.append
Wn = warns.append



def published_scenes(root):
    """scenes.json of every published reel: videos/<name>/ and the sorted videos/new|old/<name>/, by folder name."""
    return sorted(list(root.glob('*/scenes.json')) + list(root.glob('*/*/scenes.json')), key=lambda f: f.parent.name)

PROMISE = ['by the end', 'end of this', "you'll know", "you'll understand", 'you will know', 'you will understand', "here's what", 'here is what',
           'stop.', 'three things', 'two things', '3 things', "there's a reason", 'the reason', 'watch', 'stay', 'already know']
def lint_open_loop(S, lines):
    """Open-loop method (insta-animation/SCRIPT-RULES.md, 2026-11-29): promise + mirror hook, inner voice in the middle,
    the 'why' held back to ~70 %, one question before it, and a hook card that asks instead of answering.
    "script_method": "classic" in script.json turns these warnings off."""
    n = len(lines)
    if not n: return
    tip = ' (SCRIPT-RULES.md; "script_method": "classic" silences this)'
    t0 = ' '.join(ln.get('text', '') for ln in lines[:4]).lower()   # the promise may follow a state line (rule 0)
    if not any(k in t0 for k in PROMISE):
        Wn('lines 0-3: no promise. Open with a reason to stay to the end, e.g. "Stop. By the end, you will know why..."' + tip)
    rv = S.get('reveal')
    if not isinstance(rv, int) or not 0 < rv < n:
        Wn('script.json: add "reveal": <index of the first line that gives the why>' + tip); rv = None
    elif not 0.55 <= rv / n <= 0.85:
        Wn(f'reveal is line {rv} of {n} ({rv / n:.0%}). Hold the why back to 55-85 % of the lines' + tip)
    end = rv if rv else n
    if not any(ln.get('text', '').strip().endswith('?') for ln in lines[max(1, int(n * 0.4)):end]):
        Wn('no question line just before the reveal (e.g. "So why does it always land on you?")' + tip)
    quoted = sum(1 for ln in lines[1:end] if ln.get('caps', '').count('"') >= 2)
    if quoted < 2:
        Wn(f'only {quoted} inner-thought line(s) before the reveal. Put at least 2 of her real thoughts in quotes in "caps"' + tip)
    hc = S.get('hook_card')
    if hc and rv:
        hw = {norm(w) for w in hc.replace('|', ' ').replace('*', '').split() if len(norm(w)) > 3}
        rw = {norm(w) for ln in lines[rv:rv + 2] for w in ln.get('text', '').split()}
        if hw and len(hw & rw) / len(hw) >= 0.5:
            Wn(f'hook_card "{hc}" repeats the reveal. Make it the question, e.g. "WHY YOU HURT | THE *MOST"' + tip)


YOU = {'you', "you're", 'your', 'yourself', "you've", "you'll", "you'd"}
ORDERS = ('stop ', "don't ", 'you need to', 'you have to', 'you should', "here's the harsh", 'the harsh truth', 'number one')
FLIP = re.compile(r"\b(not|isn't|wasn't|never|rarely|aren't)\b[^.?!]{0,80}\b(but|it's|it is|because|they're|she's|he's|usually|which)\b"
                  r"|\bwhich is what makes\b|\bmost people get\b|\bhere's the surprising\b")
def lint_flip(S, lines):
    """Verdict-flip method (insta-animation/SCRIPT-RULES.md, 2026-12-19): line 0 names a person in the third person,
    the verdict turns in lines 1-3, "you" only in the second half, reveal at 40-75 %, a quotable close, no orders."""
    n = len(lines)
    if not n: return
    tip = ' (SCRIPT-RULES.md, verdict flip)'
    tx = [ln.get('text', '') for ln in lines]
    w0 = [norm(w) for w in tx[0].split()]
    if w0 and w0[0] in YOU and not tx[0].strip().endswith('?'):
        Wn('line 0 starts with "you". Open on a person in the third person ("There\'s a rare kind of person…", "The friend who… is rarely…"); only a question may start with "you"' + tip)
    if any(t.lower().lstrip().startswith(o) for t in tx[:2] for o in ORDERS):
        Wn('lines 0-1 open with an order or a lecture ("Stop…", "Here\'s the harsh truth…"). Describe a person instead' + tip)
    k = max(4, round(n * 0.4))
    if not FLIP.search(' '.join(tx[:k]).lower()):
        Wn(f'lines 0-{k - 1}: no verdict turn. Add "It\'s not because X. It\'s because Y." or "…which is what makes it dangerous."' + tip)
    half = max(1, n // 2)
    you_lines = sum(1 for t in tx[:half] if YOU & {norm(w) for w in t.split()})
    if you_lines > max(1, half // 3):
        Wn(f'{you_lines} of the first {half} lines talk to "you". Stay with they/she/people until about the middle, then turn to "you"' + tip)
    if not any(YOU & {norm(w) for w in t.split()} for t in tx[half:]):
        Wn('the second half never turns to "you". Let it land on her ("So you reason your way into staying…")' + tip)
    rv = S.get('reveal')
    if not isinstance(rv, int) or not 0 < rv < n:
        Wn('script.json: add "reveal": <index of the line where the deeper why lands> (the mixer puts the silence and riser there)' + tip)
    elif not 0.40 <= rv / n <= 0.75:
        Wn(f'reveal is line {rv} of {n} ({rv / n:.0%}). Put the hidden why at 40-75 % of the lines' + tip)
    if not any(len(t.split()) <= 14 for t in tx[-3:-1] or tx[-2:]):
        Wn('no short quotable line before the ending. Close on two mirrored halves, about 12 words' + tip)


def lint_script(P):
    p = P / 'script.json'
    if not p.exists(): E('script.json is missing. Run tools/new.py or copy one from examples/.'); return None
    try: S = json.loads(p.read_text(encoding='utf-8'))
    except Exception as e: E(f'script.json is not valid JSON: {e}'); return None
    for k in ['title', 'lines', 'sources']:
        if k not in S: E(f'script.json: missing "{k}"')
    if S.get('voice', 'af_heart') not in VOICES: E(f'script.json: voice "{S.get("voice")}" unknown. Use one of {VOICES}')
    if not 0.85 <= S.get('speed', 0.95) <= 1.1: E('script.json: speed must be between 0.85 and 1.1 (0.95 is the channel default)')
    _mus = str(S.get('music', 'felt'))
    if _mus not in ['felt', 'sad', 'ethereal', 'none'] and not _mus.startswith('file:'): E('script.json: music must be "felt", "sad", "ethereal", "none" or "file:<track in studio/music/>"')
    if _mus.startswith('file:'):
        _mf = Path(_mus[5:]); _mf = _mf if _mf.is_absolute() else Path(__file__).resolve().parents[2] / 'music' / _mus[5:]
        if not _mf.exists(): E(f'script.json: music file not found: {_mf}')
    lines = S.get('lines', [])
    short = S.get('format') == 'short'   # a 15-25 s one-idea reel (REFERENCE-REELS set 3: an 18 s one-liner had 207K likes)
    if short and not 5 <= len(lines) <= (10 if S.get('banner') else 9): E(f'script.json: {len(lines)} lines. A "short" reel has 5-9 lines.')
    if not short and not 8 <= len(lines) <= 20: E(f'script.json: {len(lines)} lines. Use 10-17 lines (one line = one picture change, 2-4 s each).')
    total = 0
    for i, ln in enumerate(lines):
        txt = ln.get('text', '')
        ws = txt.split(); total += len(ws)
        if len(ws) < 2: E(f'line {i}: "{txt}" is too short; join it with the next line')
        if len(ws) > 16: E(f'line {i}: {len(ws)} words. Split it at a comma into two lines (max 16 words, 6-12 is best).')
        if '"' in txt: Wn(f'line {i}: remove quote marks from "text" (the voice reads it better); keep them only in "caps"')
        if 'caps' in ln:
            cw = [norm(w) for w in ln['caps'].replace('|', ' ').replace('*', '').split() if norm(w)]
            tw = [norm(w) for w in ws if norm(w)]
            if cw != tw: E(f'line {i}: "caps" words must be exactly the "text" words in order.\n      text: {" ".join(tw)}\n      caps: {" ".join(cw)}')
            stars = ln['caps'].count('*')
            if not 1 <= stars <= 2: Wn(f'line {i}: put 1 highlighted word (* in "caps"), or 2 for a contrast pair (found {stars})')
            for ch in ln['caps'].split('|'):
                if len(ch.split()) > 4: Wn(f'line {i}: caption chunk "{ch.strip()}" has more than 4 words; add a | to split it')
        for b in BANNED:
            if b in txt.lower(): E(f'line {i}: avoid "{b}". Frame claims as lived experience or "psychologists think…"')
    if short:
        if not 35 <= total <= (85 if S.get('banner') else 80): E(f'script has {total} words. A "short" reel has 40-70 (about 15-25 s).')
    elif not 80 <= total <= 140: E(f'script has {total} words. Aim for ' + ('95-135 (about 40-55 s).' if S.get('script_method') == 'flip' else '95-125 (about 38-48 s).'))
    elif S.get('script_method') != 'flip' and not 95 <= total <= 125: Wn(f'script has {total} words; 95-125 fits a 38-48 s short best')
    sm = S.get('script_method')
    if sm == 'flip':   # since 2026-12-19
        if not short and not 95 <= total <= 135: Wn(f'script has {total} words; 95-135 fits a 40-55 s flip reel best')
        if S.get('pillar') != 'door': lint_flip(S, lines)   # Door reels are set-up + card, not a verdict flip (SERIES.md)
    elif sm != 'classic': lint_open_loop(S, lines)   # open-loop scripts (29 Nov - 18 Dec) and older ones without the key
    if len(S.get('sources', [])) < 1: E('script.json: add at least one source (a URL or a paper) for every fact you state')
    if 'post' not in S: Wn('script.json: add "post": {"caption": "...", "hashtags": ["empath", ...]} so the publish step writes caption.txt')
    return S


def lint_kit3(P, S, C, shots):
    """kit 3: roles, moves and the variety rules that keep a video from looking like the last one."""
    roles, moves, series = CAT['roles'], CAT['moves'], CAT['series']
    n = len(shots)
    for i, sh in enumerate(shots):
        tag = f'shot {i + 1}'
        r = sh.get('role')
        if r not in roles: E(f'{tag}: add "role": what this shot is doing. One of: ' + ', '.join(f'{k} ({v})' for k, v in roles.items()))
        m = sh.get('move')
        if m and m not in moves: E(f'{tag}: move "{m}" unknown. Use one of {list(moves)}, or delete "move" and the director picks one for the role')
        if m and i > 0 and shots[i - 1].get('move') == m: E(f'{tag}: move "{m}" is the same as the shot before. Delete "move" here (the director will pick a different one) or choose another')
        sc = CAT['scenes'].get(sh.get('scene')) or {}
        ok = list(sh.get('cast', {})) + CAT.get('scene_points', {}).get(sh.get('scene'), []) + ['scene']
        for key in ('at', 'from'):
            if sh.get(key) and sh[key] not in ok: E(f'{tag}: "{key}": "{sh[key]}" is not in this shot. Use a cast slot or scene point: {ok}')
        if sh.get('from') and m != 'follow': Wn(f'{tag}: "from" only works with "move": "follow"')
        if sh.get('transition_from') and sh['transition_from'] not in CAT['sheet_from']: E(f'{tag}: transition_from must be one of {CAT["sheet_from"]}')
        if sum(1 for b in sh.get('beats', []) if b.get('key')) > 1: E(f'{tag}: only one beat may have "key": true (the word the camera reacts to)')
    if shots[0].get('role') in roles and shots[0]['role'] != 'hook': E('shot 1: the first shot must have "role": "hook"')
    if shots[-1].get('role') in roles and shots[-1]['role'] != 'warm' and S.get('cards_at') is None: E(f'shot {n}: the last shot must have "role": "warm"')
    used = [sh.get('role') for sh in shots]
    for r in ('cost', 'fact', 'help'):
        if r not in used: Wn(f'no shot has "role": "{r}". The channel arc is hook, feel, cost, fact, help, warm; check your roles')
    # variety: scenes
    seq = [sh.get('scene') for sh in shots]
    # 2026-12-11 (owner: Felt Sense is slow and calming): a "direction": "world" reel may stay in ONE world template the
    # whole time; the picture changes by camera travel and beats, not by changing scenes. The repeat rules don't apply there.
    one_world = C.get('direction') == 'world' and all(str(CAT['scenes'].get(x, {}).get('desc', '')).startswith('WORLD') for x in set(seq))
    for s in ([] if one_world else sorted(set(seq))):
        if seq.count(s) > 3: E(f'scene "{s}" is used in {seq.count(s)} shots. Use a scene in at most 3 shots; move the others to a scene this video does not use yet: {[x for x in CAT["scenes"] if x not in seq]}')
    if n >= 8 and len(set(seq)) < 5: E(f'only {len(set(seq))} different scenes in {n} shots. Use at least 5. Not used yet: {[x for x in CAT["scenes"] if x not in seq]}')
    for i in range(2, 0 if one_world else n):
        if seq[i] == seq[i - 1] == seq[i - 2]: E(f'shots {i - 1}-{i + 1}: scene "{seq[i]}" three times in a row. Change the middle or last one')
    if n < 7: Wn(f'only {n} shots. 8 to 11 shots keeps the picture changing')
    if sum(1 for sh in shots if sh.get('transition') == 'leaves') > 2: Wn('more than 2 "leaves" transitions. Delete "transition" on some shots and the director will vary them')
    # series: the look of the series this reel belongs to
    key = (S or {}).get('series')
    if key not in series: E(f'script.json: add "series": one of {list(series)} ({", ".join(k + " = " + v["name"] for k, v in series.items())})'); return
    se = series[key]
    if C.get('palette') not in se['cool']: Wn(f'series "{key}" opens in {se["cool"]}; "palette" is "{C.get("palette")}"')
    if (C.get('warm_turn') or {}).get('to') not in se['warm']: Wn(f'series "{key}" turns warm to {se["warm"]}; warm_turn.to is "{(C.get("warm_turn") or {}).get("to")}"')
    if seq[0] not in se['opens']: Wn(f'series "{key}" usually opens on one of {se["opens"]}; shot 1 is "{seq[0]}"')
    beats = {b.get('do') for sh in shots for b in sh.get('beats', [])}
    if not (set(seq) & set(se['motif']['scenes'])) and not (beats & set(se['motif']['beats'])):
        E(f'series "{key}" needs its signature picture at least once: a scene from {se["motif"]["scenes"]} or a beat from {se["motif"]["beats"]}')
    core = [s for s in set(seq) if seq.count(s) >= 2]
    if not core: Wn('no scene appears twice. Pick one CORE PICTURE for this reel and show it 2 or 3 times as it changes (cold, turning, warm)')
    # the opening must differ from the last published reel (BRAND.md: never the same palette and scene twice in a row)
    me_ = P.name.split('_', 1)[-1]
    vids = sorted((f for f in published_scenes(HERE.parent.parent.parent / 'videos') if f.parent.name != P.name and not same_reel(f.parent.name.split('_', 1)[-1], me_)), key=lambda f: f.parent.name)
    if vids and P.resolve().parent.name == 'projects':
        try: last = json.loads(vids[-1].read_text(encoding='utf-8'))
        except Exception: last = {}
        ls = (last.get('shots') or [{}])[0].get('scene')
        if ls == seq[0] and last.get('palette') == C.get('palette'): E(f'this reel opens exactly like the last one ("{vids[-1].parent.name}": {ls}, {last.get("palette")}). Change the first scene or the palette')
        elif ls == seq[0]: Wn(f'the last reel ("{vids[-1].parent.name}") also opened on "{ls}". A different first scene looks fresher')


def same_reel(a, b):
    """social-hangover and social-hangover-v2 are versions of one reel, not a repeat."""
    base = lambda x: re.sub(r'-(v\d+|original|engine|redo)$', '', x)
    a, b = base(a), base(b)
    return a == b or a.startswith(b) or b.startswith(a)


def find_word(words, lines, w):
    n = norm(w)
    return [x for x in words if x['line'] in lines and norm(x['w']).startswith(n)]


SYM_KEYS = {'show', 'on', 'at', 'nth', 'delay', 'place', 'sound', 'id', 'to', 'label', 'cross', 'gone', 'tick', 'cut', 'mend'}


def lint_symbols(tag, sh, sc, cast, lines, words, S, k3):
    """symbols (engine/symbols.js): felt props that build on a word. First entry for a show+at = it appears; repeats = updates."""
    syms = sh.get('symbols', [])
    if not syms: return
    if not isinstance(syms, list): E(f'{tag}: "symbols" must be a list of {{"show": ..., "on": ...}}'); return
    cat = CAT.get('symbols', {})
    ok_at = list(cast) + CAT.get('scene_points', {}).get(sh.get('scene'), []) + CAT.get('symbol_areas', [])
    seen = set()
    for y in syms:
        show = y.get('show')
        if show not in cat: E(f'{tag}: symbol "{show}" unknown. Use one of: ' + ', '.join(cat)); continue
        for k in y:
            if k not in SYM_KEYS: E(f'{tag}: symbol "{show}" has an unknown field "{k}". Fields: show, on, at, label, to, and for updates: {cat[show]["updates"]}')
        at = y.get('at', 'me')
        if at not in ok_at: E(f'{tag}: symbol "{show}" at "{at}" is not in this shot. Use a cast slot, a point of "{sh.get("scene")}", or an area: {ok_at}'); continue
        if y.get('place') and y['place'] not in CAT.get('symbol_places', []): E(f'{tag}: place "{y["place"]}" unknown. Use one of {CAT.get("symbol_places")}')
        key = f'{show}@{at}' + (f'#{str(y.get("id") or y.get("label") or "").upper()}' if show == 'card' else '')
        if key in seen:
            bad = [k for k in ('to', 'label', 'cross', 'gone', 'tick', 'cut', 'mend') if k in y and k not in cat[show]['updates'] and not (show == 'card' and k == 'label')]
            if bad: E(f'{tag}: symbol "{show}" cannot change {bad} in an update. It can change: {cat[show]["updates"]}')
        else:
            seen.add(key)
            if show in ('tag', 'bubble', 'card') and not y.get('label'): E(f'{tag}: symbol "{show}" needs a "label": the words written on it (1-3 words)')
            if y.get('label') and len(str(y['label'])) > 22: Wn(f'{tag}: label "{y["label"]}" is long; 1-3 short words read best at a glance')
            for k in ('cross', 'gone', 'tick', 'cut', 'mend'):
                if y.get(k): Wn(f'{tag}: "{k}" on the FIRST "{show}" entry happens at once. Add it on a second entry (same show and at) on a later word, so the viewer sees the change')
        if 'to' in y and not isinstance(y['to'], (int, float)): E(f'{tag}: "to" must be a number (battery 0-1, heart 0 or 1, clock speed)')
        w = y.get('on')
        if not w: E(f'{tag}: symbol "{show}" needs "on": a word spoken in lines {lines}'); continue
        if words is not None:
            if len(find_word(words, lines, w)) < y.get('nth', 1):
                E(f'{tag}: symbol word "{w}" is not spoken in lines {lines}. The voice says: "{" ".join(x["w"] for x in words if x["line"] in lines)}"')
        elif S:
            txt = ' '.join(S['lines'][j]['text'] for j in lines if j < len(S['lines']))
            if not any(norm(x).startswith(norm(w)) for x in txt.split()): E(f'{tag}: symbol word "{w}" is not in lines {lines}: "{txt}"')


def lint_canvas(P, S, C):
    catalog = json.loads((HERE.parent / 'canvas-catalog.json').read_text(encoding='utf-8'))
    if (S or {}).get('series') not in ('ni', 'qa', 'st', 'sc', 'dt', 'sr', 'ty', 'tr'):
        E('script.json: canvas series must be ni, qa, st, sc, dt, sr, ty or tr')
    shots = C.get('shots', [])
    if not isinstance(shots, list) or not shots:
        E('scenes.json: shots must be a nonempty list')
        return
    series = S.get('series') if S else None
    if S and 'end_sound' in S and type(S['end_sound']) is not bool:
        E('end_sound must be a JSON boolean')
    if series == 'ni' and shots[-1].get('scene') not in ('TAG','C07'):
        E('Name It needs a closing TAG or C07')
    if series in ('qa','st','sc','dt'):
        if not any(sh.get('scene') in ('D-' + series.upper(), 'C10' if series == 'qa' else '') for sh in shots):
            E('Door needs the matching D- card')
    for sh in shots:
        if sh.get('scene') in ('TAG','C07') and (series != 'ni' or sh is not shots[-1]):
            E('Only Name It may finish on a numbered tag')
        if sh.get('transition','cut') not in ('cut','soft'):
            E('Canvas transitions are cut or soft')
        if sh.get('palette') and sh['palette'] not in catalog['parameters']['palette']:
            E('Unknown canvas palette')
    seen, starts = [], []
    lp = P / 'data' / 'lines.json'
    timing = json.loads(lp.read_text(encoding='utf-8')) if lp.exists() else None
    for i, sh in enumerate(shots):
        tag = f'shot {i + 1}'
        scene = sh.get('scene')
        if scene not in catalog['shots']:
            E(f'{tag}: unknown canvas scene "{scene}"')
        lines = sh.get('lines')
        if not isinstance(lines, list) or not lines or any(type(x) is not int or x < 0 for x in lines):
            E(f'{tag}: lines must be a nonempty list of nonnegative integers')
            starts.append(None)
        else:
            seen.extend(lines)
            lead = sh.get('lead', 0.3)
            valid_lead = type(lead) in (int, float) and lead >= 0
            if not valid_lead: E(f'{tag}: lead must be a nonnegative number')
            if timing and valid_lead and max(lines) < len(timing['lines']):
                starts.append(0 if i == 0 else timing['lines'][lines[0]]['start'] - lead)
            else:
                starts.append(None)
        options = sh.get('options', {})
        if not isinstance(options, dict):
            E(f'{tag}: options must be an object')
            continue
        if 'prop' in options and options['prop'] not in catalog['parameters']['prop']:
            E(f'{tag}: unknown Sort prop')
        if 'star' in options and options['star'] not in ('dim', 'tight', 'glow'):
            E(f'{tag}: star must be dim, tight or glow')
        if 'depth' in options and options['depth'] not in ('rain', 'night', 'autumn'):
            E(f'{tag}: depth must be rain, night or autumn')
        for k in ('cameraStart', 'cameraEnd'):
            if k in options:
                v = options[k]
                if not isinstance(v, list) or len(v) != 3 or any(type(x) not in (int, float) for x in v) or v[0] < 1:
                    E(f'{tag}: {k} must be [scale, x, y] with numeric values and scale at least 1')
        if isinstance(scene, str) and (scene.startswith('D-') or scene == 'C10'):
            h = options.get('holdSeconds')
            if type(h) not in (int, float) or not 4 <= h <= 6:
                E(f'{tag}: Door holdSeconds must be 4-6 seconds')
            card = options.get('cardText')
            if not isinstance(card, list) or not 1 <= len(card) <= 3 or any(not isinstance(x, str) or not x.strip() for x in card):
                E(f'{tag}: Door cardText must contain 1-3 nonempty strings')
            elif scene == 'D-ST' and len(card) != 2:
                E(f'{tag}: D-ST cardText must contain exactly two strings')
        if scene in ('TAG','C07'):
            v = (S or {}).get('canvasTag')
            if not isinstance(v, dict) or any(not isinstance(v.get(k), str) or not v[k].strip() for k in ('number', 'name', 'chip')):
                E(f'{tag}: TAG requires script.canvasTag with number, name and chip strings')
            elif v['chip'] not in ('OUR NAME FOR IT', 'A PSYCHOLOGY TERM') or not v['number'].isdigit() or len(v['number']) < 2:
                E('Use a two-digit or longer number and an approved honesty chip')
    count = len(S['lines']) if S and 'lines' in S else len(timing['lines']) if timing else None
    if count is not None and seen != list(range(count)):
        E(f'shots must cover every line 0-{count - 1} exactly once, in order')
    if timing:
        low, high = (40,55) if series == 'ni' else (20,30) if series in ('qa','st','sc','dt') else (0,3600)
        if not low <= timing['duration'] <= high:
            E(f'{series} duration must be {low} to {high} seconds')
        if series == 'ni' and timing['duration'] - timing['lines'][-1]['end'] < 4.3:
            E('Give the final line at least 4.3 s of tail for the stitch and chip')
        ends = starts[1:] + [timing['duration']]
        for i, (sh, start, end) in enumerate(zip(shots, starts, ends)):
            if start is None or end is None: continue
            duration = end - start
            if duration <= 0: E(f'shot {i + 1}: duration must be positive')
            if str(sh.get('scene', '')).startswith('D-') or sh.get('scene') == 'C10':
                options = sh.get('options')
                h = options.get('holdSeconds') if isinstance(options, dict) else None
                if type(h) in (int, float) and duration <= h + 0.5:
                    E(f'shot {i + 1}: Door duration {duration:.2f}s must exceed holdSeconds + 0.5s')

def lint_scenes(P, S):
    p = P / 'scenes.json'
    if not p.exists(): E('scenes.json is missing. Copy one from examples/ and edit it.'); return
    try: C = json.loads(p.read_text(encoding='utf-8'))
    except Exception as e: E(f'scenes.json is not valid JSON: {e}'); return
    if C.get('style') == 'canvas':
        return lint_canvas(P, S, C)
    nL = len(S['lines']) if S else None
    wp = P / 'data' / 'words.json'; lp = P / 'data' / 'lines.json'
    words = json.loads(wp.read_text(encoding='utf-8')) if wp.exists() else None
    ltimes = json.loads(lp.read_text(encoding='utf-8'))['lines'] if lp.exists() else None
    if words is None: Wn('data/words.json not found yet: beat words are checked against the script text only (run the voice step, then lint again)')
    pals = CAT['palettes']
    if C.get('palette', 'red') not in pals: E(f'scenes.json: palette must be one of {pals}')
    wt = C.get('warm_turn')
    if wt:
        if not isinstance(wt.get('from_line'), int) or (nL and not 0 <= wt['from_line'] < nL): E(f'warm_turn.from_line must be a line number 0-{(nL or 1) - 1}')
        if wt.get('to', 'red') not in pals: E(f'warm_turn.to must be one of {pals}')
    else: Wn('no "warm_turn": the channel arc ends warm. Add "warm_turn": {"from_line": <first hopeful line>, "to": "red"}')
    shots = C.get('shots', [])
    if not shots: E('scenes.json: "shots" is empty'); return
    k3 = C.get('kit', 0) >= 3
    if C.get('look') not in (None, 'calm', 'kinetic'): E('scenes.json: "look" must be "calm" (default) or "kinetic" (snap-out hook, swinging angles, whip transitions)')
    # 2026-11-26 fundamentals (research/motion-fundamentals/FUNDAMENTALS.md)
    if C.get('direction') == 'take': Wn('scenes.json: "direction": "take" is retired (push-throughs, lens kicks and creep read as uneven). Use "direction": "world" with a "path" per shot')
    if C.get('chapter_tags'): Wn('scenes.json: "chapter_tags": true draws a third piece of text at the top. The fundamentals cap a frame at caption + one label; keep "chapter" as a planning label only')
    if C.get('hand_hold') not in (None, 0, 6, 9): E('scenes.json: "hand_hold" must be 6 (lively) or 9 (calm) frames')
    wt = C.get('warm_turn') or {}
    if wt.get('mode') == 'flood': Wn('scenes.json: warm_turn "mode": "flood" turns the whole frame one colour and flattens Wren into the wall. Leave mode out (accent turn)')
    for i, sh in enumerate(C.get('shots', [])):
        for q in sh.get('path', []) or []:
            if q.get('ease') not in (None, 'e40', 'snap', 'soft', 'settle'): E(f'shot {i + 1}: path ease must be one of e40, snap, soft, settle')
    if not k3 and P.resolve().parent.name == 'projects': Wn('scenes.json has no "kit": 3, so it uses the old camera presets. New videos should set "kit": 3 and give every shot a "role" (see MAKE-A-VIDEO.md)')
    if k3: lint_kit3(P, S, C, shots)
    seen = []
    actor_beats, scene_beats = CAT['actor_beats'], CAT['scene_beats']
    for i, sh in enumerate(shots):
        tag = f'shot {i + 1}'
        sc = CAT['scenes'].get(sh.get('scene'))
        if not sc: E(f'{tag}: scene "{sh.get("scene")}" does not exist. Use one of {list(CAT["scenes"])}'); continue
        lines = sh.get('lines')
        if not isinstance(lines, list) or not lines or not all(isinstance(x, int) for x in lines): E(f'{tag}: "lines" must be a list of line numbers, e.g. [3, 4]'); continue
        if lines != list(range(lines[0], lines[0] + len(lines))): E(f'{tag}: lines {lines} must be consecutive')
        seen += lines
        if ltimes and lines[-1] < len(ltimes):
            d = ltimes[lines[-1]]['end'] - ltimes[lines[0]]['start']
            if d < 1.2: Wn(f'{tag}: only {d:.1f} s long; merge it with the next shot')
            if d > 9: Wn(f'{tag}: {d:.1f} s long; split it into two shots so the picture changes')
        cast = sh.get('cast', {})
        for slot, val in cast.items():
            if slot not in sc['slots']: E(f'{tag}: scene "{sh["scene"]}" has no slot "{slot}". Its slots: {list(sc["slots"])}')
            v = {'preset': val} if isinstance(val, str) else val
            if v.get('preset', 'girl') not in CAT['presets']: E(f'{tag}: preset "{v.get("preset")}" unknown. Use one of {CAT["presets"]}')
            if 'mood' in v and v['mood'] not in CAT['moods']: E(f'{tag}: mood "{v["mood"]}" unknown. Use one of {CAT["moods"]}')
        if 'me' in sc['slots'] and 'me' not in cast and not (sh['scene'] == 'lineup' and sh.get('options', {}).get('set', 'wall') == 'wall'): E(f'{tag}: add "cast": {{"me": "girl"}} (who plays "me")')
        for k in (sh.get('options') or {}):
            if k not in sc['options']: E(f'{tag}: option "{k}" is not used by "{sh["scene"]}". Its options: {list(sc["options"]) or "none"}')
        if k3 and sh.get('camera'): Wn(f'{tag}: "camera" is the old way. In kit 3 delete it and let "role" decide, or set "move" (one of {list(CAT["moves"])})')
        if sh.get('camera') and sh['camera'] not in CAT['cameras']: E(f'{tag}: camera "{sh["camera"]}" unknown. Use one of {CAT["cameras"]}')
        tr = sh.get('transition')
        if tr and tr not in CAT['transitions']: E(f'{tag}: transition "{tr}" unknown. Use one of {CAT["transitions"]}')
        if tr == 'soft' and i > 0 and shots[i - 1].get('scene') != sh['scene']: E(f'{tag}: "soft" only works between two shots of the same scene (it ghosts otherwise); use "leaves" or "cut"')
        if sh.get('palette') and sh['palette'] not in pals: E(f'{tag}: palette must be one of {pals}')
        beats = sh.get('beats', [])
        syms = sh.get('symbols', [])
        if not beats and not syms: Wn(f'{tag}: no beats or symbols. Add at least one change on a word (a beat like light_on, or a symbol like battery) so the shot is alive')
        if len(beats) + len(syms) > 5: Wn(f'{tag}: {len(beats)} beats + {len(syms)} symbol entries; keep 1-5 changes per shot (more makes the picture busy and the sounds crowd). Drop the least important one')
        lint_symbols(tag, sh, sc, cast, lines, words, S, k3)
        ch = sh.get('chapter')
        if ch is not None:
            if not isinstance(ch, str) or not ch.strip(): E(f'{tag}: "chapter" must be a short text, e.g. "so you learned…"')
            elif len(ch) > 34: Wn(f'{tag}: chapter "{ch}" is {len(ch)} characters; keep it under 34 so it fits on the note')
        reads = set(sc.get('reads') or [])
        if reads:
            starts = [(f'cast "{slot}" start', k) for slot, val in cast.items() if isinstance(val, dict) for k in (val.get('start') or {})] + [('shot start', k) for k in (sh.get('start') or {})]
            for where, k in starts:
                if k not in reads: Wn(f'{tag}: {where} "{k}" is not drawn by scene "{sh["scene"]}", so it does nothing here. Remove it (or pick a scene that draws it: {[n for n, v in CAT["scenes"].items() if k in (v.get("reads") or [])]})')
            for b in beats:
                d = b.get('do'); ks = CAT.get('beat_keys', {}).get(d)
                if d in actor_beats and ks and not any(k in reads for k in ks):
                    Wn(f'{tag}: beat "{d}" changes {ks}, which scene "{sh["scene"]}" does not draw, so nothing visible happens. Use another beat, or another scene ({[n for n, v in CAT["scenes"].items() if any(k in (v.get("reads") or []) for k in ks)]})')
        for b in beats:
            d = b.get('do')
            if d in actor_beats:
                who = b.get('who', 'me')
                if who not in cast: E(f'{tag}: beat "{d}" is for "{who}", but "{who}" is not in this shot\'s cast {list(cast)}')
            elif d in scene_beats:
                if d not in sc['scene_beats']: E(f'{tag}: beat "{d}" does nothing in scene "{sh["scene"]}". Scene beats it supports: {sc["scene_beats"] or "none"} (+ any actor beat)')
            else: E(f'{tag}: beat "{d}" unknown. Actor beats: {list(actor_beats)}. Scene beats: {list(scene_beats)}')
            w = b.get('on')
            if not w: E(f'{tag}: every beat needs "on": a word spoken in lines {lines}'); continue
            if words is not None:
                hits = find_word(words, lines, w)
                if len(hits) < b.get('nth', 1):
                    heard = ' '.join(x['w'] for x in words if x['line'] in lines)
                    E(f'{tag}: word "{w}" is not spoken in lines {lines}. The voice says: "{heard}"')
            elif S:
                txt = ' '.join(S['lines'][j]['text'] for j in lines if j < len(S['lines']))
                if not any(norm(x).startswith(norm(w)) for x in txt.split()): E(f'{tag}: word "{w}" is not in lines {lines}: "{txt}"')
    # does this video repeat one that is already finished? (same scene recipe, or the same sources = the same topic)
    STUDIO = HERE.parent.parent.parent
    if P.resolve().parent.name == 'projects':
        seq = [sh.get('scene') for sh in shots]
        mine = {u for x in (S or {}).get('sources', []) for u in re.findall(r'https?://[^\s)]+', x)}
        def lcs(a, b):
            t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
            for i in range(len(a)):
                for j in range(len(b)): t[i + 1][j + 1] = t[i][j] + 1 if a[i] == b[j] else max(t[i][j + 1], t[i + 1][j])
            return t[-1][-1]
        for f in published_scenes(STUDIO / 'videos'):
            name = f.parent.name
            if name == P.name or same_reel(name.split('_', 1)[-1], P.name.split('_', 1)[-1]): continue
            try: other = [x.get('scene') for x in json.loads(f.read_text(encoding='utf-8')).get('shots', [])]
            except Exception: continue
            n = lcs(seq, other)
            if len(seq) >= 5 and n / max(len(seq), len(other)) >= 0.5: Wn(f'scene recipe is close to "{name}": {n} of {max(len(seq), len(other))} scenes repeat in the same order. For a fresh look, change at least 3 shots to scenes this video does not use yet (details, split, wide, lineup, memory)')
            sp = f.parent / 'script.json'
            if sp.exists() and mine:
                try: theirs = {u for x in json.loads(sp.read_text(encoding='utf-8')).get('sources', []) for u in re.findall(r'https?://[^\s)]+', x)}
                except Exception: theirs = set()
                if len(mine & theirs) >= 3: Wn(f'shares {len(mine & theirs)} sources with "{name}": probably the same topic again. Pick a topic from topics.md that is not marked "made", or take a clearly different angle')
    # symbols: the reference reels change the MEANING every ~2 s, and the ending calls back to the opening picture
    if k3 and P.resolve().parent.name == 'projects':
        used = [{y.get('show') for y in sh.get('symbols', [])} for sh in shots]
        if not any(used): Wn('no "symbols" in this video. Add 3-6 (a battery, a tag, a ring, list cards…) on key words so the meaning changes every couple of seconds (MAKE-A-VIDEO.md, step 4b)')
        elif used[0] and not (used[0] & set().union(*used[-2:])): Wn(f'callback: the hook shows {sorted(used[0])}. Bring one of them back, changed, in the last two shots (a battery that was empty is now full, the tag gets torn off)')
    if nL is not None:
        if sorted(seen) != list(range(nL)) or seen != sorted(seen):
            missing = sorted(set(range(nL)) - set(seen)); dup = sorted({x for x in seen if seen.count(x) > 1})
            E(f'shots must cover every line 0-{nL - 1} exactly once, in order.' + (f' Missing: {missing}.' if missing else '') + (f' Used twice: {dup}.' if dup else ''))


if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__); sys.exit(2)
    P = Path(sys.argv[1])
    S = lint_script(P)
    if '--script' not in sys.argv: lint_scenes(P, S)
    for w in warns: print('  warning:', w)
    for e in errors: print('  ERROR:', e)
    print('LINT FAILED' if errors else 'LINT OK')
    sys.exit(1 if errors else 0)
