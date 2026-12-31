"""Write ../review/index.html (timed notes + frame marks) from the long video's approved review page, pointed at the Short.
Notes save to review/notes/notes-short.json through the preview server. python -B src/mkreview.py"""
from pathlib import Path
F = Path(__file__).resolve().parent.parent
s = (F.parents[2] / 'newcut' / 'full' / 'review' / 'index.html').read_text(encoding='utf-8')
R = [('<title>Review: full video preview</title><link rel="stylesheet" href="../../long/review/review-panel.css">',
      '<title>Review: Short "She Isn\'t Real"</title><link rel="stylesheet" href="review-panel.css">'),
     ('src="../preview-full.html"', 'src="../preview.html"'),
     ('<script src="../../long/review/review-panel.js"></script>', '<script src="review-panel.js"></script>'),
     ("'nudge-reports/redesign/newcut/full/review/notes/notes-full.json'", "'nudge-reports/redesign/shorts/format/short-aiwomen/review/notes/notes-short.json'"),
     ("version: 'full preview 1', storageKey: 'full-preview-1'", "version: 'short aiwomen preview 1', storageKey: 'short-aiwomen-1'"),
     ("const slim = W.document.createElement('style'); slim.textContent = '@media(max-width:1100px){.sec{font-size:0}#note{display:none}}';",
      "const slim = W.document.createElement('style'); slim.textContent = '.sec{font-size:0}#note{display:none}';"),
     ("label: l.text, detail: '' }))];",
      "label: l.text, detail: '' })), ...run('CLIP.segs').map(s => ({ id: 'clip-' + s.w, t0: s.t0, t1: s.t1, kind: 'clip', section: chapterAt(s.t0), label: 'Woman ' + s.w + ' says the line, her own sound', detail: 'reel ' + s.src0 + ' to ' + s.src1 + ' s' }))];")]
for a, b in R:
    assert a in s, a; s = s.replace(a, b)
(F / 'review' / 'notes').mkdir(parents=True, exist_ok=True)
(F / 'review' / 'index.html').write_text(s, encoding='utf-8'); print('ok')
