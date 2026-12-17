# Package a GF reel into insta-animation/videos/2026-12-12_<name> (uses the finished _final.mp4).
import json, shutil, subprocess, sys
from pathlib import Path
P = Path(sys.argv[1]).resolve(); TOOLS = P.parents[1] / 'engine-lab' / 'tools'
S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
out = P.parents[1] / 'videos' / f'2026-12-13_{P.name}'; out.mkdir(parents=True, exist_ok=True)
fin = P / 'renders' / f'{P.name}_final.mp4'; src = fin if fin.exists() else P / 'renders' / f'{P.name}.mp4'
share = out / f'{P.name}.mp4'
def run(c): subprocess.run([str(x) for x in c], check=True)
run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', share])
run([sys.executable, TOOLS / 'cover.py', src, out / 'cover.jpg', S.get('cover') or S['title'], '--t', S.get('cover_t', 1.5)])
for f in ['script.json', 'scenes.json']: shutil.copy2(P / f, out / f)
if (P / 'review' / 'sheet.jpg').exists(): shutil.copy2(P / 'review' / 'sheet.jpg', out / 'contact_sheet.jpg')
post = S.get('post', {}); tags = ' '.join('#' + h.lstrip('#') for h in post.get('hashtags', []))
(out / 'caption.txt').write_text(f"{S['title']}\n\n{post.get('caption', '')}\n\n{tags}\n", encoding='utf-8')
print('packaged', out.name)
