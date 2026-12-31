"""Write review/index.html (the note-taking review page) from the approved long-video review page, pointed at preview-full.html."""
from pathlib import Path
F = Path(__file__).resolve().parent.parent; L = F.parent / 'long' / 'review'
s = (L / 'index.html').read_text(encoding='utf-8')
R = [('<title>Review: long video preview</title><link rel="stylesheet" href="review-panel.css">', '<title>Review: full video preview</title><link rel="stylesheet" href="../../long/review/review-panel.css">'),
     ('src="../preview-2min-v3.html"', 'src="../preview-full.html"'),
     ('<script src="review-panel.js"></script>', '<script src="../../long/review/review-panel.js"></script>'),
     ("run(\"[[0,'Cold open'],[T_FREEZE,'Mascot cuts in'],[T_TITLE,'Title'],[T_CLIP,'How a clip travels'],[T_DOC,'Receipt'],[T_CR,'GTA 6 numbers'],[T_WHO,'Who paid'],[T_DIST,'Distributors'],[T_TURN,'The turn'],[T_GAME,'The game']]\")", 'W.CHAPTERS'),
     ("'nudge-reports/redesign/newcut/long/review/notes/notes-v3.json'", "'nudge-reports/redesign/newcut/full/review/notes/notes-full.json'"),
     ("version: 'preview 3', storageKey: 'long-preview-3'", "version: 'full preview 1', storageKey: 'full-preview-1'")]
for a, b in R:
    assert a in s, a; s = s.replace(a, b)
(F / 'review' / 'notes').mkdir(parents=True, exist_ok=True)
(F / 'review' / 'index.html').write_text(s, encoding='utf-8'); print('ok')
