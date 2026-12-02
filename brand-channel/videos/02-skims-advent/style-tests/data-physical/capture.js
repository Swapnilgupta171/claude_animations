// Frame capture: renders every frame at FPS, composites WebGL + overlay, POSTs each JPEG to the local save server.
const FPS = 30;
while (!window.READY) await new Promise(r => setTimeout(r, 100));
const N = Math.round(window.DUR * FPS);
const stage = document.querySelector('#stage canvas'), ov = document.getElementById('ov');
const out = document.createElement('canvas'); out.width = 1920; out.height = 1080; const g = out.getContext('2d');
for (let i = 0; i < N; i++){
  window.render(i / FPS);
  g.drawImage(stage, 0, 0, 1920, 1080); g.drawImage(ov, 0, 0);
  const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', .96));
  await fetch('/frame?i=' + i + '&n=' + N, { method: 'POST', body: blob });
}
