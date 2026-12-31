"""Build sheets/creator-funnels.xlsx: a Summary sheet plus one sheet per creator (last ~100 reels).
Inputs per creator in reels/<h>/: grid.json, meta.json (optional), profile.json,
tags.json (optional: {shortcode: {topic, format, hook_type, funnel, why}}), and notes/summary.json for the Summary sheet."""
import json, os, re, statistics, datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CREATORS = ['psykeeu', 'quinlanwalther', 'hayleygracepoetry', 'drewbthecreator', 'rochelle.okoye']
CTA_RULES = [
    ('comment keyword', r'comment\s+["“]?[A-Z]{3,}'), ('link in bio', r'link in (my )?bio|bio link'),
    ('follow', r'\bfollow\b'), ('save', r'\bsave (this|it)\b'), ('share/send', r'\b(share|send) (this|it)\b|tag (someone|a friend|them)'),
    ('podcast', r'podcast|episode|full ep'), ('book', r'\bmy book\b|pre-?order|out now'), ('course/coaching', r'course|coaching|1:1|work with me|book a call|free guide|quiz'),
]
FUNNEL_FILL = {'TOFU': 'DDEBF7', 'MOFU': 'FFF2CC', 'BOFU': 'E2EFDA'}
HEAD = Font(bold=True, color='FFFFFF'); HEAD_FILL = PatternFill('solid', fgColor='2F3B52')

def load(p, default):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else default

def spoken(d, sc):
    for sub in ('tx', 'top'):
        p = os.path.join(d, sub, sc + '.txt')
        if os.path.exists(p):
            L = open(p, encoding='utf-8').read().splitlines()
            words = ' '.join(l.split('] ', 1)[-1] for l in L[1:])
            dur = re.search(r'dur=(\d+)', L[0]) if L else None
            return words[:220], (int(dur.group(1)) if dur else None), words
    return '', None, ''

def ctas(text):
    t = text or ''
    return ', '.join(n for n, rx in CTA_RULES if re.search(rx, t, re.I))

def header(ws, cols, widths):
    ws.append(cols)
    for i, w in enumerate(widths, 1):
        c = ws.cell(row=1, column=i); c.font = HEAD; c.fill = HEAD_FILL; c.alignment = Alignment(wrap_text=True, vertical='center')
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = 'C2'

wb = Workbook(); summ = wb.active; summ.title = 'Summary'
summary = load(os.path.join(ROOT, 'notes', 'summary.json'), {})
play = load(os.path.join(ROOT, 'notes', 'playbook.json'), [])
if play:  # cross-creator lessons: what Felt Sense should do
    pb = wb.create_sheet('Playbook for Felt Sense')
    header(pb, ['#', 'Finding (true across creators)', 'Evidence (reel, x median)', 'What Felt Sense should do'], [4, 50, 60, 60])
    for i, r in enumerate(play, 1):
        pb.append([i, r['finding'], r['evidence'], r['do']])
        for c in pb[pb.max_row]: c.alignment = Alignment(wrap_text=True, vertical='top')
cols = ['Creator', 'Followers', 'Reels pulled', 'Median views', 'Top reel views', 'Funnel mix (tagged reels)', 'Problem they solve', 'Why people follow',
        'TOFU (reach)', 'MOFU (trust)', 'BOFU (the ask)', 'Best hook patterns', 'Best reel to learn from (fits our page)', 'Lessons for Felt Sense']
header(summ, cols, [18, 10, 8, 12, 12, 16, 40, 40, 40, 40, 40, 45, 45, 45])

for h in CREATORS:
    d = os.path.join(ROOT, 'reels', h)
    grid = load(os.path.join(d, 'grid.json'), []); meta = load(os.path.join(d, 'meta.json'), {})
    prof = load(os.path.join(d, 'profile.json'), {}); tags = load(os.path.join(d, 'tags.json'), {})
    pinned = set(prof.get('pinned', []) or prof.get('pinned_guess', []))
    views = [g['views'] for g in grid if g['views']]; med = statistics.median(views) if views else 0
    ws = wb.create_sheet(h[:31])
    header(ws, ['Views rank', 'Reel', 'Posted', 'Views', 'Likes', 'Comments', 'x median', 'Pinned', 'Length (s)', 'Spoken hook (first words)', 'Caption hook (first line)',
                'CTA in caption', 'Topic', 'Format', 'Hook type', 'Funnel stage', 'Why it works / notes'],
           [7, 14, 11, 11, 10, 9, 8, 7, 8, 55, 40, 20, 24, 18, 18, 10, 60])
    order = sorted(grid, key=lambda g: -(g['views'] or 0))
    for rank, g in enumerate(order, 1):
        sc = g['shortcode']; m = meta.get(sc, {}); t = tags.get(sc, {})
        cap = (m.get('description') or '').strip()
        first = cap.split('\n')[0][:200] if cap else ''
        ts = m.get('timestamp'); date = datetime.datetime.fromtimestamp(ts, datetime.timezone.utc).strftime('%Y-%m-%d') if ts else ''
        hook, dur, full = spoken(d, sc)
        ratio = round(g['views'] / med, 2) if g['views'] and med else None
        ws.append([rank, sc, date, g['views'], m.get('like_count'), m.get('comment_count'), ratio, 'yes' if sc in pinned else '', dur, hook,
                   first, ctas(cap + ' ' + full[-300:]), t.get('topic', ''), t.get('format', ''), t.get('hook_type', ''), t.get('funnel', ''), t.get('why', '')])
        r = ws.max_row
        ws.cell(row=r, column=2).hyperlink = g['url']; ws.cell(row=r, column=2).font = Font(color='0563C1', underline='single')
        for c in (10, 11, 17): ws.cell(row=r, column=c).alignment = Alignment(wrap_text=True, vertical='top')
        if t.get('funnel') in FUNNEL_FILL: ws.cell(row=r, column=16).fill = PatternFill('solid', fgColor=FUNNEL_FILL[t['funnel']])
        if ratio and ratio >= 3: ws.cell(row=r, column=7).fill = PatternFill('solid', fgColor='C6EFCE')
    s = summary.get(h, {})
    mix = ' / '.join(f"{sum(1 for t in tags.values() if t.get('funnel') == k)} {k}" for k in ('TOFU', 'MOFU', 'BOFU')) if tags else ''
    summ.append([h, prof.get('followers'), len(grid), int(med), (max(views) if views else 0), mix] + [s.get(k, '') for k in
                 ('problem', 'why_follow', 'tofu', 'mofu', 'bofu', 'hooks', 'best_reel', 'lessons')])
for row in summ.iter_rows(min_row=2):
    for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')
os.makedirs(os.path.join(ROOT, 'sheets'), exist_ok=True)
out = os.path.join(ROOT, 'sheets', 'creator-funnels.xlsx'); wb.save(out); print('saved', out)
