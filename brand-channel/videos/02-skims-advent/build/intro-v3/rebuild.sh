# Rebuilds intro.html from the parts: helpers (round 2), finish, scenes, main.
cd "$(dirname "$0")"
{ cat <<'EOF'
<!doctype html><html><head><meta charset="utf-8"><title>Step 2 intro v3</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,28,400..900;1,28,400..900&family=Inter+Tight:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500;1,700;1,800&family=Barlow+Condensed:ital,wght@0,500;0,600;0,700;0,800;1,700;1,800&family=DM+Mono:wght@400;500&family=Anton&family=Inter:wght@400;500;600;700&display=block">
<style>html,body{margin:0;background:#111;overflow:hidden}canvas{display:block}</style>
<script>window.STILLS = { brick: "stills/prod_01.png", cloth: "stills/prod_02.png", pouch: "stills/prod_03.png", trash: "stills/trash_01.png",
  hl_today: "stills/hl_today.png", hl_pagesix: "stills/hl_pagesix.png", hl_nyt: "stills/hl_nyt.png", hl_bloomberg: "stills/hl_bloomberg.png" };</script></head>
<body><canvas id="cv" width="1920" height="1080"></canvas>
<script>
(async () => {
const W = 1920, H = 1080, FLOOR = 840, L = 160;
const cv = document.getElementById("cv"), x = cv.getContext("2d");
const P = { hi:"#ECE9E4", lo:"#B7B0A7", ink:"#1D1B19", ink2:"#5E5852", soft:"#8C857C", orange:"#FF5A1F", paper:"#F4F2EE",
  dHi:"#3A3531", dLo:"#121110", box:"#D3BBA3", boxLo:"#B79D84", boxTop:"#E3D2C0", boxSide:"#9E8670", recess:"#4A392D", tie:"#3E2E24" };
// Typography is chosen by ?font= (see fonts.json): head = big text and quotes, body = labels and sources.
const FONTS = await (await fetch("fonts.json")).json(); const FQ = new URLSearchParams(location.search).get("font") || "bible"; const FS = FONTS[FQ] || FONTS.bible;
const SERIF = FS.head, SANS = FS.body, HEADFAM = FS.head.split(",")[0];
if (FS.hw){ const fd = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "font");   // regular (400) head text becomes FS.hw; explicit 500/600/700 stay lighter, so a screen can have hierarchy
  Object.defineProperty(x, "font", { set(v){ if (v.includes(HEADFAM)) v = v.replace(/(^|\s)400(?=\s)/, "$1" + FS.hw); fd.set.call(this, v); }, get(){ return fd.get.call(this); } }); }
const TL = await (await fetch("timeline_v3.json")).json();
await Promise.all([`${FS.hw || 400} 100px ${SERIF}`, `italic ${FS.hw || 400} 100px ${SERIF}`, `700 80px ${SERIF}`, `400 30px ${SANS}`, `500 30px ${SANS}`, `600 30px ${SANS}`, `italic 700 30px ${SANS}`].map(f => document.fonts.load(f).catch(() => {})));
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
