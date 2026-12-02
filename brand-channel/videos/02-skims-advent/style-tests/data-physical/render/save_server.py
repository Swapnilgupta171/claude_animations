# Serves the test folder and saves POSTed frames; exits when the last frame arrives (or after 60 min).
import http.server, os, sys, threading, urllib.parse
ROOT, PORT = sys.argv[1], int(sys.argv[2]); OUT = os.path.join(ROOT, 'render', 'frames')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
    def do_POST(s):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(s.path).query); i, n = int(q['i'][0]), int(q['n'][0])
        data = s.rfile.read(int(s.headers['Content-Length']))
        open(os.path.join(OUT, 'f_%04d.jpg' % i), 'wb').write(data)
        s.send_response(200); s.end_headers()
        if i % 30 == 0 or i == n - 1: print('frame', i + 1, 'of', n, flush=True)
        if i == n - 1: threading.Thread(target=srv.shutdown).start()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H)
threading.Timer(3600, srv.shutdown).start()
srv.serve_forever(); print('server done', flush=True); os._exit(0)
