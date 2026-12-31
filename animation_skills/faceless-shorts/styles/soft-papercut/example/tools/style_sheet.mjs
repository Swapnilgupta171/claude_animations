// Render a sheet page (drawn by the style's own kit) to a PNG.  node tools/style_sheet.mjs [sheet.html] [../style-sheet.png]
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
const PAGE = process.argv[2] || 'sheet.html', OUTF = process.argv[3] || '../style-sheet.png';
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((p) => p && fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.otf': 'font/otf',
  '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg' };

function serve(port = 0) {
  return new Promise((res) => {
    const srv = http.createServer((req, r) => {
      const u = decodeURIComponent(req.url.split('?')[0]), f = path.join(ROOT, u === '/' ? PAGE : u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(r);
    });
    srv.listen(port, '127.0.0.1', () => res(srv));
  });
}

async function capture() {
  const srv = await serve(0);
  const port = srv.address().port;
  console.log(`Server listening on port ${port}`);

  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-chrome-ss-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-component-update', '--disable-background-networking', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check',
    '--hide-scrollbars', '--window-size=2400,2000', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });

  PROFILES.set(prof, chrome);
  let dbg;
  for (let i = 0; i < 200 && !dbg; i++) {
    try { dbg = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); }
  }
  if (!dbg) throw new Error('Chrome did not start');

  const r = await fetch(`http://127.0.0.1:${dbg}/json/new?${encodeURIComponent(`http://127.0.0.1:${port}/${PAGE}`)}`, { method: 'PUT' });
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
    const ready = await ev('window.__READY').catch(() => false);
    if (ready === true) break;
    if (i > 100) throw new Error('Timeout waiting for window.__READY: ' + logs.join('\n'));
    await sleep(100);
  }

  // Get data URL of the canvas
  const dataUrl = await ev("document.getElementById('cv').toDataURL('image/png')");
  const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
  const outPath = path.resolve(ROOT, OUTF);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  console.log(`Successfully saved style sheet to ${outPath} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);

  try { ws.close(); } catch {}
  dropProfile(prof);
  srv.close();
}

capture().catch((err) => {
  console.error(err);
  process.exit(1);
});

