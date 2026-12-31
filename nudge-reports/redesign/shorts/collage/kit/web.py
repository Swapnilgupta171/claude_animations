"""A small local file server that only lives while a check or render runs (127.0.0.1, random port)."""
import threading,functools;from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
class H(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a):pass
class S(ThreadingHTTPServer):
    request_queue_size=256;daemon_threads=True
    def handle_error(self,*a):pass
def start():
    s=S(('127.0.0.1',0),functools.partial(H,directory='D:/cluade-animations'));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_address[1]
