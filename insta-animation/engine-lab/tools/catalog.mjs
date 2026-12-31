// Writes catalog.json (every scene, beat, camera, transition, preset, mood, palette) from the engine code.
//   node tools/catalog.mjs
// Also records, per scene, which state keys it actually DRAWS ("reads") and, per beat, which keys it sets ("beat_keys"),
// so lint.py can warn when a start value or a beat would have no visible effect in a scene (e.g. halo in a café).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENG = path.join(HERE, '..', 'engine');
const { catalog } = await import(pathToFileURL(path.join(ENG, 'spec.js')));
const { EFFECTS } = await import(pathToFileURL(path.join(ENG, 'beats.js')));
const c = catalog();

// keys every scene gets through the shared accessors in spec.js (only if the scene calls them)
const LOOK_KEYS = ['eyes', 'blink', 'sad', 'tear', 'sob', 'laugh', 'smile', 'blush', 'wind', 'tilt'];   // S.look / S.pose  → person()
const CLOUD_KEYS = ['away', 'stack', 'cloud', 'rain', 'clight'];                         // S.clouds
const BODY_KEYS = ['fwd', 'lean', 'dy', 'grow', 'turn', 'slide'];                        // S.body (kit 3 bodies that move)
// scenes_mirror.js (2026-12-22) is scanned too; its v(S,'x') / who() / kid() / sit() helpers stand for S.v / S.look+clouds+body
const src = fs.readFileSync(path.join(ENG, 'scenes.js'), 'utf8') + '\n' + fs.readFileSync(path.join(ENG, 'scenes_mirror.js'), 'utf8');
const heads = [...src.matchAll(/^  (\w+): \{\s*$/gm)];
heads.forEach((m, i) => {
  const name = m[1]; if (!c.scenes[name]) return;
  const block = src.slice(m.index, i + 1 < heads.length ? heads[i + 1].index : src.length).split('// MIRROR SCENES')[0];
  const keys = new Set([...block.matchAll(/S\.v\(\s*[^,()]+,\s*'(\w+)'/g)].map((x) => x[1]));
  for (const x of block.matchAll(/\bv\(S,\s*'(\w+)'/g)) keys.add(x[1]);
  if (/\b(who|kid|sit)\(S/.test(block)) [...LOOK_KEYS, ...CLOUD_KEYS, ...BODY_KEYS, 'light', 'scar', 'heal', 'in', 'halo'].forEach((k) => keys.add(k));
  if (/S\.(look|pose)\(/.test(block)) LOOK_KEYS.forEach((k) => keys.add(k));
  if (/S\.clouds\(/.test(block)) CLOUD_KEYS.forEach((k) => keys.add(k));
  if (/S\.body\(/.test(block)) BODY_KEYS.forEach((k) => keys.add(k));
  keys.add('ease');   // "ease_all" is read by the shared people/cloud code
  c.scenes[name].reads = [...keys].sort();
});
c.beat_keys = Object.fromEntries(Object.entries(EFFECTS).map(([k, e]) => [k, (e.set || []).map((s) => s[0])]));
fs.writeFileSync(path.join(HERE, '..', 'catalog.json'), JSON.stringify(c, null, 1));
console.log(`catalog.json: ${Object.keys(c.scenes).length} scenes, ${Object.keys(c.actor_beats).length + Object.keys(c.scene_beats).length} beats, ${c.cameras.length} cameras`);
