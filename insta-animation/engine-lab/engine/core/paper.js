// Soft Paper Cut: the material. Felt / matte cardstock sheets with grain, a soft rim and a soft drop shadow.
// Every visible shape in this style goes through sheet(): there are no flat fills and no outlines.
import { ctx, W, H, TAU, clamp, lerp, rnd, CAM, plane } from './lib.js';

// ───────────────────────────── palettes ─────────────────────────────
// Analogous warm family (one hue, 4-5 values) + earthy neutrals for the character's coat and hair.
// Variations swap the hue family; the structure (values, neutrals, cream disc/skin) stays the same.
export const PALETTES = {
  red: {
    name: 'red',
    wall: '#C94C50', wallDeep: '#A52F38', wallLight: '#D45E5E',
    leaf: ['#A52F38', '#C94C50', '#E47769', '#F2A18A'],   // dark → light
    leafFront: '#8E2630',
    cream: '#F6D9C5', skin: '#F4D3BE', blush: '#E47769',
    hair: '#4B3431', hairLight: '#776B5B',
    coat: '#554B3E', coatLight: '#6A5E4E', earth: '#B7A18B',
    scarf: '#C73E40', scarfDark: '#A52F38', scarfLight: '#D9585A',
    shadow: [72, 12, 20],          // rgb of the cast shadow (a deep version of the wall, never black)
    eye: '#2B1A1A', blood: '#B3263A', bloodLight: '#E8535A',
    text: '#5A2026', textHi: '#B3263A', card: '#F6D9C5'
  },
  plum: {
    name: 'plum',
    wall: '#8F4E8E', wallDeep: '#6C3470', wallLight: '#9E5E9C',
    leaf: ['#5E2D66', '#844690', '#B477B4', '#D9A6CF'],
    leafFront: '#4E2356',
    cream: '#F4DDE6', skin: '#F2D5CF', blush: '#D67A9A',
    hair: '#3E2C36', hairLight: '#6E5A66',
    coat: '#4E4552', coatLight: '#655A68', earth: '#A8939F',
    scarf: '#B04C8E', scarfDark: '#86386E', scarfLight: '#C566A3',
    shadow: [48, 14, 50],
    eye: '#251822', blood: '#A0306E', bloodLight: '#D6609A',
    text: '#4A1E44', textHi: '#9A2E6E', card: '#F4DDE6'
  },
  olive: {
    name: 'olive',
    wall: '#8A8A45', wallDeep: '#6B6C31', wallLight: '#9A9A55',
    leaf: ['#55602A', '#7A8636', '#A3A957', '#CBCB8C'],
    leafFront: '#454F22',
    cream: '#F1E7C8', skin: '#F2D8BE', blush: '#D98A6A',
    hair: '#45362A', hairLight: '#776B5B',
    coat: '#5B4E3C', coatLight: '#706250', earth: '#B7A18B',
    scarf: '#A4A23C', scarfDark: '#7E7D2C', scarfLight: '#BDBA52',
    shadow: [40, 42, 14],
    eye: '#231C14', blood: '#A8463A', bloodLight: '#D9705E',
    text: '#3E3A16', textHi: '#7E5A1C', card: '#F1E7C8'
  },
  dusk: {
    name: 'dusk',
    wall: '#3F6AA3', wallDeep: '#2C4E84', wallLight: '#5079B0',
    leaf: ['#22407A', '#3A62A6', '#6E92CE', '#AFC5E8'],
    leafFront: '#1C3466',
    cream: '#E6EEF8', skin: '#F2D8C8', blush: '#E08A8E',
    hair: '#2C2A3A', hairLight: '#5E5E74',
    coat: '#3E4A58', coatLight: '#55627A', earth: '#9AA6B8',
    scarf: '#3D65AA', scarfDark: '#2C4E84', scarfLight: '#557DC0',
    shadow: [12, 22, 50],
    eye: '#161A26', blood: '#B0405A', bloodLight: '#E07088',
    text: '#1C2A4A', textHi: '#2C4E9A', card: '#E6EEF8'
  },
  // added 2026-11-12: new opening tones (teal, ink, rose) and a golden warm ending (amber)
  teal: {
    name: 'teal',
    wall: '#2F7F7B', wallDeep: '#1F5E5C', wallLight: '#3F8F8A',
    leaf: ['#1B4F4E', '#2E7470', '#62A39C', '#A6D3C9'],
    leafFront: '#163F3F',
    cream: '#E9F3EC', skin: '#F2D8C6', blush: '#E58F86',
    hair: '#24302F', hairLight: '#56625F',
    coat: '#3B4A48', coatLight: '#51625F', earth: '#A3AE9F',
    scarf: '#2F8A80', scarfDark: '#1F5E5C', scarfLight: '#4AA397',
    shadow: [10, 38, 36],
    eye: '#14201F', blood: '#B34A4A', bloodLight: '#E07A72',
    text: '#173A38', textHi: '#1F6E66', card: '#E9F3EC'
  },
  amber: {
    name: 'amber',
    wall: '#C98A3A', wallDeep: '#A66A26', wallLight: '#D69A4C',
    leaf: ['#8A4E1C', '#B9772E', '#E0A65A', '#F2CB8E'],
    leafFront: '#74401A',
    cream: '#FBEBD2', skin: '#F4D6BC', blush: '#E4876A',
    hair: '#4A3324', hairLight: '#7A644E',
    coat: '#5C4632', coatLight: '#735A42', earth: '#C2A27E',
    scarf: '#C2562E', scarfDark: '#9A3F22', scarfLight: '#D9714A',
    shadow: [74, 40, 10],
    eye: '#2A1A10', blood: '#B6402E', bloodLight: '#E3735A',
    text: '#5A3412', textHi: '#A0461E', card: '#FBEBD2'
  },
  ink: {
    name: 'ink',
    wall: '#4A5260', wallDeep: '#363C48', wallLight: '#5A6372',
    leaf: ['#2C323D', '#454E5E', '#7A8597', '#B8C0CC'],
    leafFront: '#232832',
    cream: '#ECEEF1', skin: '#EBD5CA', blush: '#D98C8C',
    hair: '#22242A', hairLight: '#555A66',
    coat: '#3A3F4A', coatLight: '#505668', earth: '#9A9EA8',
    scarf: '#5E6B82', scarfDark: '#454E5E', scarfLight: '#7A8AA4',
    shadow: [16, 18, 24],
    eye: '#15171C', blood: '#A84A55', bloodLight: '#D97A84',
    text: '#22262E', textHi: '#4A5A7A', card: '#ECEEF1'
  },
  rose: {
    name: 'rose',
    wall: '#C4777F', wallDeep: '#A35A64', wallLight: '#D08A90',
    leaf: ['#874250', '#B0616C', '#DB9AA0', '#F2C9C8'],
    leafFront: '#723644',
    cream: '#FBE8E2', skin: '#F4D8CC', blush: '#E0797E',
    hair: '#4A2E33', hairLight: '#7A5E62',
    coat: '#5E4A4E', coatLight: '#766066', earth: '#C2A49C',
    scarf: '#C9555F', scarfDark: '#A3404C', scarfLight: '#DD7078',
    shadow: [70, 24, 32],
    eye: '#2A1619', blood: '#B03446', bloodLight: '#E26070',
    text: '#5A2430', textHi: '#A8344A', card: '#FBE8E2'
  },
  // added 2026-12-20 ("old 2D style, new set of visuals"): six more hue families on the same structure.
  // Cool: sage, slate, midnight, lavender (brand-red accent, below). Warm: terracotta (its own teal scarf), peach (light dawn ending).
  sage: {
    name: 'sage',
    wall: '#7E9A86', wallDeep: '#5F7D69', wallLight: '#8FAA96',
    leaf: ['#3F5E4B', '#5F7D69', '#93B39C', '#C8DCC9'],
    leafFront: '#344F3F',
    cream: '#EEF3EA', skin: '#F2D8C4', blush: '#E08F86',
    hair: '#2F3530', hairLight: '#5E675F',
    coat: '#46504A', coatLight: '#5B665F', earth: '#A9B4A3',
    scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A',
    shadow: [22, 40, 30],
    eye: '#18201B', blood: '#B04A4A', bloodLight: '#E07A72',
    text: '#22382B', textHi: '#3E6A4E', card: '#EEF3EA'
  },
  slate: {
    name: 'slate',
    wall: '#5D7186', wallDeep: '#465A70', wallLight: '#6E8296',
    leaf: ['#33465A', '#4B6178', '#8499AE', '#BFCCD9'],
    leafFront: '#2A3A4C',
    cream: '#EBEFF3', skin: '#EED6C8', blush: '#DC8C8C',
    hair: '#252A33', hairLight: '#566070',
    coat: '#3C4550', coatLight: '#525C69', earth: '#9CA6B2',
    scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A',
    shadow: [18, 26, 38],
    eye: '#151A22', blood: '#AA4656', bloodLight: '#DA7684',
    text: '#1F2B3A', textHi: '#3A5470', card: '#EBEFF3'
  },
  midnight: {
    name: 'midnight',
    wall: '#2E3558', wallDeep: '#1F2442', wallLight: '#3C4468',
    leaf: ['#171C36', '#2B3258', '#5A6496', '#A3AAD2'],
    leafFront: '#141830',
    cream: '#E7E8F4', skin: '#EDD4C8', blush: '#D9878F',
    hair: '#1C1C28', hairLight: '#4C4E66',
    coat: '#3A3F58', coatLight: '#50557A', earth: '#8E92AE',
    scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A',
    shadow: [8, 10, 28],
    eye: '#11121C', blood: '#B04460', bloodLight: '#E0748E',
    text: '#1A1E3A', textHi: '#3A4690', card: '#E7E8F4'
  },
  lavender: {
    name: 'lavender',
    wall: '#9C8DBE', wallDeep: '#7C6CA2', wallLight: '#AB9DCA',
    leaf: ['#5A4A82', '#7C6CA2', '#B4A8D6', '#DCD4EE'],
    leafFront: '#4A3C6E',
    cream: '#F3EFF9', skin: '#F2D8CE', blush: '#DE8C9C',
    hair: '#36304A', hairLight: '#665E7C',
    coat: '#4A445A', coatLight: '#605A72', earth: '#ACA4BC',
    scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A',
    shadow: [40, 30, 64],
    eye: '#1E1A2A', blood: '#A8406A', bloodLight: '#D8709A',
    text: '#3A2E5A', textHi: '#6A4E9A', card: '#F3EFF9'
  },
  terracotta: {
    name: 'terracotta',
    wall: '#B8664A', wallDeep: '#984C34', wallLight: '#C67A5E',
    leaf: ['#7A3A24', '#A55638', '#D48C6C', '#EDBFA4'],
    leafFront: '#66301E',
    cream: '#F8E6D8', skin: '#F3D5BF', blush: '#E2806A',
    hair: '#45301F', hairLight: '#76604C',
    coat: '#56443A', coatLight: '#6C584C', earth: '#BFA08A',
    scarf: '#3F6F66', scarfDark: '#2E5650', scarfLight: '#558A80',
    shadow: [64, 26, 14],
    eye: '#2A1810', blood: '#A8402E', bloodLight: '#DD705A',
    text: '#4E2414', textHi: '#8E3A22', card: '#F8E6D8'
  },
  peach: {
    name: 'peach',
    wall: '#E3A086', wallDeep: '#C9806A', wallLight: '#EAB39C',
    leaf: ['#A65E4A', '#CF846C', '#EDB4A0', '#F8D9CA'],
    leafFront: '#8E4E3E',
    cream: '#FDF0E8', skin: '#F5DAC8', blush: '#E58276',
    hair: '#4C3430', hairLight: '#7C6660',
    coat: '#5E4C48', coatLight: '#76625E', earth: '#C8A898',
    scarf: '#C9555F', scarfDark: '#A3404C', scarfLight: '#DD7078',
    shadow: [86, 40, 30],
    eye: '#2C1A16', blood: '#B4403E', bloodLight: '#E27066',
    text: '#5C2A22', textHi: '#B0403A', card: '#FDF0E8'
  }
};

