"""Preview Desk server: http://127.0.0.1:8777 (this computer only). Standard library only.

Production folders are read-only here. Everything the desk writes goes into preview-desk/data/.
"""
from __future__ import annotations

import http.server
import json
import re
import shutil
import subprocess
import threading
import webbrowser
import time
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

from . import adapters, live, notes

HOME = notes.HOME
DATA = notes.DATA
WEB = HOME / "web"
CACHE = DATA / "cache"
PORT = 8777
SCIPY_PY = Path("D:/faceless-shorts-home/venv/Scripts/python.exe")
CACHE_MAX = 600 * 2 ** 20          # D: is nearly full, so old sound layers are cleared above this
MIME = {".js": "text/javascript", ".mjs": "text/javascript", ".wav": "audio/wav", ".flac": "audio/flac", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".webm": "video/webm",
        ".json": "application/json", ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".ttf": "font/ttf", ".otf": "font/otf", ".woff2": "font/woff2",
        ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}
# The only production folders a browser can read through the desk, and only the file types above (never .env, .py or notes).
OPEN = {"/media/ws/": (adapters.WS, ("insta-animation/projects/", "nudge-reports/redesign/shorts/")),
        "/media/yt/": (adapters.YT, ("videos/", "assets/")),
        "/videos/": (adapters.YT / "videos", ("",)), "/engine-casefile/": (adapters.YT / "engine-casefile", ("",)), "/assets/": (adapters.YT / "assets", ("",))}


# ------------------------------------------------------------------ sound layers, one job at a time
class Stems:
    def __init__(self):
        self.lock, self.wake = threading.Lock(), threading.Event()
        self.want, self.busy, self.errors = None, None, {}
        threading.Thread(target=self.loop, daemon=True).start()

    @staticmethod
    def stamp(p):
        s = p["stems"]
        d = Path(p["dir"])
        files = [s.get("mixer"), s.get("plan"), p.get("voice_wav"), d / "script.json", d / "data/cues.json", d / "cues.json", d / "short.json", d / "acting.py", d / "tmp/bed.wav", notes.HOME / "desk/stems.py"]
        return "|".join(str(int(Path(f).stat().st_mtime)) for f in files if f and Path(f).exists())

    def folder(self, key):
        return CACHE / "stems" / notes.slug(key)

    def state(self, p, start=False):
        if not p.get("stems"):
            return {"state": "none"}
        key, stamp = p["key"], self.stamp(p)
        f = self.folder(key) / "stems.json"
        done = adapters.read_json(f)
        if done and done.get("stamp") == stamp:
            f.touch()
            v = int(f.with_name(next(iter(done["files"].values()))).stat().st_mtime)
            return {"state": "ready", **done, "files": {k: f"/cache/stems/{notes.slug(key)}/{n}?v={v}" for k, n in done["files"].items()}}
        if self.errors.get(key, (None,))[0] == stamp and not start:
            return {"state": "error", "error": self.errors[key][1]}
        with self.lock:
            if start and self.busy != key:
                self.errors.pop(key, None)
                self.want = (p, stamp)
                self.wake.set()
            waiting = self.busy == key or (self.want and self.want[0]["key"] == key)
        return {"state": "working" if waiting else "missing"}

    def loop(self):
        while True:
            self.wake.wait()
            with self.lock:
                job, self.want = self.want, None
                self.busy = job[0]["key"] if job else None
                self.wake.clear()
            if job:
                try:
                    self.build(*job)
                except Exception as e:
                    self.errors[job[0]["key"]] = (job[1], str(e)[-400:])
                self.busy = None

    def build(self, p, stamp):
        out = self.folder(p["key"])
        out.mkdir(parents=True, exist_ok=True)
        (out / "stems.json").unlink(missing_ok=True)
        (out / "job.json").write_text(json.dumps({**p["stems"], "dir": p["dir"], "out": str(out), "mix": p.get("mix_wav"), "stamp": stamp}), encoding="utf-8")
        r = subprocess.run([str(SCIPY_PY), "-B", str(HOME / "desk/stems.py"), str(out / "job.json")], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600,
                           creationflags=subprocess.BELOW_NORMAL_PRIORITY_CLASS)
        if r.returncode:
            raise RuntimeError((r.stderr or "failed").strip().splitlines()[-1])
        size = lambda d: sum(f.stat().st_size for f in d.iterdir() if f.is_file())
        dirs = sorted((d for d in out.parent.iterdir() if d.is_dir() and (d / "stems.json").exists()), key=lambda d: -(d / "stems.json").stat().st_mtime)
        total = 0
        for d in dirs:
            total += size(d)
            if total > CACHE_MAX and d != out:
                shutil.rmtree(d, ignore_errors=True)


