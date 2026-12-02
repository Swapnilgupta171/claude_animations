/* ===== frame(t): pick the segment, draw it, crossfade from the previous one, grain + vignette ===== */
const FN = { v1, v2, v3, v4, v5, v6, v7 };
function drawSeg(g, t){ if (g.kind === "clip") clipScene(g, t - g.start); else if (g.kind === "montage") montage(g, t - g.start); else FN[g.id](t); }
function frame(t){ x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  const S = TL.segs; let i = S.findIndex(g => t >= g.start && t < g.start + g.dur); if (i < 0) i = S.length - 1;
  drawSeg(S[i], t);
  const XF = S[i].xf ?? .45; if (XF > 0 && i > 0 && t < S[i].start + XF && !(S[i].kind === "vo" && S[i - 1].kind === "vo" && FN[S[i].id] === v5)){
    const a = 1 - eio((t - S[i].start) / XF); x.save(); x.globalAlpha = a; drawSeg(S[i - 1], S[i].start - .001); x.restore(); }
  finish(t); }
