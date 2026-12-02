# Local preview server: static files with HTTP Range (so <video> can seek), plus a notes endpoint.
# Usage: python serve.py [ROOT] [PORT]   (default D:/cluade-animations 8800)
#   GET  any file under ROOT (Range supported)
#   POST /save-notes?file=<path under ROOT ending in .json, inside a notes/ folder>   body = JSON, written atomically
import http.server, os, sys, json, urllib.parse, re, threading
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'D:/cluade-animations'); PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8800
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
    def end_headers(s):
        s.send_header('Cache-Control', 'no-store'); s.send_header('Accept-Ranges', 'bytes'); super().end_headers()
    def do_GET(s):
        path = s.translate_path(urllib.parse.urlparse(s.path).path); rng = s.headers.get('Range')
        if not rng or not os.path.isfile(path): return super().do_GET()
        size = os.path.getsize(path); m = re.match(r'bytes=(\d*)-(\d*)', rng)
        a = int(m.group(1)) if m.group(1) else max(0, size - int(m.group(2))); b = int(m.group(2)) if m.group(1) and m.group(2) else size - 1
        b = min(b, size - 1)
        if a > b: s.send_response(416); s.send_header('Content-Range', f'bytes */{size}'); s.end_headers(); return
        s.send_response(206); s.send_header('Content-Type', s.guess_type(path)); s.send_header('Content-Range', f'bytes {a}-{b}/{size}')
        s.send_header('Content-Length', str(b - a + 1)); s.end_headers()
        with open(path, 'rb') as f:
            f.seek(a); left = b - a + 1
            try:
                while left > 0:
                    chunk = f.read(min(1 << 20, left))
                    if not chunk: break
                    s.wfile.write(chunk); left -= len(chunk)
            except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError): pass
    def do_POST(s):
        u = urllib.parse.urlparse(s.path); q = urllib.parse.parse_qs(u.query)
        if u.path != '/save-notes' or 'file' not in q: s.send_response(404); s.end_headers(); return
        rel = q['file'][0].lstrip('/'); full = os.path.abspath(os.path.join(ROOT, rel))
        if not full.startswith(ROOT) or not full.endswith('.json') or os.sep + 'notes' + os.sep not in full:
            s.send_response(403); s.end_headers(); return
        body = s.rfile.read(int(s.headers.get('Content-Length', 0)))
        try: json.loads(body)
        except Exception: s.send_response(400); s.end_headers(); return
        os.makedirs(os.path.dirname(full), exist_ok=True); tmp = full + '.tmp'
        open(tmp, 'wb').write(body); os.replace(tmp, full)
        s.send_response(200); s.send_header('Content-Type', 'application/json'); s.end_headers(); s.wfile.write(b'{"ok":true}')
H.extensions_map.update({'.js': 'text/javascript', '.mjs': 'text/javascript', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.json': 'application/json'})
srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H)
print(f'preview server on http://127.0.0.1:{PORT}/  (root {ROOT})', flush=True); srv.serve_forever()