// ── 2026-11-26 fundamentals (60-30-10 + value): research/motion-fundamentals/FUNDAMENTALS.md Part 2 ──
// 1. ONE accent everywhere: Wren's scarf and the caption's key word wear the brand red in every COOL palette, so the 10 %
//    accent is on screen from the first frame and sits on the hero (complementary to the cool wall, warm against cool).
//    Warm palettes (red, rose, amber) keep their own scarf; there the warm turn keeps the wall back (see warmTurn) instead.
// 2. Value: coats are one step darker so the figure separates from a mid-value wall (the squint test).
const ACCENT = { scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A', textHi: '#B3263A' };
for (const name of ['dusk', 'teal', 'ink', 'plum', 'olive', 'sage', 'slate', 'midnight', 'lavender']) Object.assign(PALETTES[name], ACCENT);
// 2026-12-22 linen: warm oatmeal, the quietest page of the set (mirror reels, MW10)
PALETTES.linen = {
  name: 'linen',
  wall: '#C2AF94', wallDeep: '#9C8870', wallLight: '#D0C0A8',
  leaf: ['#6E645A', '#8E8274', '#B0A494', '#DAD0C2'], leafFront: '#5C534A',
  cream: '#F7F1E7', skin: '#F3D8C6', blush: '#DE8878', hair: '#3F3530', hairLight: '#73665E',
  coat: '#544A46', coatLight: '#6C605A', earth: '#A08C78',
  scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A', shadow: [58, 46, 36],
  eye: '#231C1A', blood: '#A8463A', bloodLight: '#D9705E', text: '#3F3530', textHi: '#B3263A', card: '#F7F1E7'
};
// 2026-12-24 second mirror wave: fog (pale morning blue-grey), pine (deep green), cocoa (dark warm brown), heather (dusty mauve)
PALETTES.fog = {
  name: 'fog', wall: '#9DB1BB', wallDeep: '#7C929E', wallLight: '#B2C3CB',
  leaf: ['#51697A', '#728A98', '#A9BDC6', '#D6E1E5'], leafFront: '#435866', cream: '#F5F6F2', skin: '#F3D9CA', blush: '#DE8878', hair: '#343A42', hairLight: '#69737C',
  coat: '#48505A', coatLight: '#626C76', earth: '#A8A49C', scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A', shadow: [36, 48, 58],
  eye: '#1E1C20', blood: '#A8463A', bloodLight: '#D9705E', text: '#2C3A44', textHi: '#B3263A', card: '#F5F6F2'
};
PALETTES.pine = {
  name: 'pine', wall: '#4E7667', wallDeep: '#385A4E', wallLight: '#5F8878',
  leaf: ['#2C4A40', '#41695B', '#86A998', '#C3D6C8'], leafFront: '#24403A', cream: '#F2EFE2', skin: '#F3D8C4', blush: '#DE8878', hair: '#2E2C2A', hairLight: '#645F58',
  coat: '#43413F', coatLight: '#5C5954', earth: '#AC977E', scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A', shadow: [18, 38, 32],
  eye: '#1E1C20', blood: '#A8463A', bloodLight: '#D9705E', text: '#23382F', textHi: '#B3263A', card: '#F2EFE2'
};
PALETTES.cocoa = {
  name: 'cocoa', wall: '#806556', wallDeep: '#624A3E', wallLight: '#937767',
  leaf: ['#4C3830', '#6C5246', '#AC9080', '#DCC8BA'], leafFront: '#40302A', cream: '#F6ECE0', skin: '#F3D6C2', blush: '#DE8878', hair: '#33261F', hairLight: '#6E5A4E',
  coat: '#483A34', coatLight: '#64524A', earth: '#B79C82', scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A', shadow: [40, 26, 20],
  eye: '#1E1C20', blood: '#A8463A', bloodLight: '#D9705E', text: '#3E2C24', textHi: '#B3263A', card: '#F6ECE0'
};
PALETTES.heather = {
  name: 'heather', wall: '#98819B', wallDeep: '#78627E', wallLight: '#A994AC',
  leaf: ['#584660', '#79627F', '#B5A0B8', '#DDD0DF'], leafFront: '#483A50', cream: '#F6EFF4', skin: '#F3D8CE', blush: '#DE8878', hair: '#372E3A', hairLight: '#6B6070',
  coat: '#4B424F', coatLight: '#645A68', earth: '#AE9C9E', scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A', shadow: [44, 30, 48],
  eye: '#1E1C20', blood: '#A8463A', bloodLight: '#D9705E', text: '#3C2E42', textHi: '#B3263A', card: '#F6EFF4'
};
for (const pal of Object.values(PALETTES)) { pal.coat = mix(pal.coat, '#0E0A10', 0.22); pal.coatLight = mix(pal.coatLight, '#0E0A10', 0.16); }
/** The warm turn (2026-11-26): the ACCENT and skin warm fully, the ENVIRONMENT only part of the way (env 0..1, default 0.75),
 *  so the end is warmer without the whole frame turning one colour (which flattened Wren into the wall). */
const ENV_KEYS = new Set(['wall', 'wallDeep', 'wallLight', 'leaf', 'leafFront', 'coat', 'coatLight', 'earth', 'shadow', 'hair', 'hairLight']);
export function warmTurn(a, b, k, env = 0.75) {
  const A = typeof a === 'string' ? PALETTES[a] : a, B = typeof b === 'string' ? PALETTES[b] : b;
  if (k <= 0) return A;
  const full = lerpPalette(A, B, k), part = lerpPalette(A, B, k * env), out = { ...full, name: full.name };
  for (const key of ENV_KEYS) out[key] = part[key];
  return out;
}

export let P = PALETTES.red;
export function setPalette(name) { P = typeof name === 'object' && name ? name : (PALETTES[name] || PALETTES.red); return P; }
/** Blend two palettes (names or objects) — the "palette turn": cool pain → warm resolution, k 0..1. */
export function lerpPalette(a, b, k) {
  const A = typeof a === 'string' ? PALETTES[a] : a, B = typeof b === 'string' ? PALETTES[b] : b;
  if (k <= 0) return A; if (k >= 1) return B;
  const out = { name: `${A.name}>${B.name}` };
  for (const key of Object.keys(A)) {
    const x = A[key], y = B[key];
    if (typeof x === 'string' && x[0] === '#') out[key] = mix(x, y, k);
    else if (Array.isArray(x) && typeof x[0] === 'string') out[key] = x.map((c, i) => mix(c, y[i], k));
    else if (Array.isArray(x)) out[key] = x.map((v, i) => lerp(v, y[i], k));
    else out[key] = k < 0.5 ? x : y;
  }
  return out;
}

// ───────────────────────────── colour helpers ─────────────────────────────
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }   // declarations (hoisted): the palette set-up above uses mix()
function rgbHex(r) { return '#' + r.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
/** Mix two hex colours. Used to fade far sheets toward the wall (atmospheric depth without blur). */
export function mix(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((v, i) => lerp(v, B[i], t))); }
export function shade(a, k) { return k >= 0 ? mix(a, '#FFF6EE', k) : mix(a, '#200A0C', -k); }
export const shadowRGBA = (a) => `rgba(${P.shadow[0]},${P.shadow[1]},${P.shadow[2]},${a})`;

