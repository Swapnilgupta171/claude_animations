"""Poster frames: GET /media/<id>/poster. ffmpeg is never started: `run` and `which` are fakes."""
import os
import subprocess

import pytest

from app import posters, server
from tests.conftest import NOW, make_item


FRAME = bytes([255, 216]) + b"JPEGFRAME"


class FakeFF:
    """Stands in for subprocess.run: writes a small JPEG to the output path (the last argument)."""

    def __init__(self, ok=True, timeout=False):
        self.calls = []
        self.ok = ok
        self.timeout = timeout

    def __call__(self, args, **kw):
        self.calls.append((args, kw))
        if self.timeout:
            raise subprocess.TimeoutExpired(args, kw.get("timeout"))
        if self.ok:
            with open(args[-1], "wb") as f:
                f.write(b"\xff\xd8JPEGFRAME")
        return subprocess.CompletedProcess(args, 0 if self.ok else 1)


@pytest.fixture
def ff():
    return FakeFF()


@pytest.fixture
def maker(store, ff):
    return posters.Posters(store.dir / "cache" / "posters", run=ff, which=lambda name: "C:/tools/ffmpeg.exe")


@pytest.fixture
def client(cfg, store, maker):
    app = server.create_app(cfg, store, now_fn=lambda: NOW, opener=lambda a: None, poster_maker=maker)
    app.config["TESTING"] = True
    return app.test_client()


def add(store, fn):
    store.update(lambda led: fn(led), by="seed")


def video_item(store, roots, name="a", channel="felt-sense", cover=False, kind="reel", video_bytes=b"0123456789"):
    folder = roots[channel] / name
    folder.mkdir(parents=True, exist_ok=True)
    (folder / f"{name}.mp4").write_bytes(video_bytes)
    if cover:
        (folder / "cover.jpg").write_bytes(b"coverjpg")
    add(store, lambda led: make_item(led, channel, kind, name, cover=cover, src_dir=str(folder).replace("\\", "/")))
    return folder


def engine_snapshot(root):
    return sorted((str(p), p.stat().st_mtime_ns, p.stat().st_size) for p in root.rglob("*"))


def test_poster_is_the_cover_scaled_down(client, store, roots, ff):
    video_item(store, roots, cover=True)
    r = client.get("/media/fs:a/poster")
    assert r.status_code == 200 and r.mimetype == "image/jpeg" and r.data == FRAME
    args = ff.calls[0][0]
    assert args[args.index("-i") + 1].endswith("cover.jpg") and "-ss" not in args   # the cover, not a video frame
    assert len(list((store.dir / "cache" / "posters").glob("c-*.jpg"))) == 1


def test_cover_is_sent_as_is_when_scaling_fails(cfg, store, roots):
    bad = FakeFF(ok=False)
    maker = posters.Posters(store.dir / "cache" / "posters", run=bad, which=lambda n: "ffmpeg")
    c = server.create_app(cfg, store, now_fn=lambda: NOW, poster_maker=maker).test_client()
    video_item(store, roots, name="cv", cover=True)
    r = c.get("/media/fs:cv/poster")
    assert r.status_code == 200 and r.data == b"coverjpg"


def test_poster_grabs_a_frame_and_caches_it(client, store, roots, ff):
    video_item(store, roots, name="b")
    snap = engine_snapshot(roots["felt-sense"])
    r = client.get("/media/fs:b/poster")
    assert r.status_code == 200 and r.mimetype == "image/jpeg" and r.data == b"\xff\xd8JPEGFRAME"
    args, kw = ff.calls[0]
    assert isinstance(args, list) and args[0] == "C:/tools/ffmpeg.exe"           # an argument list, never a shell
    assert "-frames:v" in args and kw["timeout"] == posters.TIMEOUT and not kw.get("shell")
    assert args[args.index("-i") + 1].endswith("b.mp4")
    cached = list((store.dir / "cache" / "posters").glob("*.jpg"))
    assert len(cached) == 1 and not cached[0].name.endswith(".tmp.jpg")
    # a second request uses the cache, no new process
    assert client.get("/media/fs:b/poster").data == b"\xff\xd8JPEGFRAME"
    assert len(ff.calls) == 1
    # nothing was written inside the engine folder
    assert engine_snapshot(roots["felt-sense"]) == snap


def test_changed_video_gets_a_new_frame(client, store, roots, ff):
    folder = video_item(store, roots, name="c")
    client.get("/media/fs:c/poster")
    (folder / "c.mp4").write_bytes(b"a longer video file now")
    client.get("/media/fs:c/poster")
    assert len(ff.calls) == 2
    assert len(list((store.dir / "cache" / "posters").glob("*.jpg"))) == 2


