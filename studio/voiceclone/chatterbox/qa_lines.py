# Check cloned lines against the script, using the WhisperX word files from editkit/transcribe.py.
# Usage: python qa_lines.py MANIFEST.json LINES_DIR WORDS_DIR OUT.json
# Per take: missing / extra words, speaking rate, trailing junk after the last word. A take passes when every script word
# is heard (numbers checked loosely) and nothing extra is said.
import json, os, re, sys, wave, contextlib
man, lines_dir, words_dir, out = sys.argv[1:5]
NUMW = set('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen '
           'nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion and dollar dollars percent bucks '
           'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth '
           'seventeenth eighteenth nineteenth twentieth thirtieth'.split())
SAME = {'hamon': 'harmon', 'grid': 'grede'}  # transcriber spellings of real names, not misreads
def toks(s):
    s = s.lower().replace('’', "'").replace('-', ' ')
    s = re.sub(r'\bw w d\b', 'wwd', s); s = re.sub(r'\bwi ?fi\b', 'wifi', s); s = re.sub(r'\bevery one\b', 'everyone', s)
    out = []
    for t in re.findall(r"[a-z0-9$']+", s):
        if t == "'": continue
        t = re.sub(r"'s$", '', t); out.append(SAME.get(t, t))
    return out
def core(ts):  # drop number words and digits so "$148" and "a hundred and forty-eight dollars" both vanish
    return [t for t in ts if t not in NUMW and not re.search(r'\d', t) and t != 'a']
def has_num(ts): return any(t in NUMW - {'and', 'a', 'one'} or re.search(r'\d', t) for t in ts)
def lcs(a, b):
    m = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a)):
        for j in range(len(b)): m[i + 1][j + 1] = m[i][j] + 1 if a[i] == b[j] else max(m[i][j + 1], m[i + 1][j])
    return m[-1][-1]
def dur(p):  # plain RIFF walk: the clone writes float32 WAVs, which the wave module refuses
    import struct
    with open(p, 'rb') as f:
        f.read(12); rate = None
        while True:
            h = f.read(8)
            if len(h) < 8: return 0
            cid, size = h[:4], struct.unpack('<I', h[4:])[0]
            if cid == b'fmt ': fmt = f.read(size); rate = struct.unpack('<I', fmt[8:12])[0]
            elif cid == b'data': return size / rate if rate else 0
            else: f.seek(size + (size & 1), 1)
rows = {r['id']: r for r in json.load(open(man, encoding='utf-8'))['lines']}
res = {}
for f in sorted(os.listdir(lines_dir)):
    m = re.match(r'(.+)\.t(\d+)\.wav$', f)
    if not m or m.group(1) not in rows: continue
    lid, take = m.group(1), int(m.group(2)); wj = os.path.join(words_dir, f[:-4] + '.json')
    if not os.path.exists(wj): continue
    W = json.load(open(wj, encoding='utf-8')); heard = toks(W['text']); want = toks(rows[lid]['text'])
    a, b = core(want), core(heard); common = lcs(a, b)
    missing, extra = len(a) - common, len(b) - common
    num_ok = (not has_num(want)) or has_num(heard)
    try: D = dur(os.path.join(lines_dir, f))
    except Exception: D = 0
    ws = W['words']; s0 = ws[0]['s'] if ws else 0; s1 = ws[-1]['e'] if ws else D
    rate = len(want) / max(.3, s1 - s0)
    ok = missing == 0 and extra == 0 and num_ok and bool(ws)
    res.setdefault(lid, {})[str(take)] = {'ok': ok, 'missing': missing, 'extra': extra, 'num_ok': num_ok, 'heard': W['text'].strip(),
        'dur': round(D, 2), 'speech': [round(s0, 2), round(s1, 2)], 'tail': round(D - s1, 2), 'wps': round(rate, 2)}
json.dump(res, open(out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
bad = [k for k, v in res.items() if not any(t['ok'] for t in v.values())]
print(f'{len(res)} lines checked, {len(res) - len(bad)} have a clean take, {len(bad)} do not')
for k in bad: print('  BAD', k, '|', rows[k]['text'][:60], '| heard:', ' / '.join(t['heard'][:60] for t in res[k].values()))
