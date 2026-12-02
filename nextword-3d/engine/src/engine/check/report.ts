// NUMBERS REPORT: pacing + camera-motion statistics straight from the camera (no rendering), compared with the reference.
//   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/report.ts      (PowerShell: $env:VIDEO='S28' is NOT needed, the tsconfig picks the story)
// Writes ..\review\<id>_report.json (id = the folder name in the --tsconfig path, or $VIDEO).
import fs from 'fs';
import path from 'path';
import {camAt, EDITS, TAKE_SPANS, TOTAL} from '../camera/camera';

const FPS = 30;
const id = process.env.VIDEO || ((process.env.TSX_TSCONFIG_PATH || process.argv.join(' ') + ' ' + process.execArgv.join(' ')).match(/videos[\/]+([^\/\s]+)[\/]+tsconfig/)?.[1]) || 'story';
const dur = TOTAL / FPS;
const takes = TAKE_SPANS.length;
const cuts = EDITS.filter((e) => e.kind === 'cut').length;
const dissolves = EDITS.filter((e) => e.kind === 'dissolve').length;
const editFrames = new Set(EDITS.map((e) => Math.round(e.t * FPS)));

// speed per frame, % of frame width per second (roughly)
const speeds: number[] = [];
let prev = camAt(0);
for (let f = 1; f < TOTAL; f++) {
  const c = camAt(f / FPS);
  if (!editFrames.has(f)) {
    const dist = Math.max(0.3, c.p.distanceTo(c.anchor));
    speeds.push((c.p.distanceTo(prev.p) / dist + Math.abs(c.fov - prev.fov) / c.fov) * FPS * 100);
  }
  prev = c;
}
const n = speeds.length || 1;
const pct = (fn: (s: number) => boolean) => (100 * speeds.filter(fn).length) / n;
const moving = pct((s) => s > 10), drifting = pct((s) => s > 2), frozen = pct((s) => s < 0.5);
let run = 0, longest = 0;
for (const s of speeds) { run = s < 0.5 ? run + 1 : 0; longest = Math.max(longest, run); }

const r = (x: number, d = 1) => +x.toFixed(d);
const rep = {id, duration_s: r(dur, 2), takes, hard_cuts: cuts, hard_cuts_per_min: r(cuts / (dur / 60), 2), dissolves,
  avg_take_s: r(dur / takes, 2), moving_pct: r(moving), drifting_pct: r(drifting), frozen_pct: r(frozen), longest_freeze_s: r(longest / FPS, 2)};
const ref: Record<string, number> = {hard_cuts_per_min: 0.9, avg_take_s: 4.2, moving_pct: 77, drifting_pct: 97};

const rows: [string, string, string][] = [
  ['duration (s)', String(rep.duration_s), ''], ['takes', String(takes), ''], ['hard cuts', String(cuts), ''], ['dissolves', String(dissolves), ''],
  ['hard cuts / min', String(rep.hard_cuts_per_min), String(ref.hard_cuts_per_min)], ['avg take (s)', String(rep.avg_take_s), String(ref.avg_take_s)],
  ['moving >10 %/s (% frames)', String(rep.moving_pct), String(ref.moving_pct)], ['drifting >2 %/s (% frames)', String(rep.drifting_pct), String(ref.drifting_pct)],
  ['frozen <0.5 %/s (% frames)', String(rep.frozen_pct), ''], ['longest freeze (s)', String(rep.longest_freeze_s), ''],
];
console.log(`NUMBERS REPORT  ${id}`);
console.log('metric'.padEnd(30) + 'this'.padStart(9) + 'reference'.padStart(11));
for (const [a, b, c] of rows) console.log(a.padEnd(30) + b.padStart(9) + c.padStart(11));

const dir = path.resolve(process.cwd(), '..', 'review');
fs.mkdirSync(dir, {recursive: true});
fs.writeFileSync(path.join(dir, `${id}_report.json`), JSON.stringify({...rep, reference: ref}, null, 2));
console.log(`-> ${path.join(dir, id + '_report.json')}`);