// ───────────────────────────── grain textures ─────────────────────────────
// Two deterministic tiles: a heavy felt (fibre pills + mottle) and a fine paper tooth.
// Each is split into a darkening tile and a lightening tile so it works on any hue without blend modes.
let TEX = null;
function valueNoise(x, y, s, N) {
  // periodic over the tile (N / s cells) so the tile repeats without seams
  const C = Math.max(1, Math.round(N / s));
  const xi = Math.floor(x / s), yi = Math.floor(y / s), fx = x / s - xi, fy = y / s - yi;
  const h = (a, b) => rnd((((a % C) + C) % C) * 131 + ((((b % C) + C) % C)) * 17 + s * 7.7);
  const sm = (t) => t * t * (3 - 2 * t);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return lerp(lerp(a, b, sm(fx)), lerp(c, d, sm(fx)), sm(fy));
}
function makeTile(kind) {
  const N = 512, dark = document.createElement('canvas'), light = document.createElement('canvas');
  dark.width = dark.height = light.width = light.height = N;
  const dc = dark.getContext('2d'), lc = light.getContext('2d');
  const di = dc.createImageData(N, N), li = lc.createImageData(N, N);
  const felt = kind === 'felt';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    const white = rnd(x * 7.13 + y * 311.7 + (felt ? 0 : 99)) - 0.5;
    const mottle = (valueNoise(x, y, 64, N) - 0.5) * 0.5 + (valueNoise(x, y, 8, N) - 0.5) * 0.6 + (valueNoise(x, y, 2, N) - 0.5) * (felt ? 0.9 : 0.4);
    let v = white * (felt ? 0.55 : 0.35) + mottle * (felt ? 0.55 : 0.35);
    // felt pills: tiny bright specks
    if (felt && rnd(x * 3.1 + y * 77.7 + 5) > 0.992) v += 0.7;
    for (const [img, sign] of [[di, -1], [li, 1]]) {
      const a = clamp(v * sign, 0, 1);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = sign > 0 ? 255 : 0;
      img.data[i + 3] = Math.round(a * 255);
    }
  }
  dc.putImageData(di, 0, 0); lc.putImageData(li, 0, 0);
  // a few short fibres
  if (felt) {
    for (let k = 0; k < 700; k++) {
      const x = rnd(k * 3.7) * N, y = rnd(k * 9.1) * N, a = rnd(k * 1.3) * TAU, l = 3 + rnd(k * 5.5) * 7;
      const c = k % 2 ? lc : dc;
      c.strokeStyle = k % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.3)';
      c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
  }
  return { dark: ctx.createPattern(dark, 'repeat'), light: ctx.createPattern(light, 'repeat') };
}
export function initPaper() { TEX = { felt: makeTile('felt'), paper: makeTile('paper') }; }

