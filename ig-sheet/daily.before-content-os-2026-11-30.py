"""Daily refresh for the "Felt Sense Reels" Google Sheet.

Read-only on Instagram (official Graph API, token from Content OS, never printed).
Python cannot reach the Google Sheets connector, so this script does the Instagram side and writes
out/plan.json: an exact list of Sheets calls. The scheduled Claude task runs those calls, then
marks each one done here so sheet_state.json stays in step with the sheet.

  python daily.py fetch [--force] [--all]   fetch due reels, save snapshots/<stamp>.json, write out/plan.json
  python daily.py done <step id>            record that a plan step was written to the sheet
  python daily.py status                    show state and the last runs

Which reels are due (from the local snapshot history, so nothing is fetched twice):
  under 10 days old  -> every run
  10 to 30 days      -> once a week
  30 days and older  -> one final snapshot (until 45 days), then never again
  any reel not yet on the sheet -> fetched
  nothing is fetched again within 12 hours unless --force; --all ignores the schedule.
"""
import json, sys, os, glob, datetime, urllib.request, urllib.parse, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
SNAP_DIR, OUT_DIR, LOG_DIR = (os.path.join(HERE, d) for d in ('snapshots', 'out', 'logs'))
STATE_FN, PLAN_FN, LOG_FN = os.path.join(HERE, 'sheet_state.json'), os.path.join(OUT_DIR, 'plan.json'), os.path.join(LOG_DIR, 'daily.log')
SHEET_ID = '1D17o-IW2ndyAFuh8syuxHjJ7ogkj15hHrEtXryTksDc'
TOKEN_FILE = r'D:\cluade-animations\content-os\data\instagram\felt-sense.json'
API = 'https://graph.facebook.com/v24.0'
METRICS = ['views', 'reach', 'likes', 'comments', 'saved', 'shares', 'total_interactions', 'ig_reels_avg_watch_time',
           'ig_reels_video_view_total_time', 'reels_skip_rate', 'reposts']
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
GROW_BY = 1000  # rows added to Snapshots when it is close to full


def log(msg):
    os.makedirs(LOG_DIR, exist_ok=True)
    line = f"{datetime.datetime.now(IST):%Y-%m-%d %H:%M} {msg}"
    print(line)
    with open(LOG_FN, 'a', encoding='utf-8') as f: f.write(line + '\n')


def load_state():
    return json.load(open(STATE_FN, encoding='utf-8'))


def save_state(s):
    tmp = STATE_FN + '.tmp'
    json.dump(s, open(tmp, 'w', encoding='utf-8'), indent=1)
    os.replace(tmp, STATE_FN)


# ---------- Instagram (read-only) ----------
class IG:
    def __init__(self):
        d = json.load(open(TOKEN_FILE))
        self.tok, self.uid, self.calls = d['token'], d['ig_user_id'], 0

    def get(self, path, **p):
        self.calls += 1
        if path.startswith('http'):
            url = path
        else:
            p['access_token'] = self.tok
            url = f"{API}/{path}?{urllib.parse.urlencode(p)}"
        try:
            with urllib.request.urlopen(url, timeout=60) as r: return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            try: b = json.loads(e.read() or b'{}')
            except Exception: b = {}
            return e.code, json.loads(json.dumps(b).replace(self.tok, '***'))
        except Exception as e:  # network trouble: never echo the url (it holds the token)
            return 0, {'error': {'message': type(e).__name__ + ': ' + str(e).replace(self.tok, '***')[:200]}}

    def media(self):
        out = []
        s, b = self.get(f'{self.uid}/media', fields='id,caption,timestamp,media_product_type,media_type,permalink,is_shared_to_feed', limit=50)
        while True:
            if s != 200: raise SystemExit(f"FAILED: media list {s} {b.get('error', {}).get('message', '')[:200]}")
            out += b.get('data', [])
            nxt = b.get('paging', {}).get('next')
            if not nxt: return out
            s, b = self.get(nxt)

    def insights(self, mid):
        s, b = self.get(f'{mid}/insights', metric=','.join(METRICS))
        if s != 200: return None, b.get('error', {}).get('message', '')[:200]
        return {x['name']: x['values'][0]['value'] for x in b.get('data', [])}, None


