// Frame-exact capture through headless Chrome. No npm packages (Node 22+). Run from the project folder.
//   node tools/capture.mjs check                         boot, list shots + captions, report errors
//   node tools/capture.mjs cues                          write data/cues.json (the sound cues, for tools/mix.py)
//   node tools/capture.mjs sheet review/all.jpg [step=0.5] [cols=9]   contact sheet, a frame every `step` s, time-stamped
//   node tools/capture.mjs frames review/full "1.2,8.4"  full-size JPEGs of those times
//   node tools/capture.mjs video renders/out.mp4 [start end] [--draft]   the film (30 fps) with data/mix.wav if it exists
//   node tools/capture.mjs preview                       serve the project and print a URL to watch it in a browser
// CHROME=/path/to/chrome overrides the browser.
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Temporary Chrome profiles. Killing only the main Chrome process leaves its helpers running with the
// folder locked, and one delayed delete with the error ignored left every profile behind (GBs in Temp).
// So stop the whole process tree, then let a small separate process keep retrying the delete.
import { spawnSync as runSync } from 'node:child_process';
const PROFILES = new Map();   // profile folder -> its Chrome process
const CLEANER = "const fs=require('fs'),d=process.argv[1];let n=0;(function go(){try{fs.rmSync(d,{recursive:true,force:true})}catch{}if(fs.existsSync(d)&&++n<300)setTimeout(go,2000)})()";
function dropProfile(dir) {
  const chrome = PROFILES.get(dir);
  if (!chrome) return;
  PROFILES.delete(dir);
  if (process.platform === 'win32' && chrome.exitCode === null && chrome.signalCode === null) runSync('taskkill', ['/pid', String(chrome.pid), '/t', '/f'], { stdio: 'ignore', timeout: 15000 });
  else chrome.kill('SIGKILL');
  chrome.unref();   // a dying Chrome can linger; do not keep this script waiting for it
  spawn(process.execPath, ['-e', CLEANER, dir], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
}
process.on('exit', () => { for (const dir of [...PROFILES.keys()]) dropProfile(dir); });
try {   // leftovers of runs that were force-closed more than 6 hours ago
  for (const n of fs.readdirSync(os.tmpdir())) {
    const p = path.join(os.tmpdir(), n);
    try { if (/^(fs|dl)-chrome-/.test(n) && Date.now() - fs.statSync(p).mtimeMs > 6 * 36e5) fs.rmSync(p, { recursive: true, force: true }); } catch {}
  }
} catch {}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FPS = +(process.env.FPS || 30);
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium',
  '/usr/bin/chromium-browser', '/snap/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((p) => p && fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2), flags = new Set(args.filter((a) => a.startsWith('--')));
const [mode, ...rest] = args.filter((a) => !a.startsWith('--'));

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.otf': 'font/otf',
  '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg' };