stems = Stems()
posters = threading.Semaphore(2)
_probe, _lib = {}, {"t": 0, "v": None}


def has_sound(path, mtime):
    k = (path, mtime)
    if k not in _probe:
        r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", path], capture_output=True, text=True, timeout=20)
        _probe[k] = bool(r.stdout.strip())
    return _probe[k]


def get_project(key):
    p = adapters.project(key)
    if not p:
        raise KeyError(f"There is no video called {key}.")
    return p


def library():
    if time.time() - _lib["t"] > 20:
        _lib.update(v=adapters.library(), t=time.time())
    c = notes.counts()
    return [{**p, "notes": c.get(p["key"])} for p in _lib["v"]]


def project_view(key):
    p = get_project(key)
    for v in p["videos"]:
        v["sound"] = has_sound(v["path"], v["mtime"])
    doc = notes.load(key)
    folder = DATA / "handover" / notes.slug(key)
    for r in reversed(doc["rounds"]):
        f = folder / r["before"] if r.get("before") else None
        if f and f.exists():
            p["before"] = {"id": f.name, "label": f"Before round {r['round']}", "url": f"/handover/{notes.slug(key)}/{f.name}?v={int(f.stat().st_mtime)}", "mtime": f.stat().st_mtime, "sound": True,
                           "bytes": f.stat().st_size}
            break
    p["voice_url"] = adapters.media_url(p["voice_wav"]) if p.get("voice_wav") and Path(p["voice_wav"]).exists() else None
    p["mix_url"] = adapters.media_url(p["mix_wav"]) if p.get("mix_wav") and Path(p["mix_wav"]).exists() else None
    p["stems_state"] = stems.state(p)
    p["notes"] = doc
    return p


