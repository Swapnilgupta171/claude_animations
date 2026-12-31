"""Start a new short:  python tools/new.py <short-name> [--from-example <example-name>]
Creates insta-animation/projects/<YYYY-MM-DD>_<short-name>/ with script.json + scenes.json to fill in, and prints the next steps.
"""
import sys as _sys
try: _sys.stdout.reconfigure(encoding='utf-8', errors='replace'); _sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
import datetime, json, re, shutil, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
STUDIO = HERE.parent.parent
if len(sys.argv) < 2: print(__doc__); sys.exit(2)
name = re.sub(r'[^a-z0-9-]+', '-', sys.argv[1].lower()).strip('-')
P = STUDIO / 'projects' / f'{datetime.date.today().isoformat()}_{name}'
if P.exists(): print(f'{P} already exists: pick another name'); sys.exit(2)
(P / 'data').mkdir(parents=True)
ex = sys.argv[sys.argv.index('--from-example') + 1] if '--from-example' in sys.argv else None
if ex:
    example = HERE.parent / 'samples' / ex
    if not example.is_dir(): example = STUDIO / 'engine-lab' / 'examples' / ex
    for f in ['script.json', 'scenes.json']: shutil.copy2(example / f, P / f)
else:
    (P / 'script.json').write_text(json.dumps({
        'title': 'Your Title Here', 'voice': 'af_heart', 'speed': 0.95, 'lead': 0.45, 'outro': 1.8, 'gap': 0.35, 'music': 'felt',
        'script_method': 'flip',   # verdict-flip rules, SCRIPT-RULES.md (2026-12-19)
        'lines': [{'text': "There's a rare kind of person, the one who…", 'caps': "THERE'S A | RARE KIND | OF *PERSON, | THE ONE WHO…"}],
        'series': 'why_you',
        'sources': ['https://… (one source per fact)'],
        'post': {'caption': 'One warm sentence for the post.', 'hashtags': ['empath', 'highlysensitiveperson', 'intuition']}
    }, indent=2), encoding='utf-8')
    (P / 'scenes.json').write_text(json.dumps({
        'kit': 3, 'palette': 'dusk', 'warm_turn': {'from_line': 0, 'to': 'red'},
        'shots': [{'lines': [0], 'role': 'hook', 'scene': 'cafe', 'cast': {'me': 'girl', 'other': {'preset': 'woman', 'mood': 'sad'}}, 'beats': [{'on': 'hook', 'do': 'thread_draw', 'key': True}]}]
    }, indent=2), encoding='utf-8')
(P / 'WISHLIST.md').write_text(
    '# Wishlist\n\nWhat this video needed but the engine could not do, and QA problems left after 2 fix rounds.\n'
    'One line each: shot, what you wanted, what you used instead. Write "none" if nothing.\n\n- \n', encoding='utf-8')
print(P)
print('Next: fill script.json, then  python tools/make.py "%s" --draft' % P)
