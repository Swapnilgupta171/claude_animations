# YouTube auto-sub VTT -> de-duplicated lines grouped into ~20 s paragraphs: [hh:mm:ss] text
import re, sys
txt = open(sys.argv[1], encoding="utf-8").read()
cues = re.findall(r"(\d+):(\d+):(\d+)\.\d+ --> .*?\n(.*?)(?:\n\n|\Z)", txt, re.S)
words, seen_last = [], ""
for h, m, s, body in cues:
    t = int(h) * 3600 + int(m) * 60 + int(s)
    lines = [re.sub(r"<[^>]+>", "", l).strip() for l in body.split("\n") if l.strip()]
    if not lines: continue
    last = lines[-1]
    if last == seen_last: continue
    seen_last = last
    words.append((t, last))
out, cur, start = [], [], None
prev_line = ""
for t, l in words:
    if l == prev_line: continue
    if prev_line and l.startswith(prev_line): l = l[len(prev_line):].strip()
    prev_line = l
    if start is None: start = t
    cur.append(l)
    if t - start >= 20:
        out.append(f"[{start//3600:02d}:{start%3600//60:02d}:{start%60:02d}] " + " ".join(cur)); cur, start = [], None
if cur: out.append(f"[{start//3600:02d}:{start%3600//60:02d}:{start%60:02d}] " + " ".join(cur))
open(sys.argv[2], "w", encoding="utf-8").write("\n".join(out))
print(len(out), "paragraphs")
