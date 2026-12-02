// The Moon Illusion: shot list. Twelve staged beats (core/beats.js); the shots choose the operated camera.
// One disc survives every cut. All times come from L() / Le() / Wd().
import { keyframeCamera } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { makeWorld, M, Q } from './core/beats.js';

export function buildShots() {
  const shots = [];
  const cues = [];
  const { world, tI } = makeWorld();
  const cue = (t, type, opts = {}) => cues.push({ t: +Math.max(0, t).toFixed(3), type, ...opts });
  const draw = (lt, d, t) => world(t);
  const l = (i) => L(i), w = (word, line, wh = 's') => Wd(word, line, wh);

  // camera pivot p = [x, y] and zoom z, from -> to
  const cam = (p0, z0, p1, z1) => keyframeCamera({ from: { x: p0[0], y: p0[1], zoom: z0 }, to: { x: p1[0], y: p1[1], zoom: z1 } });
  const add = (id, at, camera, note) => shots.push({ id, at, camera, note, draw });

  const tp = w('head', 7) - 0.15;

  // ---- sound: paper, wood, air, one room. gong once, on "Same". ----
  cue(w('coin', 1) - 0.1, 'tap', { gain: 0.5 });               // coin held up
  cue(w('completely', 2, 'e') - 0.15, 'snap', { gain: 0.7 });  // moon snaps down behind the coin
  cue(l(3) + 0.3, 'whoosh', { gain: 0.5 });                    // time passes, moon climbs
  cue(w('same', 4), 'gong', { gain: 0.8 });                    // the epiphany
  cue(w('size', 4) + 0.15, 'tap', { gain: 0.6 });              // discs match
  cue(l(5) + 0.1, 'swish', { gain: 0.5 });                     // lens slides
  cue(l(6) + 0.05, 'thud', { gain: 0.7 });                     // X strike
  cue(l(6) + 0.25, 'thud', { gain: 0.6 });
  cue(tI, 'whoosh', { gain: 0.6 });                            // shutter closes
  cue(tI + 0.4, 'snap', { gain: 0.8 });                        // click
  cue(tI + 0.5, 'swish', { gain: 0.5 });                       // photos fly out
  cue(w('match', 6), 'tap', { gain: 0.55 });
  cue(tp, 'whoosh', { gain: 0.5 });                            // skull opens
  cue(tp + 0.4, 'woodblock', { gain: 0.5 });
  cue(w('trees', 8), 'woodblock', { gain: 0.55 });
  cue(w('rooftops', 8), 'woodblock', { gain: 0.55 });
  cue(w('compare', 8), 'tap', { gain: 0.5 });
  for (let i = 0; i < 4; i++) cue(l(9) + 0.2 + i * 0.3, 'thud', { gain: 0.35 });   // tape pieces falling away
  cue(l(10) + 0.5, 'tap', { gain: 0.5 });
  cue(l(10) + 1.0, 'woodblock', { gain: 0.45 });
  cue(l(10) + 1.6, 'woodblock', { gain: 0.45 });
  cue(l(11) + 0.4, 'swish', { gain: 0.45 });                   // chalkboard shrinks to the coin
  cue(w('again', 11), 'snap', { gain: 0.7 });                  // the illusion snaps back

  add('S00', 0, cam([700, 620], 1.0, [700, 620], 1.05), 'B0 awe: huge moon rising, small figure tipping its head back');
  add('S01', l(1), cam(M, 1.0, M, 1.06), "B1 testing: coin held up, one eye squints");
  add('S02', l(2), cam(M, 1.06, M, 1.1), 'B2 moon shrinks behind the coin, figure startled');
  add('S03', l(3), cam([540, 700], 1.0, [540, 640], 1.05), 'B3 hours pass: dotted arc, ghost moons');
  add('S04', l(4), cam(M, 1.0, M, 1.0), 'B4 REST: twin discs meet, caliper closes');
  add('S05', l(5), cam(M, 1.0, M, 1.06), 'B5 crowd blames the air; a lens slides over the moon');
  add('S06a', l(6), cam(M, 1.06, M, 1.1), 'B6a lens struck out');
  add('S06b', tI, cam(M, 1.0, M, 1.0), 'B6b shutter closes, two photos match');
  // pivot (270,827) at 2.6x lands the brain centre (374,827) exactly on Q (540,827) for the cut into B8
  add('S07', l(7), keyframeCamera([{ t: 0, x: 374, y: 827, zoom: 1 }, { t: 0.5, x: 374, y: 827, zoom: 1 }, { t: 1, x: 270, y: 827, zoom: 2.6 }]), 'B7 into the head: the disc is the eye, the skull opens on a brain');
  add('S08', l(8), cam(Q, 1.0, Q, 1.05), 'B8 inside the head the brain measures the moon against tiny trees and rooftops');
  add('S09', l(9), cam(Q, 1.08, Q, 1.0), 'B9 REST: the tape falls away, nothing to compare, calipers hunt');
  add('S10', l(10), cam([540, 780], 1.0, [540, 780], 1.05), 'B10 chalkboard disc, three scientists arguing');
  add('S11', l(11), cam(M, 1.0, M, 1.06), 'B11 back to the coin; the moon swells again (loop)');

  return { shots, cues };
}
