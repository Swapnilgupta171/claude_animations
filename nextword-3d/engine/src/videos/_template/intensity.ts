// <ID> INTENSITY CURVE (0 = calm, 1 = the scare). EXAMPLE VALUES FROM S28 - rewrite the keys on this story's beats.
// (sound.json mirrors these keys). Suspense builds in steps on the story beats; the false relief drops the energy
// but NOT the darkness; the scare peaks; the callback stays heavy.
export const INTENSITY: [number, number][] = [
  [0, 0.08], [1.9, 0.2], [7.5, 0.22], [14.0, 0.35], [17.4, 0.45], [18.4, 0.5], [22.4, 0.62], [26.7, 0.74],
  [27.95, 0.6], [29.3, 0.6], [32.0, 0.72], [34.2, 0.85], [34.98, 1.0], [35.5, 0.82], [37.6, 0.88], [42.6, 0.92],
];
/** darkness only ever grows (the night closes in); energy can drop (the false relief) */
export const intensityAt = (t: number) => {
  const K = INTENSITY; if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, x] = K[i - 1], [b, y] = K[i], u = (t - a) / (b - a); return x + (y - x) * u * u * (3 - 2 * u); }
  return K[K.length - 1][1];
};
export const darknessAt = (t: number) => { let m = 0; for (let s = 0; s <= t; s += 0.25) m = Math.max(m, intensityAt(s)); return Math.max(m, intensityAt(t)); };