# ---------- history ----------
def history():
    """media id -> list of (fetched_at datetime, age_days at that fetch)."""
    h = {}
    for fn in sorted(glob.glob(os.path.join(SNAP_DIR, '*.json'))):
        d = json.load(open(fn, encoding='utf-8'))
        t = datetime.datetime.fromisoformat(d['fetched_at'])
        for m in d['media']:
            ins = m.get('insights') or {}
            if 'error' in ins or not ins: continue
            age = (t - parse_ts(m['timestamp'])).total_seconds() / 86400
            h.setdefault(m['id'], []).append((t, age))
    return h


def parse_ts(ts): return datetime.datetime.strptime(ts, '%Y-%m-%dT%H:%M:%S%z')


def due(age, past, now, on_sheet, force, everything):
    if everything: return True
    if not on_sheet: return True
    last = max((t for t, _ in past), default=None)
    since = (now - last).total_seconds() / 86400 if last else 999
    if since < 0.5 and not force: return False
    if age < 10: return True
    if age < 30: return since >= 7
    if age < 45: return not any(a >= 30 for _, a in past)
    return False


# ---------- sheet rows ----------
def title_of(m): return (m.get('caption') or '').strip().split('\n')[0].strip()[:90] or '(no caption)'


def ist(dt): return dt.astimezone(IST).strftime('%Y-%m-%d %H:%M')


def nums(i):
    aw = round(i['ig_reels_avg_watch_time'] / 1000, 2)
    sk = round(i['reels_skip_rate'] / 100, 4)
    tw = round(i['ig_reels_video_view_total_time'] / 3.6e6, 1)
    return [i['views'], i['reach'], i['likes'], i['comments'], i['saved'], i['shares'], i.get('reposts', 0), aw, sk, tw]