def test_ffmpeg_failure_gives_the_channel_placeholder(cfg, store, roots):
    bad = FakeFF(ok=False)
    maker = posters.Posters(store.dir / "cache" / "posters", run=bad, which=lambda n: "ffmpeg")
    app = server.create_app(cfg, store, now_fn=lambda: NOW, poster_maker=maker)
    c = app.test_client()
    video_item(store, roots, name="d", channel="next-word", kind="short")
    r = c.get("/media/nw:d/poster")
    assert r.status_code == 200 and r.mimetype == "image/svg+xml"
    assert b"NEXT WORD" in r.data and r.headers["Cache-Control"] == "no-store"
    n = len(bad.calls)
    assert n == 2  # a frame a little in, then the very start
    c.get("/media/nw:d/poster")
    assert len(bad.calls) == n  # a failed video is not retried on every request


def test_ffmpeg_timeout_gives_placeholder(cfg, store, roots):
    slow = FakeFF(timeout=True)
    maker = posters.Posters(store.dir / "cache" / "posters", run=slow, which=lambda n: "ffmpeg")
    c = server.create_app(cfg, store, now_fn=lambda: NOW, poster_maker=maker).test_client()
    video_item(store, roots, name="e")
    r = c.get("/media/fs:e/poster")
    assert r.status_code == 200 and r.mimetype == "image/svg+xml" and b"FELT SENSE" in r.data


def test_no_ffmpeg_on_path_gives_placeholder(cfg, store, roots):
    ff = FakeFF()
    maker = posters.Posters(store.dir / "cache" / "posters", run=ff, which=lambda n: None)
    c = server.create_app(cfg, store, now_fn=lambda: NOW, poster_maker=maker).test_client()
    video_item(store, roots, name="f")
    assert c.get("/media/fs:f/poster").mimetype == "image/svg+xml"
    assert ff.calls == []


def test_placeholder_escapes_the_title(client, store):
    add(store, lambda led: make_item(led, "next-word", "short", "g", video=False, cover=False,
                                     title="<script>alert(1)</script> & more"))
    r = client.get("/media/nw:g/poster")
    assert r.mimetype == "image/svg+xml"
    assert b"<script>" not in r.data and b"&lt;script&gt;" in r.data


# ---------- path safety ----------

def test_poster_outside_roots_never_reaches_ffmpeg(client, store, tmp_path, ff):
    outside = tmp_path / "elsewhere"
    outside.mkdir()
    (outside / "a.mp4").write_bytes(b"secret")
    (outside / "cover.jpg").write_bytes(b"secretcover")
    add(store, lambda led: make_item(led, "felt-sense", "reel", "a", src_dir=str(outside)))
    r = client.get("/media/fs:a/poster")
    assert r.status_code == 200 and r.mimetype == "image/svg+xml"
    assert b"secret" not in r.data
    assert ff.calls == []


def test_poster_dotdot_video_refused(client, store, roots, tmp_path, ff):
    folder = roots["felt-sense"] / "h"
    folder.mkdir()
    (tmp_path / "secret.mp4").write_bytes(b"secret")

    def fn(led):
        it = make_item(led, "felt-sense", "reel", "h", cover=False, src_dir=str(folder))
        it["source"]["video"] = "../../secret.mp4"
    add(store, fn)
    assert client.get("/media/fs:h/poster").mimetype == "image/svg+xml"
    assert ff.calls == []


def test_poster_unknown_item_is_404(client):
    r = client.get("/media/fs:nope/poster")
    assert r.status_code == 404 and r.get_json()["error"]


def test_missing_item_gets_placeholder(client, store, roots, ff):
    folder = video_item(store, roots, name="m")

    def fn(led):
        led["items"]["fs:m"]["missing"] = True
    add(store, fn)
    assert client.get("/media/fs:m/poster").mimetype == "image/svg+xml"
    assert ff.calls == [] and folder.exists()


def test_cache_key_follows_path_mtime_and_size(tmp_path):
    f = tmp_path / "v.mp4"
    f.write_bytes(b"one")
    k1 = posters.cache_key(str(f))
    os.utime(f, ns=(1, 2_000_000_000))
    k2 = posters.cache_key(str(f))
    assert k1 != k2 and len(k1) == 40 and k1.isalnum()
    with pytest.raises(OSError):
        posters.cache_key(str(tmp_path / "gone.mp4"))
