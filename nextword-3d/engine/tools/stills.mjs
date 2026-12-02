// Render chosen frames of a video in ONE browser session (bundle once).  node tools/stills.mjs <VIDEO> <out dir> t1,t2,... [Preview|Video]
// times in seconds; writes <out>/t<sec>.png  (the corrector and the director review use this)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const [video, out, list, comp = 'Preview'] = process.argv.slice(2);
process.env.VIDEO = video; fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve('src/videos', video)}}})});
const browser = await openBrowser('chrome', {chromiumOptions: {gl: 'angle'}});
const composition = await selectComposition({serveUrl, id: comp, puppeteerInstance: browser});
for (const s of list.split(',').map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * 30)), t0 = Date.now();
  await renderStill({serveUrl, composition, frame, output: path.join(out, `t${s.toFixed(2)}.png`), puppeteerInstance: browser, chromiumOptions: {gl: 'angle'}});
  console.log(`t=${s}s frame ${frame} ${(Date.now() - t0) / 1000}s`);
}
await browser.close({silent: true});
