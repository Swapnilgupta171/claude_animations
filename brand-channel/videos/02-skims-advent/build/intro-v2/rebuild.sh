# Rebuilds intro.html from the parts: helpers (round 2), finish, scenes, main.
cd "$(dirname "$0")"
{ cat <<'EOF'
<!doctype html><html><head><meta charset="utf-8"><title>Step 2 intro v2</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,28,400..900;1,28,400..900&family=Inter+Tight:wght@400;500;600;700&display=block">
<style>html,body{margin:0;background:#111;overflow:hidden}canvas{display:block}</style>
<script>window.STILLS = { brick: "stills/prod_01.png", cloth: "stills/prod_02.png", pouch: "stills/prod_03.png", trash: "stills/trash_01.png" };</script></head>
<body><canvas id="cv" width="1920" height="1080"></canvas>
<script>
(async () => {
const W = 1920, H = 1080, FLOOR = 840, L = 160;
const cv = document.getElementById("cv"), x = cv.getContext("2d");
const P = { hi:"#ECE9E4", lo:"#B7B0A7", ink:"#1D1B19", ink2:"#5E5852", soft:"#8C857C", orange:"#FF5A1F", paper:"#F4F2EE",
  dHi:"#3A3531", dLo:"#121110", box:"#D3BBA3", boxLo:"#B79D84", boxTop:"#E3D2C0", boxSide:"#9E8670", recess:"#4A392D", tie:"#3E2E24" };
const SERIF = '"Bodoni Moda", Didot, "Bodoni 72", Georgia, serif', SANS = '"Inter Tight", "Helvetica Neue", Arial, sans-serif';
const TL = await (await fetch("timeline_v2.json")).json();
await Promise.all([`400 100px "Bodoni Moda"`, `italic 400 100px "Bodoni Moda"`, `700 80px "Bodoni Moda"`, `500 30px "Inter Tight"`, `600 30px "Inter Tight"`, `400 30px "Inter Tight"`, `italic 700 30px "Inter Tight"`].map(f => document.fonts.load(f).catch(() => {})));
await document.fonts.ready;
EOF
cat _helpers.js _finish.js _scenes.js _main.js
cat <<'EOF'
const STILLS = (window.STILLS || {}); await Promise.all(Object.entries(STILLS).map(([k, u]) => new Promise(r => { const im = new Image(); im.onload = () => { IMG[k] = im; r(); }; im.onerror = r; im.src = u; })));
window.TL = TL; window.render = frame; window.DUR = TL.duration;
const q = new URLSearchParams(location.search); frame(+(q.get("t") || 0)); window.READY = true; document.title = "READY";
if (q.has("capture")){ const FPS = 30, N = Math.round(TL.duration * FPS), from = +(q.get("from") || 0);
  for (let i = from; i < N; i++){ frame(i / FPS); const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .93));
    await fetch("/frame?i=" + i + "&n=" + N, { method: "POST", body: blob }); } }
})();
</script></body></html>
EOF
} > intro.html
