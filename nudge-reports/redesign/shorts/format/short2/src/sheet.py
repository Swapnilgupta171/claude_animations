"""python src/sheet.py [out.jpg] -> sheet.jpg: one timestamped frame per second from frames/ (8 columns)."""
import sys, subprocess, json
from pathlib import Path
P = Path(__file__).resolve().parent.parent; end = json.loads((P/'timeline.json').read_text())['end']
f = [str(P/'frames'/f'{n:04d}.jpg') for n in range(0, int(end*30), 30) if (P/'frames'/f'{n:04d}.jpg').exists()]
subprocess.check_call([sys.executable, str(P/'src'/'grid.py'), sys.argv[1] if len(sys.argv) > 1 else str(P/'sheet.jpg'), '8', '270', *f]); print(len(f), 'frames on the sheet')