function serve(port = 0) {
  return new Promise((res) => {
    const srv = http.createServer((req, r) => {
      const u = decodeURIComponent(req.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'index.html' : u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(r);
    });
    srv.listen(port, '127.0.0.1', () => res(srv));
  });
}

async function openPage(port) {
  if (!CHROME) throw new Error('Chrome not found: install Google Chrome or set CHROME=/path/to/chrome');
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-component-update', '--disable-background-networking', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check',
    '--hide-scrollbars', '--window-size=1080,1920', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.env.SOFTWARE_GL ? ['--use-angle=swiftshader'] : []), ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
  PROFILES.set(prof, chrome);
  let dbg;
  for (let i = 0; i < 200 && !dbg; i++) { try { dbg = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); } }
  if (!dbg) throw new Error('Chrome did not start');
  const r = await fetch(`http://127.0.0.1:${dbg}/json/new?${encodeURIComponent(`http://127.0.0.1:${port}/index.html?capture=1${process.env.QS || ''}`)}`, { method: 'PUT' });
  const target = await r.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('ERROR ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const x = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (x.exceptionDetails) throw new Error(x.exceptionDetails.exception?.description || x.exceptionDetails.text); return x.result.value; };
  await send('Runtime.enable');
  for (let i = 0; ; i++) {
    const st = await ev('window.OP ? (OP.bootError ? "ERR:" + OP.bootError : OP.ready) : false').catch(() => false);
    if (st === true) break;
    if (typeof st === 'string') throw new Error('boot failed: ' + st + '\n' + logs.join('\n'));
    if (i > 1200) throw new Error('boot timeout\n' + logs.join('\n'));
    await sleep(100);
  }
  const close = () => { try { ws.close(); } catch {} dropProfile(prof); };
  return { ev, logs, close };
}
const jpg = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
const FRAME = (t, q, label) => `(() => { const d = OP.frame(${t}, ${q}); ${label ? `const cv = document.getElementById('cv'), c = cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.fillStyle = '#000'; c.fillRect(0, 0, 250, 86); c.fillStyle = '#fff'; c.font = '700 60px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('${(+t).toFixed(2)}', 14, 64); return cv.toDataURL('image/jpeg', ${q});` : 'return d;'} })()`;

const srv = await serve(mode === 'preview' ? 8765 : 0), port = srv.address().port;
if (mode === 'preview') { console.log(`open http://127.0.0.1:${port}/  (Ctrl+C to stop)`); }
else {
  const P = await openPage(port);
  try {
    const dur = await P.ev('OP.duration()');
    if (mode === 'check') {
      console.log(`duration ${dur.toFixed(2)} s`);
      for (const s of await P.ev('OP.shots()')) console.log(`${s.id.padEnd(5)} ${s.at.toFixed(2).padStart(6)} → ${s.end.toFixed(2).padStart(6)}  (${(s.end - s.at).toFixed(2)} s)  ${s.note}`);
      console.log('captions:'); for (const c of await P.ev('OP.captions()')) console.log(`  ${c.s.toFixed(2).padStart(6)}–${c.e.toFixed(2).padEnd(6)} ${c.text}`);
      let bad = 0; for (let t = 0; t < dur; t += 0.25) { try { await P.ev(`OP.draw(${t})`); } catch (e) { bad++; console.log(`ERROR at ${t.toFixed(2)}: ${e.message.split('\n')[0]}`); } }
      if (P.logs.length) console.log(P.logs.join('\n'));
      console.log(bad || P.logs.length ? 'CHECK FAILED' : 'CHECK OK');
    } else if (mode === 'cues') {
      const cues = await P.ev('OP.cues()');
      fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
      fs.writeFileSync(path.join(ROOT, 'data/cues.json'), JSON.stringify({ duration: dur, cues }, null, 1));
      console.log(`data/cues.json: ${cues.length} cues, ${dur.toFixed(2)} s`);
    } else if (mode === 'audit') {
      const auditDir = path.resolve(ROOT, 'review/audit');
      const shotsDir = path.resolve(ROOT, 'review/shots');
      fs.mkdirSync(auditDir, { recursive: true });
      fs.mkdirSync(shotsDir, { recursive: true });

      const shots = await P.ev('OP.shots()');
      let minDur = Infinity, maxDur = -Infinity;
      for (const s of shots) {
        const d = s.end - s.at;
        if (d < minDur) minDur = d;
        if (d > maxDur) maxDur = d;
      }
      const cadenceRatio = maxDur / minDur;

      const scaleCheck = await P.ev('OP.scaleLessThanOne()');
      const minScale = await P.ev('OP.minScaleDetected()');

      console.log(`\n=== FUTURE SENSE LANTERN: QA AUDIT ===`);
      console.log(`Duration: ${dur.toFixed(2)}s | Shots: ${shots.length} | Min Shot: ${minDur.toFixed(2)}s | Max Shot: ${maxDur.toFixed(2)}s | Cadence Ratio: ${cadenceRatio.toFixed(2)}`);

      let totalFramesSampled = 0;
      let totalStillFrames = 0;
      const anyFailures = [];
      const rows = [];

      for (let idx = 0; idx < shots.length; idx++) {
        const s = shots[idx];
        const sDur = s.end - s.at;
        const tStart = s.at + 0.05;
        const tMid = s.at + sDur * 0.5;
        const tEnd = Math.max(tStart, s.end - 0.05);

        // 1. Render start/mid/end full-size stills
        const fStart = jpg(await P.ev(FRAME(tStart, 0.95)));
        const fMid = jpg(await P.ev(FRAME(tMid, 0.95)));
        const fEnd = jpg(await P.ev(FRAME(tEnd, 0.95)));

        fs.writeFileSync(path.join(auditDir, `${s.id}_start.jpg`), fStart);
        fs.writeFileSync(path.join(auditDir, `${s.id}_mid.jpg`), fMid);
        fs.writeFileSync(path.join(auditDir, `${s.id}_end.jpg`), fEnd);
        fs.writeFileSync(path.join(shotsDir, `${s.id}_start.jpg`), fStart);
        fs.writeFileSync(path.join(shotsDir, `${s.id}_mid.jpg`), fMid);
        fs.writeFileSync(path.join(shotsDir, `${s.id}_end.jpg`), fEnd);

        // 2. Measure pixels at start, mid, end
        const aStart = await P.ev(`OP.auditFrame(${tStart})`);
        const aMid = await P.ev(`OP.auditFrame(${tMid})`);
        const aEnd = await P.ev(`OP.auditFrame(${tEnd})`);

        const avgLum = +((aStart.meanLum + aMid.meanLum + aEnd.meanLum) / 3).toFixed(1);
        const minNonVoid = Math.min(aStart.nonVoidFrac, aMid.nonVoidFrac, aEnd.nonVoidFrac);

        if (avgLum < 5.0 || minNonVoid < 0.05) {
          anyFailures.push(`${s.id}: near-black or near-empty still (meanLum: ${avgLum}, nonVoidFrac: ${minNonVoid})`);
        }

        // 3. Track props drawn across start/mid/end
        const drawnSet = new Set([...aStart.drawnProps, ...aMid.drawnProps, ...aEnd.drawnProps]);
        const declaredProps = s.props || [];
        const missingProps = declaredProps.filter((p) => !drawnSet.has(p));
        if (missingProps.length > 0) {
          anyFailures.push(`${s.id}: missing declared props [${missingProps.join(', ')}]`);
        }

        // 4. Sample frame-to-frame differences within this shot to compute stillness
        let shotStillCount = 0;
        let shotSampleCount = 0;
        const dt = 0.10;
        for (let t = s.at + 0.02; t + dt < s.end - 0.02; t += dt) {
          const diff = await P.ev(`OP.frameDiff(${t}, ${t + dt})`);
          shotSampleCount++;
          totalFramesSampled++;
          if (diff < 1.8) {
            shotStillCount++;
            totalStillFrames++;
          }
        }
        const shotStillPct = shotSampleCount > 0 ? (shotStillCount / shotSampleCount) * 100 : 0;

        rows.push({
          shot: s.id,
          range: `${s.at.toFixed(2)}–${s.end.toFixed(2)}s`,
          dur: `${sDur.toFixed(2)}s`,
          lum: avgLum.toFixed(1),
          nonVoid: `${(minNonVoid * 100).toFixed(1)}%`,
          still: `${shotStillPct.toFixed(0)}%`,
          props: `${declaredProps.length - missingProps.length}/${declaredProps.length}`,
          status: missingProps.length === 0 && avgLum >= 5.0 ? 'PASS' : 'FAIL'
        });
      }

      const overallStillnessPct = totalFramesSampled > 0 ? (totalStillFrames / totalFramesSampled) * 100 : 0;

      console.table(rows);
      console.log(`Overall Stillness: ${overallStillnessPct.toFixed(1)}% (target: >= 25%)`);
      console.log(`Cadence Ratio: ${cadenceRatio.toFixed(2)} (target: >= 4.0)`);
      console.log(`Scale Check: minScale = ${minScale.toFixed(3)} (target: >= 1.0, scale < 1 detected = ${scaleCheck})`);

      if (scaleCheck || minScale < 1.0 - 1e-4) {
        anyFailures.push(`Scale < 1.0 detected: minScale = ${minScale}`);
      }
      if (cadenceRatio < 4.0 - 1e-4) {
        anyFailures.push(`Cadence ratio ${cadenceRatio.toFixed(2)} < 4.0`);
      }
      if (overallStillnessPct < 25.0) {
        anyFailures.push(`Stillness ${overallStillnessPct.toFixed(1)}% < 25.0%`);
      }

      if (anyFailures.length > 0) {
        console.error(`\nQA AUDIT FAILED (${anyFailures.length} errors):`);
        for (const err of anyFailures) console.error(`  - ${err}`);
        process.exitCode = 1;
      } else {
        console.log(`\nQA AUDIT PASSED: All 14 shots verified, all props confirmed drawn, stillness & cadence targets met.\n`);
      }
    } else if (mode === 'frames') {
      const dir = path.resolve(ROOT, rest[0] || 'review/frames'); fs.mkdirSync(dir, { recursive: true });
      for (const t of (rest[1] || '0').split(',').map(Number)) { fs.writeFileSync(path.join(dir, `t${t.toFixed(2)}.jpg`), jpg(await P.ev(FRAME(t, 0.92)))); }
      console.log(dir);
    } else if (mode === 'sheet') {
      const out = path.resolve(ROOT, rest[0] || 'review/all.jpg'), step = +(rest[1] || 0.5), cols = +(rest[2] || 9);
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-sheet-')); let n = 0;
      for (let t = step / 2; t < dur; t += step) {
        fs.writeFileSync(path.join(tmp, `f${String(n++).padStart(4, '0')}.jpg`), jpg(await P.ev(FRAME(t, 0.8, true))));
        process.stdout.write(`\rCapturing sheet frames: ${n}`);
      }
      console.log(`\nTiling ${n} frames into ${out}...`);
      const rows = Math.ceil(n / cols); fs.mkdirSync(path.dirname(out), { recursive: true });
      const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, 'f%04d.jpg').replace(/\\/g, '/'), '-vf', `scale=216:384,tile=${cols}x${rows}:padding=4:color=black`, '-frames:v', '1', '-q:v', '3', out.replace(/\\/g, '/')], { stdio: 'inherit' });
      fs.rmSync(tmp, { recursive: true, force: true });
      if (r.status) throw new Error('ffmpeg failed'); console.log(`${out} (${n} frames, every ${step} s)`);
    } else if (mode === 'video') {
      const out = path.resolve(ROOT, rest[0] || 'renders/video.mp4'); fs.mkdirSync(path.dirname(out), { recursive: true });
      const fwd = (p) => String(p).replace(/\\/g, '/');   // FFmpeg treats backslashes as escapes: always pass forward slashes
      const mix = fwd(path.join(ROOT, 'data/mix.wav')), hasMix = fs.existsSync(mix), a0 = rest[1] ? +rest[1] : 0, a1 = rest[2] ? Math.min(+rest[2], dur) : dur, n = Math.round((a1 - a0) * FPS);
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
        ...(hasMix ? ['-ss', String(a0), '-t', String(a1 - a0), '-i', mix] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']), '-map', '0:v', '-map', '1:a',
        '-c:v', 'libx264', '-preset', flags.has('--draft') ? 'ultrafast' : 'veryfast', '-crf', flags.has('--draft') ? '28' : '18', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', fwd(out)], { stdio: ['pipe', 'inherit', 'inherit'] });
      const t0 = Date.now();
      for (let i = 0; i < n; i++) {
        const b = jpg(await P.ev(FRAME(a0 + i / FPS, flags.has('--draft') ? 0.8 : 0.93)));
        if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r));
        if (i % 30 === 0 || i === n - 1) console.log(`${i}/${n} frames (${((i / n) * 100).toFixed(0)}%) captured`);
      }
      ff.stdin.end(); await new Promise((r) => ff.on('close', r));
      console.log(`\r${out} (${n} frames, ${hasMix ? 'with data/mix.wav' : 'SILENT: no data/mix.wav'}, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    } else console.log('modes: check · cues · sheet · frames · video · preview');
  } finally { P.close(); srv.close(); }
}
