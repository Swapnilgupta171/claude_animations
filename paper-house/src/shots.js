// The Kid Who Noticed: shot list. One paper house, one lantern; the camera moves through it. All times from L() / Le() / Wd().
import { keyframeCamera } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { makeWorld, WIN_C, ZFULL } from './core/beats.js';

export function buildShots() {
  const shots = [];
  const cues = [];
  const { world, overlay, tAtt, tCircle } = makeWorld();
  const cue = (t, type, opts = {}) => cues.push({ t: +Math.max(0, t).toFixed(3), type, ...opts });
  const draw = (lt, d, t) => world(t);
  const l = (i) => L(i), le = (i) => Le(i), w = (word, line, wh = 's') => Wd(word, line, wh);
  const cam = (p0, z0, p1, z1) => keyframeCamera({ from: { x: p0[0], y: p0[1], zoom: z0 }, to: { x: p1[0], y: p1[1], zoom: z1 } });
  const add = (id, at, camera, note) => shots.push({ id, at, camera, note, draw });
  const win = (...keys) => keyframeCamera(keys.map(([t, z]) => ({ t, x: WIN_C[0], y: WIN_C[1], zoom: z })));

  // ---------------- camera ----------------
  add('B0', 0, win([0, 1], [0.15, 1], [0.7, ZFULL], [1, ZFULL]), 'street, dolly through the lit window; the child notices everything');
  add('B1', l(1), cam([700, 1010], 1.0, [700, 1030], 1.22), 'angry at dinner: the circle reveals rust shards under father');
  add('B2', l(2), cam([610, 1190], 1.9, [610, 1190], 2.5), 'macro on the fork; it lands and red rings spread');
  add('B3', l(3), cam([400, 1000], 1.0, [380, 980], 1.3), "the 'I'm fine' slip peels to teal sadness");
  add('B4', l(4), cam([900, 1020], 1.1, [920, 1010], 1.25), 'the laugh and its late rings');
  add('B5a', l(5), cam([255, 1130], 1.0, [255, 1140], 1.15), "'and then someone told you': the giant hand starts down");
  add('B5b', l(6), cam([255, 1140], 1.15, [255, 1150], 1.5), "'too sensitive': the hand caps the lantern; the room goes flat");
  add('B6', l(7), cam([700, 1300], 1.2, [700, 950], 1.2), 'learning to look fine: mask on, growing up against the doorframe');
  add('B7', l(8), cam([540, 1050], 1.0, [500, 1000], 1.25), 'crying in the car, rain, the mask on the passenger side');
  add('B8', l(9), cam([540, 1000], 1.0, [800, 1050], 1.3), 'a tense room moves into you');
  add('B9', l(11), cam([560, 1250], 1.0, [560, 1200], 1.1), 'the weather of every place: coloured clouds land on the back');
  add('B10', l(12), cam([460, 1255], 1.6, [540, 1100], 1.0), 'attention: the cap lifts, the lantern relights, layers open into a rosette');
  add('B11', l(14), cam([540, 960], 1.0, [540, 960], 1.08), 'a manual of blank pages');
  add('B12', l(15), win([0, ZFULL], [0.18, ZFULL], [0.95, 1], [1, 1]), 'too loud inside; the camera backs out through the window to the street');
  add('B13', l(16), cam([560, 1100], 1.0, [560, 1100], 1.1), 'sitting alone until it passed (cut)');
  add('B14', l(17), cam([600, 1250], 1.0, [600, 1250], 1.15), 'sleeping it off');
  add('B15', l(18), cam([600, 1050], 1.0, [700, 960], 1.2), 'a song turned up: the record, the rings');
  add('B16', l(19), cam([540, 960], 1.0, [540, 960], 1.0), 'a street of windows: everyone found their own way (cut)');
  add('B17', l(20), win([0, 1], [0.45, 1], [0.8, ZFULL], [1, ZFULL]), 'the last window is empty; the warm circle comes to it');

  // ---------------- sound: paper, wood, air; one room. gong once, when the lantern relights ----------------
  for (let t = 0.9; t < l(1); t += 0.5) cue(t, 'tap', { gain: 0.22 });
  cue(w('angry', 1) + 0.2, 'swish', { gain: 0.4 });
  cue(w('down', 2), 'tap', { gain: 0.8 });
  cue(w('down', 2) + 0.05, 'woodblock', { gain: 0.35 });
  cue(w('fine', 3), 'snap', { gain: 0.5 });
  cue(w('knew', 3) + 0.15, 'swish', { gain: 0.5 });
  cue(w('laugh', 4), 'tap', { gain: 0.5 });
  cue(w('laugh', 4) + 0.5, 'swish', { gain: 0.45 });
  cue(w('told', 5) - 0.25, 'whoosh', { gain: 0.5 });
  cue(w('sensitive', 6) + 0.35, 'thud', { gain: 0.95 });
  cue(w('sensitive', 6) + 0.5, 'swish', { gain: 0.4 });
  cue(l(7) + 0.3, 'snap', { gain: 0.55 });
  for (let k = 0; k < 6; k++) cue(l(7) + 0.15 + k * 0.36, 'tap', { gain: 0.25 });
  for (const dt of [0.5, 1.7, 2.9, 4.1]) cue(l(8) + dt, 'swish', { gain: 0.18 });
  cue(w('moves', 10), 'thud', { gain: 0.7 });
  cue(w('moves', 10) + 0.2, 'whoosh', { gain: 0.5 });
  for (let i = 0; i < 3; i++) { cue(l(11) + (80 + 620 * i) / 380 - 0.7, 'swish', { gain: 0.4 }); cue(l(11) + (80 + 620 * i) / 380 + 0.35, 'thud', { gain: 0.45 }); }
  cue(tAtt, 'snap', { gain: 0.6 });
  cue(tAtt + 0.3, 'gong', { gain: 0.85 });
  for (let k = 0; k < 6; k++) cue(l(14) + 0.3 + k * 0.55, 'swish', { gain: 0.35 });
  cue(l(15) + 1.5, 'whoosh', { gain: 0.4 });
  cue(l(16), 'swish', { gain: 0.3 });
  cue(l(17), 'swish', { gain: 0.3 });
  for (let k = 0; k < 4; k++) cue(l(18) + k * 0.45, 'tap', { gain: 0.35 });
  for (let i = 0; i < 6; i++) cue(l(19) + 0.3 + i * 0.45, 'tap', { gain: 0.3 });
  cue(tCircle, 'swish', { gain: 0.35 });
  cue(tCircle + 2.0, 'snap', { gain: 0.55 });

  if (typeof location !== 'undefined' && location.search.includes('gallery')) {   // debug: one static shot, no camera move
    shots.length = 0; shots.push({ id: 'G', at: 0, camera: () => ({ x: 540, y: 960, zoom: 1 }), note: 'pose gallery', draw });
  }
  return { shots, cues, overlay };
}