class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    # ---- answers
    def body(self, data, mime="application/json", code=200, cache="no-store"):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", cache)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def json(self, value, code=200):
        self.body(json.dumps(value, ensure_ascii=False).encode(), code=code)

    def file(self, path, cache="no-cache"):
        path = Path(path)
        mime = MIME.get(path.suffix.lower())
        if not mime or not path.is_file():
            return self.json({"error": "not found"}, 404)
        size = path.stat().st_size
        a, b, code = 0, size - 1, 200
        m = re.match(r"bytes=(\d*)-(\d*)$", self.headers.get("Range") or "")
        if m and (m[1] or m[2]):
            a, b = (int(m[1]), min(int(m[2]), size - 1) if m[2] else size - 1) if m[1] else (max(0, size - int(m[2])), size - 1)
            if a > b:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                return self.end_headers()
            code = 206
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(b - a + 1))
        self.send_header("Cache-Control", cache)
        if code == 206:
            self.send_header("Content-Range", f"bytes {a}-{b}/{size}")
        self.end_headers()
        if self.command == "HEAD":
            return
        with path.open("rb") as f:
            f.seek(a)
            left = b - a + 1
            while left > 0:
                chunk = f.read(min(1 << 20, left))
                if not chunk:
                    break
                self.wfile.write(chunk)
                left -= len(chunk)

    @staticmethod
    def inside(root, rel):
        p = (Path(root) / rel).resolve()
        return p if p.is_relative_to(Path(root).resolve()) else None

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except (ConnectionError, TimeoutError):
            self.close_connection = True

    # ---- requests
    def local(self):
        """Only pages opened from this computer's own address may talk to the desk (stops other websites from reaching it)."""
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0]
        return host in ("127.0.0.1", "localhost")

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        if not self.local():
            return self.json({"error": "local only"}, 403)
        u = urlparse(self.path)
        path, q = unquote(u.path), {k: v[0] for k, v in parse_qs(u.query).items()}
        try:
            return self.route(path, q)
        except KeyError as e:
            self.json({"error": str(e.args[0])}, 404)
        except ConnectionError:
            raise
        except Exception as e:
            self.json({"error": f"{type(e).__name__}: {e}"}, 500)

    def route(self, path, q):
        if path == "/":
            return self.file(WEB / "index.html")
        if path.startswith("/ui/"):
            f = self.inside(WEB, path[4:])
            return self.file(f) if f else self.json({"error": "not found"}, 404)
        if path == "/api/library":
            return self.json(library())
        if path == "/api/project":
            return self.json(project_view(q["key"]))
        if path == "/api/notes":
            return self.json(notes.load(q["key"]))
        if path == "/api/stems":
            return self.json(stems.state(get_project(q["key"])))
        if path == "/poster":
            return self.poster(q["key"])
        for prefix in ("cache", "handover", "shots"):
            if path.startswith(f"/{prefix}/"):
                f = self.inside(DATA / prefix, path[len(prefix) + 2:])
                return self.file(f) if f else self.json({"error": "not found"}, 404)
        if path.startswith("/live/fs/"):
            return self.live_fs(path[9:])
        for prefix, (root, allowed) in OPEN.items():
            if path.startswith(prefix):
                rel = path[len(prefix):]
                f = self.inside(root, rel)
                if not f or not any(f.is_relative_to((root / a).resolve()) for a in allowed):
                    return self.json({"error": "not found"}, 404)
                if q.get("desk") and f.is_file():
                    fn = {"short": live.nw_short, "long": live.nw_long, "wall": live.nr_wall}[q["desk"]]
                    return self.body(fn(f.read_text(encoding="utf-8")).encode(), MIME[".html"])
                return self.file(f)
        self.json({"error": "not found"}, 404)

    def live_fs(self, rest):
        name, _, rel = rest.partition("/")
        folder = self.inside(adapters.FS_PROJECTS, name)
        if not folder or not name or not folder.is_dir():
            raise KeyError("no such project")
        base = "/live/fs/" + name
        if not rel.startswith("engine/"):
            if rel not in ("script.json", "scenes.json") and not rel.startswith("data/"):
                raise KeyError("not found")
            return self.file(self.inside(folder, rel) or "", "no-store")
        engine = adapters.fs_engine(folder) / "engine"
        f = self.inside(engine, rel[7:])
        if f and f.suffix == ".js" and f.is_file():
            src = live.fs_paths(f.read_text(encoding="utf-8"), base)
            if rel == "engine/main.js":
                src = live.fs_main(src, base)
            return self.body(src.encode(), MIME[".js"])
        if rel == "engine/index.html":
            return self.body(live.fs_index(f.read_text(encoding="utf-8")).encode(), MIME[".html"])
        return self.file(f or "")

    def poster(self, key):
        p = next((b(False) for k, b in adapters.sources() if k == key), None)
        if not p or not p["videos"]:
            raise KeyError("no picture")
        v = p["videos"][0]
        out = CACHE / "posters" / f"{notes.slug(key)}_{int(v['mtime'])}.jpg"
        if not out.exists():
            out.parent.mkdir(parents=True, exist_ok=True)
            with posters:
                if not out.exists():
                    for old in out.parent.glob(f"{notes.slug(key)}_*.jpg"):
                        old.unlink(missing_ok=True)
                    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", v["path"], "-frames:v", "1", "-vf", "scale=120:-2", "-q:v", "5", str(out)], timeout=40,
                                   creationflags=subprocess.BELOW_NORMAL_PRIORITY_CLASS)
        self.file(out, "max-age=86400")

    def do_POST(self):
        size = int(self.headers.get("Content-Length") or 0)
        if not self.local() or self.headers.get("X-Desk") != "1" or size > 12 * 2 ** 20:   # the header cannot be sent by another website
            self.close_connection = True
            return self.json({"error": "refused"}, 403)
        raw = self.rfile.read(size)
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        try:
            key = q["key"]
            if u.path == "/api/shot":
                if raw[:3] != b"\xff\xd8\xff":
                    raise ValueError("not a jpeg")
                name = f"{time.strftime('%Y%m%d-%H%M%S')}-{time.time_ns() % 10**6:06d}.jpg"
                f = notes.shot_path(key, name)
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_bytes(raw)
                return self.json({"shot": name})
            if u.path == "/api/stems":
                return self.json(stems.state(get_project(key), start=True))
            if u.path == "/api/send":
                return self.json(notes.send(get_project(key)))
            if u.path == "/api/notes":
                b = json.loads(raw)
                get_project(key)
                if b["op"] == "create":
                    notes.create(key, b["note"])
                elif b["op"] == "update":
                    notes.update(key, b["n"], b["note"])
                elif b["op"] == "delete":
                    notes.delete(key, b["n"])
                return self.json(notes.load(key))
            self.json({"error": "not found"}, 404)
        except KeyError as e:
            self.json({"error": str(e.args[0])}, 404)
        except ValueError as e:
            self.json({"error": str(e)}, 400)
        except ConnectionError:
            raise
        except Exception as e:
            self.json({"error": f"{type(e).__name__}: {e}"}, 500)


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False


def run(port=PORT, browser=False):
    url = f"http://127.0.0.1:{port}/"
    for d in ("notes", "shots", "handover", "cache"):
        (DATA / d).mkdir(parents=True, exist_ok=True)
    try:
        srv = Server(("127.0.0.1", port), Handler)
    except OSError:
        print(f"Preview Desk is already running: {url}")
        return webbrowser.open(url) if browser else None
    print(f"Preview Desk: {url}\nKeep this window open while you use it.", flush=True)
    if browser:
        webbrowser.open(url)
    srv.serve_forever()