/** Grain inside the current clip. amt 0..1. ox/oy offset the tile so neighbouring sheets never share grain. */
function grain(kind, amt, ox, oy) {
  const T = TEX[kind];
  const m = new DOMMatrix().translateSelf(ox, oy);
  T.dark.setTransform(m); T.light.setTransform(m);
  ctx.globalAlpha = amt * 0.42; ctx.fillStyle = T.dark; ctx.fillRect(-4000, -4000, 8000, 8000);
  ctx.globalAlpha = amt * 0.34; ctx.fillStyle = T.light; ctx.fillRect(-4000, -4000, 8000, 8000);
  ctx.globalAlpha = 1;
}

// ───────────────────────────── the sheet ─────────────────────────────
// z = depth 0 (wall) .. 1 (closest foreground). Shadow offset and softness grow with z; key light is top-left.
export function shadowFor(z) {
  return { dx: 2 + 9 * z, dy: 3 + 13 * z, blur: 6 + 26 * z, a: 0.26 + 0.24 * z };
}
/**
 * Draw one cut sheet: soft drop shadow → fill → grain → lit top-left rim / dark bottom-right rim.
 * path: Path2D in the current transform. opts: { z, tex: 'felt'|'paper', grain, seed, rim, noShadow, alpha }
 */
export function sheet(path, fill, o = {}) {
  const z = o.z ?? 0.5, sh = shadowFor(z), sc = (o.shadowScale ?? 1) * (CAM.on ? CAM.zoom : 1);   // kit 3: shadows grow with the camera, so close-ups stay tactile
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (!o.noShadow) {
    ctx.shadowColor = shadowRGBA(sh.a * (o.shadowA ?? 1));
    ctx.shadowBlur = sh.blur * sc; ctx.shadowOffsetX = sh.dx * sc; ctx.shadowOffsetY = sh.dy * sc;
  }
  ctx.fillStyle = fill; ctx.fill(path);
  ctx.restore();
  if (o.alpha != null && o.alpha < 0.98) return;
  ctx.save();
  ctx.clip(path);
  const seed = o.seed ?? 0;
  grain(o.tex || 'felt', o.grain ?? 0.85, rnd(seed) * 256, rnd(seed + 9) * 256);
  // rims: a cut edge catches the light on the key side and rolls into shade on the other
  const r = o.rim ?? 1.6;
  if (r > 0) {
    ctx.translate(r, r); ctx.lineWidth = r * 2;
    ctx.strokeStyle = 'rgba(255,244,236,0.30)'; ctx.stroke(path);
    ctx.translate(-2 * r, -2 * r);
    ctx.strokeStyle = shadowRGBA(0.30); ctx.stroke(path);
  }
  ctx.restore();
}

