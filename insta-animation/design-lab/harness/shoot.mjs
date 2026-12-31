// Design lab shooter: renders a plate module through headless Chrome (no npm packages, Node 22+).
// Run from design-lab/:
//   node harness/shoot.mjs <plate.js> check                        draw every 0.25 s of meta.dur, report errors
//   node harness/shoot.mjs <plate.js> stills <outdir> [t1,t2,..]   1080x1920 JPEGs (default: meta.times) -> <outdir>/<name>_t<t>.jpg
//   node harness/shoot.mjs <plate.js> clip <out.mp4> [start end]   draft clip, 30 fps (FPS=24 env to go faster), silent
// Add --nocap to hide the sample caption card. <plate.js> is a path inside design-lab, e.g. d1-faces/plates/front.js
import { spawn } from 'node:child_process';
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
const args = process.argv.slice(2), flags = new Set(args.filter((a) => a.startsWith('--'))), pos = args.filter((a) => !a.startsWith('--'));
const [plateArg, mode, ...rest] = pos;
if (!plateArg || !mode) { console.error('usage: node harness/shoot.mjs <plate.js> check|stills|clip ...'); process.exit(2); }
const plateAbs = path.resolve(plateArg);
if (!plateAbs.startsWith(ROOT) || !fs.existsSync(plateAbs)) { console.error('plate must be a file inside design-lab: ' + plateAbs); process.exit(2); }
const plateUrl = '/' + path.relative(ROOT, plateAbs).split(path.sep).join('/');
const name = path.basename(plateAbs, '.js');
const FPS = +(process.env.FPS || 30);
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };

const srv = await new Promise((res) => {
  const s = http.createServer((req, r) => {
    const u = decodeURIComponent(req.url.split('?')[0]), f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(r);
  });
  s.listen(0, '127.0.0.1', () => res(s));
});
const port = srv.address().port;
// C: was full on 2026-12-19: keep Chrome's profile and temp files on D:, inside design-lab/.chrome-tmp
const TMP = path.join(ROOT, '.chrome-tmp'); fs.mkdirSync(TMP, { recursive: true });
const prof = fs.mkdtempSync(path.join(TMP, 'dl-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-component-update', '--disable-background-networking', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--window-size=1080,1920', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore', env: { ...process.env, TEMP: TMP, TMP: TMP } });
const kill = () => { dropProfile(prof); srv.close(); };
const hard = setTimeout(() => { console.error('TIMEOUT: shooter ran over 20 min'); kill(); process.exit(1); }, 20 * 60 * 1000);
try {
  PROFILES.set(prof, chrome);
  let dbg;
  for (let i = 0; i < 200 && !dbg; i++) { try { dbg = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); } }
  if (!dbg) throw new Error('Chrome did not start');
  const qs = `plate=${encodeURIComponent(plateUrl)}&capture=1${flags.has('--nocap') ? '&nocap=1' : ''}`;
  const target = await (await fetch(`http://127.0.0.1:${dbg}/json/new?${encodeURIComponent(`http://127.0.0.1:${port}/harness/plate.html?${qs}`)}`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('ERROR ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; const tm = setTimeout(() => { pend.delete(i); rej(new Error('Chrome timeout on ' + method)); }, 120000); pend.set(i, { res: (v) => { clearTimeout(tm); res(v); }, rej: (e) => { clearTimeout(tm); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const x = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (x.exceptionDetails) throw new Error(x.exceptionDetails.exception?.description || x.exceptionDetails.text); return x.result.value; };
  await send('Runtime.enable');
  for (let i = 0; ; i++) {
    const st = await ev('window.PL ? (PL.bootError ? "ERR:" + PL.bootError : PL.ready) : false').catch(() => false);
    if (st === true) break;
    if (typeof st === 'string') throw new Error('boot failed: ' + st + '\n' + logs.join('\n'));
    if (i > 600) throw new Error('boot timeout\n' + logs.join('\n'));
    await sleep(100);
  }
  const meta = await ev('({ dur: PL.meta.dur, times: PL.meta.times, title: PL.meta.title })');
  const buf = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
  if (mode === 'check') {
    let bad = 0;
    for (let t = 0; t < meta.dur; t += 0.25) { try { await ev(`PL.draw(${t})`); } catch (e) { bad++; console.log(`ERROR at ${t.toFixed(2)}: ${e.message.split('\n')[0]}`); } }
    if (logs.length) console.log(logs.join('\n'));
    console.log(`${name} (${meta.title || ''}) dur ${meta.dur}s: ${bad || logs.length ? 'CHECK FAILED' : 'CHECK OK'}`);
  } else if (mode === 'stills') {
    const dir = path.resolve(rest[0] || 'review'); fs.mkdirSync(dir, { recursive: true });
    const times = rest[1] ? rest[1].split(',').map(Number) : meta.times;
    for (const t of times) { const f = path.join(dir, `${name}_t${t.toFixed(2)}.jpg`); fs.writeFileSync(f, buf(await ev(`PL.frame(${t}, 0.92)`))); console.log(f); }
    if (logs.length) console.log(logs.join('\n'));
  } else if (mode === 'clip') {
    const out = path.resolve(rest[0] || `review/${name}.mp4`); fs.mkdirSync(path.dirname(out), { recursive: true });
    const a = +(rest[1] ?? 0), b = +(rest[2] ?? meta.dur), n = Math.round((b - a) * FPS);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'fast', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) { const d = await ev(`PL.frame(${a + i / FPS}, 0.88)`); if (!ff.stdin.write(buf(d))) await new Promise((r) => ff.stdin.once('drain', r)); if (i % 60 === 0) process.stdout.write(`\r${i}/${n}`); }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    console.log(`\r${out} (${n} frames)`); if (logs.length) console.log(logs.join('\n'));
  } else console.log('modes: check · stills · clip');
} catch (e) { console.error(e.message); process.exitCode = 1; }
finally { clearTimeout(hard); kill(); }