def cmd_fetch(force, everything):
    st = load_state()
    now = datetime.datetime.now(IST)
    ig = IG()
    media = [m for m in ig.media() if m.get('media_product_type') == 'REELS']
    hist = history()
    on_sheet = set(st['reel_ids'])
    todo = []
    for m in sorted(media, key=lambda x: x['timestamp']):
        age = (now - parse_ts(m['timestamp'])).total_seconds() / 86400
        if due(age, hist.get(m['id'], []), now, m['id'] in on_sheet, force, everything): todo.append(m)
    fetched, failed = [], []
    for m in todo:
        ins, err = ig.insights(m['id'])
        if ins is None or 'ig_reels_avg_watch_time' not in ins:
            failed.append((title_of(m), err or 'metrics missing')); continue
        m['insights'] = ins
        fetched.append(m)
    stamp = now.strftime('%Y-%m-%d_%H%M')
    os.makedirs(SNAP_DIR, exist_ok=True)
    if not fetched:
        os.makedirs(OUT_DIR, exist_ok=True); json.dump({'run': stamp, 'steps': []}, open(PLAN_FN, 'w', encoding='utf-8'))
        log(f'fetch {stamp}: {len(media)} reels listed, nothing due, {ig.calls} API calls'); return
    snap = {'fetched_at': now.isoformat(timespec='seconds'), 'calls': ig.calls, 'partial': not everything,
            'reels_listed': len(media), 'media': fetched}
    json.dump(snap, open(os.path.join(SNAP_DIR, stamp + '.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    plan = build_plan(st, fetched, ist(now), stamp)
    os.makedirs(OUT_DIR, exist_ok=True)
    json.dump(plan, open(PLAN_FN, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    new = sum(1 for m in fetched if m['id'] not in on_sheet)
    log(f"fetch {stamp}: {len(media)} reels listed, {len(todo)} due, {len(fetched)} fetched ({new} new), "
        f"{len(failed)} failed, {ig.calls} API calls, {len(plan['steps'])} sheet steps")
    for t, e in failed: log(f"  not fetched: {t[:60]} | {e}")
    print('PLAN', PLAN_FN)


def build_plan(st, fetched, fetched_ist, stamp):
    """Add-only: new Snapshots rows + rows for reels not yet on the sheet. Reels pulls every number
    from the newest Snapshots row by formula, so existing rows are never written and sorting is safe."""
    if not fetched: return {'run': stamp, 'steps': []}
    known = set(st['reel_ids'])
    n, s = len(st['reel_ids']), st['snap_rows']
    steps = [
        {'id': 'check_reels', 'tool': 'get_values', 'range': f'Reels!A{n + 1}:A{n + 2}',
         'expect': 'exactly one row back, with a Media ID in it (row after it empty)'},
        {'id': 'check_snaps', 'tool': 'get_values', 'range': f'Snapshots!B{s + 1}:B{s + 2}',
         'expect': 'exactly one row back, with a Media ID in it (row after it empty)'}]
    rows = []
    for m in fetched:  # Snapshots A..O; E (Age) is a header formula, so null
        rows.append([fetched_ist, "'" + m['id'], title_of(m), 'Main' if m.get('is_shared_to_feed') else 'Trial', None] + nums(m['insights']))
    first, last = s + 2, s + 1 + len(rows)
    if last > st['snap_grid'] - 5:
        steps.append({'id': 'snaps_grow', 'tool': 'update_spreadsheet',
                      'requests': [{'appendDimension': {'sheetId': 1, 'dimension': 'ROWS', 'length': GROW_BY}}],
                      'state': {'snap_grid_add': GROW_BY}})
    steps.append({'id': 'snaps_add', 'tool': 'update_values', 'range': f'Snapshots!A{first}:O{last}', 'values': rows,
                  'state': {'snap_rows_add': len(rows)}})
    new = [m for m in fetched if m['id'] not in known]
    if new:  # Reels A, B, D, AE only; C and E..AD are header formulas or hand-filled
        nr = [["'" + m['id'], title_of(m), None, ist(parse_ts(m['timestamp']))] + [None] * 26 + [m['permalink']] for m in new]
        steps.append({'id': 'reels_new', 'tool': 'update_values', 'range': f'Reels!A{n + 2}:AE{n + 1 + len(new)}', 'values': nr,
                      'state': {'add_reels': [m['id'] for m in new]}})
    total_reels, total_snaps = n + len(new), s + len(rows)
    steps.append({'id': 'sources', 'tool': 'update_values', 'range': "'Data Sources'!A2:I2", 'values': [[
        f'Reels!A1:AE{total_reels + 1} and Snapshots!A1:O{total_snaps + 1}', None, None,
        'Run by Claude (daily scheduled task; read-only script ig-sheet/daily.py)',
        'Daily: fetch the reels that are due (under 10 days every day, 10-30 days weekly, one final snapshot at 30 days)',
        None, f'{fetched_ist} IST (latest run)', None, total_reels]]})
    return {'run': stamp, 'spreadsheetId': SHEET_ID, 'steps': steps}


def cmd_done(step_id):
    plan = json.load(open(PLAN_FN, encoding='utf-8'))
    step = next((x for x in plan['steps'] if x['id'] == step_id), None)
    if not step: raise SystemExit(f'no step {step_id} in plan {plan.get("run")}')
    done = set(plan.get('done', []))
    if step_id in done: print('already recorded'); return
    st, d = load_state(), step.get('state', {})
    st['reel_ids'] += d.get('add_reels', [])
    st['snap_rows'] += d.get('snap_rows_add', 0)
    st['snap_grid'] += d.get('snap_grid_add', 0)
    if step_id == 'sources': st['last_run'] = plan['run']
    save_state(st)
    plan['done'] = sorted(done | {step_id})
    json.dump(plan, open(PLAN_FN, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    left = [x['id'] for x in plan['steps'] if x['id'] not in plan['done'] and x['tool'] != 'get_values']
    if not left: log(f"sheet updated for run {plan['run']}: {len(st['reel_ids'])} reels, {st['snap_rows']} snapshot rows")
    print('recorded', step_id, '| left:', ', '.join(left) or 'none')


def cmd_status():
    st = load_state()
    print(f"reels on sheet {len(st['reel_ids'])}, snapshot rows {st['snap_rows']} of grid {st['snap_grid']}, last run {st.get('last_run')}")
    if os.path.exists(LOG_FN): print(''.join(open(LOG_FN, encoding='utf-8').readlines()[-8:]))


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] not in ('fetch', 'done', 'status'): print(__doc__); sys.exit(2)
    if a[0] == 'fetch': cmd_fetch('--force' in a, '--all' in a)
    elif a[0] == 'done': cmd_done(a[1])
    else: cmd_status()