/** The wall: plain textured felt with a soft top-left light and a gentle vignette. */
export function wall(t = 0, o = {}) { plane(0.8, () => wall_(t, o)); }
function wall_(t, o) {
  ctx.fillStyle = o.color || P.wall; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.save();
  ctx.beginPath(); ctx.rect(-200, -200, W + 400, H + 400); ctx.clip();
  grain('felt', o.grain ?? 0.9, 13, 71);
  const g = ctx.createRadialGradient(W * 0.3, H * 0.22, 80, W * 0.5, H * 0.55, H * 0.95);
  g.addColorStop(0, 'rgba(255,236,224,0.13)'); g.addColorStop(0.55, 'rgba(255,236,224,0)'); g.addColorStop(1, shadowRGBA(0.28));
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.restore();
}

/** WORLD (lab): plain felt wall from x0 to x1 with a soft light pool per bay (no vignette seams). */
export function wallSpan(x0, x1, o = {}) {
  ctx.fillStyle = o.color || P.wall; ctx.fillRect(x0, -200, x1 - x0, H + 400);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, -200, x1 - x0, H + 400); ctx.clip();
  grain('felt', o.grain ?? 0.9, 13, 71);
  for (const bx of o.pools || []) { const g = ctx.createRadialGradient(bx, 420, 60, bx, 700, 900); g.addColorStop(0, 'rgba(255,236,224,0.14)'); g.addColorStop(1, 'rgba(255,236,224,0)'); ctx.fillStyle = g; ctx.fillRect(bx - 1000, -200, 2000, H + 400); }
  const v = ctx.createLinearGradient(0, 0, 0, H); v.addColorStop(0, shadowRGBA(0.22)); v.addColorStop(0.25, 'rgba(0,0,0,0)'); v.addColorStop(0.8, 'rgba(0,0,0,0)'); v.addColorStop(1, shadowRGBA(0.25));
  ctx.fillStyle = v; ctx.fillRect(x0, -200, x1 - x0, H + 400);
  ctx.restore();
}

/** Soft spray of colour (blush, a glow on the wall). Not a sheet: felt dyed softer in one spot. */
export function softSpot(x, y, r, color, a = 0.7) {
  const [R, G, B] = hexRgb(color);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(0.55, `rgba(${R},${G},${B},${a * 0.55})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

// ───────────────────────────── path builders ─────────────────────────────
/** A tapered ribbon along a polyline (stems, hair strands, scarf tails). widths: function u→w or number. */
export function ribbon(pts, widths) {
  const n = pts.length, wf = typeof widths === 'function' ? widths : () => widths;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const w = wf(i / (n - 1)) / 2;
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  const p = new Path2D();
  smoothTo(p, L, true);
  const Rr = R.reverse();
  p.lineTo(Rr[0][0], Rr[0][1]);
  smoothTo(p, Rr, false);
  p.closePath();
  return p;
}
/** Catmull-Rom-ish smooth polyline into a Path2D. */
export function smoothTo(p, pts, move) {
  if (move) p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}
export function closedSmooth(pts) {
  const p = new Path2D(), n = pts.length;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  p.closePath();
  return p;
}
export function circlePath(x, y, r) { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; }
