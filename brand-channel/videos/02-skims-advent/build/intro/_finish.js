/* ---------- finish: grain + vignette + crossfades ---------- */
const grain = document.createElement("canvas"); grain.width = grain.height = 256; { const g = grain.getContext("2d"), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4){ const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
let grainPat = null;
function finish(t){ const v = x.createRadialGradient(W/2, H/2, H * .45, W/2, H/2, H * 1.05); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(15,10,6,.32)"); x.fillStyle = v; x.fillRect(0, 0, W, H);
  if (!grainPat) grainPat = x.createPattern(grain, "repeat"); const f = Math.floor(t * 24); x.save(); x.globalAlpha = .045; x.globalCompositeOperation = "overlay"; x.translate((f * 73) % 256, (f * 151) % 256); x.fillStyle = grainPat; x.fillRect(-256, -256, W + 512, H + 512); x.restore(); }
