"""Send to YouTube: OAuth, token refresh, metadata, the send route and a mocked resumable upload.
No test touches the network or the real engine folders: http_request is replaced by FakeGoogle."""
import base64
import hashlib
import json
import re
import urllib.parse
from datetime import datetime, timedelta

import pytest

from app import server, timeutil, writeback, youtube
from app.store import ConfigError, validate_config
from tests.conftest import NOW, make_item
from tests.helpers_b import engines, probe_cache  # noqa: F401

SECRET = "CLIENT-SECRET-VALUE-9f3"
REFRESH = "REFRESH-TOKEN-VALUE-7c1"
AT_NW = "2026-11-17T11:00:00-05:00"       # a Tuesday, New York standard time
UPLOAD_MD = "- **Title:** {title}\n- **Description:**\n  First line.\n\n  Second line.\n- **Pinned comment:** Q?\n"
CAPTION = "A Felt Sense Title\n\nThe body of the caption.\n\nSources:\n- https://example.com/secret-source\n"


class FakeGoogle:
    """Stands in for youtube.http_request."""

    def __init__(self):
        self.calls = []
        self.valid = {"at-0"}
        self.n = 0
        self.invalid_grant = False
        self.fail_puts = []          # statuses to answer with, one per chunk PUT, before behaving
        self.thumb_status = 200
        self.channel_title = "My <Channel> & Co"
        self.received = bytearray()
        self.init_body = None
        self.init_headers = None
        self.token_forms = []
        self.probes = 0
        self.deny_init = False

    def urls(self, part):
        return [c for c in self.calls if part in c[1]]

    def __call__(self, method, url, headers=None, data=None, timeout=120):
        headers = headers or {}
        self.calls.append((method, url))
        bearer = headers.get("Authorization", "").replace("Bearer ", "")
        if url == youtube.TOKEN_URL:
            form = dict(urllib.parse.parse_qsl(data.decode()))
            self.token_forms.append(form)
            if form["grant_type"] == "refresh_token":
                if self.invalid_grant:
                    return 400, {}, json.dumps({"error": "invalid_grant"}).encode()
                self.n += 1
                tok = f"at-{self.n}"
                self.valid.add(tok)
                return 200, {}, json.dumps({"access_token": tok, "expires_in": 3600}).encode()
            self.valid.add("at-code")
            return 200, {}, json.dumps({"access_token": "at-code", "refresh_token": REFRESH, "expires_in": 3600,
                                        "scope": " ".join(youtube.SCOPES)}).encode()
        if bearer and bearer not in self.valid:
            return 401, {}, json.dumps({"error": {"message": "Invalid Credentials"}}).encode()
        if "/youtube/v3/channels" in url:
            return 200, {}, json.dumps({"items": [{"id": "UC123", "snippet": {"title": self.channel_title}}]}).encode()
        if url == youtube.UPLOAD_URL and self.deny_init:
            return 403, {}, json.dumps({"error": {"message": "quotaExceeded"}}).encode()
        if url == youtube.UPLOAD_URL:
            self.init_body = json.loads(data.decode())
            self.init_headers = headers
            self.received = bytearray()
            return 200, {"location": "https://upload.example/session1"}, b"{}"
        if url == "https://upload.example/session1":
            total = int(headers["Content-Range"].rsplit("/", 1)[1])
            if headers["Content-Range"].startswith("bytes */"):
                self.probes += 1
                if len(self.received) == total:
                    return 200, {}, json.dumps({"id": "vid123"}).encode()
                return 308, ({"range": f"bytes=0-{len(self.received) - 1}"} if self.received else {}), b""
            if self.fail_puts:
                code = self.fail_puts.pop(0)
                if code:
                    return code, {}, b"busy"
            start = int(re.match(r"bytes (\d+)-", headers["Content-Range"]).group(1))
            assert start == len(self.received), "chunks must arrive in order"
            self.received += data
            if len(self.received) == total:
                return 200, {}, json.dumps({"id": "vid123"}).encode()
            return 308, {"range": f"bytes=0-{len(self.received) - 1}"}, b""
        if url.startswith(youtube.THUMB_URL):
            return self.thumb_status, {}, b"{}" if self.thumb_status == 200 else json.dumps({"error": {"message": "not verified"}}).encode()
        raise AssertionError(f"unexpected request {method} {url}")


@pytest.fixture
def g(monkeypatch):
    fake = FakeGoogle()
    monkeypatch.setattr(youtube, "http_request", fake)
    return fake


@pytest.fixture
def sleeps():
    return []


@pytest.fixture
def yt(cfg, store, g, sleeps):
    c = youtube.YouTube(cfg, store.dir / "youtube", now_fn=lambda: NOW, spawn=lambda fn: fn(), sleep=sleeps.append)
    (store.dir / "youtube").mkdir(parents=True)
    (store.dir / "youtube" / "client_secret.json").write_text(
        json.dumps({"installed": {"client_id": "cid.apps.example", "client_secret": SECRET}}), encoding="utf-8")
    return c


@pytest.fixture
def client(cfg, store, yt):
    app = server.create_app(cfg, store, now_fn=lambda: NOW, youtube_client=yt)
    app.config["TESTING"] = True
    return app.test_client()


def connect(yt, channel="next-word", title="My <Channel> & Co", **extra):
    tok = {"refresh_token": REFRESH, "access_token": "at-0", "expires_at": NOW.timestamp() + 3600,
           "channel_id": "UC123", "channel_title": title, "needs_reconnect": False}
    tok.update(extra)
    yt.token_path(channel).write_text(json.dumps(tok), encoding="utf-8")


def nw_item(store, roots, name="v1", kind="short", status="planned", at=AT_NW, title="A Title", cover=False,
            video=True, copy=True, size=2500, src_dir=None, **post):
    d = roots["next-word"] / name
    d.mkdir(exist_ok=True)
    (d / "status.json").write_text(json.dumps({"stage": "rendered", "title": name}), encoding="utf-8")
    if video:
        (d / f"{name}.mp4").write_bytes(b"x" * size)
    if cover:
        (d / "cover.jpg").write_bytes(b"jpegbytes")
    if copy:
        (d / "upload.md").write_text(UPLOAD_MD.format(title=title), encoding="utf-8")

    def fn(led):
        it = make_item(led, "next-word", kind, name, status=status, at=at if status != "ready" else None,
                       src_dir=src_dir or str(d), cover=cover, title=title or None)
        it["source"]["copy_file"] = "upload.md" if copy else None
        it["posts"]["youtube"].update(post)
    store.update(fn, by="seed")
    return f"nw:{name}"


def send(client, item_id, title="My <Channel> & Co", **body):
    return client.post(f"/api/items/{item_id}/posts/youtube/send", json={"confirm_channel_title": title, **body})


def init_calls(g):
    return g.urls("uploadType=resumable")


# ---------- OAuth ----------

def test_auth_url_has_pkce_state_offline_and_scopes(yt):
    url = yt.auth_url("next-word", "http://127.0.0.1:8765/api/youtube/callback")
    assert url.startswith(youtube.AUTH_URL + "?")
    q = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(url).query))
    assert q["code_challenge_method"] == "S256" and q["access_type"] == "offline" and q["prompt"] == "consent"
    assert q["response_type"] == "code" and q["client_id"] == "cid.apps.example"
    assert q["redirect_uri"] == "http://127.0.0.1:8765/api/youtube/callback"
    assert set(q["scope"].split()) == {"https://www.googleapis.com/auth/youtube.upload",
                                       "https://www.googleapis.com/auth/youtube.readonly",
                                       "https://www.googleapis.com/auth/youtube.force-ssl"}
    assert len(q["state"]) >= 32
    verifier = yt._pending[q["state"]]["verifier"]
    assert 43 <= len(verifier) <= 128
    expect = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    assert q["code_challenge"] == expect
    assert SECRET not in url
    # a fresh state and verifier every time
    q2 = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(yt.auth_url("next-word", "http://127.0.0.1:1/x")).query))
    assert q2["state"] != q["state"] and q2["code_challenge"] != q["code_challenge"]


def test_connect_route_redirects_and_refuses_when_off(client, cfg, yt):
    r = client.get("/api/youtube/connect?channel=next-word", headers={"Host": "127.0.0.1:9001"})
    assert r.status_code == 302 and r.headers["Location"].startswith(youtube.AUTH_URL)
    assert "127.0.0.1%3A9001%2Fapi%2Fyoutube%2Fcallback" in r.headers["Location"]
    r = client.get("/api/youtube/connect?channel=nobody")
    assert r.status_code == 400 and "not turned on" in r.get_data(as_text=True)
    (yt.dir / "client_secret.json").unlink()
    r = client.get("/api/youtube/connect?channel=next-word")
    assert r.status_code == 400 and "client secret" in r.get_data(as_text=True)


def test_callback_rejects_wrong_and_expired_state(client, yt, g):
    r = client.get("/api/youtube/callback?state=nonsense&code=abc")
    assert r.status_code == 400 and "not valid any more" in r.get_data(as_text=True)
    yt.auth_url("next-word", "http://127.0.0.1:8765/api/youtube/callback")
    state = next(iter(yt._pending))
    yt._pending[state]["expires"] = 0
    r = client.get(f"/api/youtube/callback?state={state}&code=abc")
    assert r.status_code == 400 and "expired" in r.get_data(as_text=True)
    assert not yt.token_path("next-word").exists() and g.calls == []
    r = client.get("/api/youtube/callback?error=access_denied&state=x")
    assert r.status_code == 400 and "not connected" in r.get_data(as_text=True)


def test_callback_connects_saves_and_escapes_title(client, yt, g):
    loc = client.get("/api/youtube/connect?channel=felt-sense").headers["Location"]
    q = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(loc).query))
    r = client.get(f"/api/youtube/callback?state={q['state']}&code=the-code")
    page = r.get_data(as_text=True)
    assert r.status_code == 200 and r.mimetype == "text/html"
    assert "Connected Felt Sense to YouTube channel &#x27;My &lt;Channel&gt; &amp; Co&#x27;. You can close this tab." in page
    assert "<Channel>" not in page
    form = g.token_forms[0]
    assert form["code"] == "the-code" and form["grant_type"] == "authorization_code"
    assert base64.urlsafe_b64encode(hashlib.sha256(form["code_verifier"].encode()).digest()).rstrip(b"=").decode() == q["code_challenge"]
    saved = json.loads(yt.token_path("felt-sense").read_text(encoding="utf-8"))
    assert saved["channel_title"] == "My <Channel> & Co" and saved["channel_id"] == "UC123" and saved["refresh_token"] == REFRESH
    assert not list(yt.dir.glob("*.tmp"))
    # the state is single-use
    assert client.get(f"/api/youtube/callback?state={q['state']}&code=again").status_code == 400
    st = client.get("/api/youtube/status").get_json()["channels"]
    assert st["felt-sense"] == {"enabled": True, "has_client_secret": True, "connected": True,
                                "channel_title": "My <Channel> & Co", "needs_reconnect": False, "can_update": True}
    assert st["next-word"]["connected"] is False


def test_disconnect_deletes_only_that_channels_file(client, yt):
    connect(yt, "felt-sense")
    connect(yt, "next-word")
    r = client.post("/api/youtube/disconnect", json={"channel": "felt-sense"})
    assert r.status_code == 200 and not yt.token_path("felt-sense").exists() and yt.token_path("next-word").exists()
    assert client.post("/api/youtube/disconnect", json={"channel": "zzz"}).status_code == 400


# ---------- tokens ----------

def test_token_refresh_on_expiry(yt, g):
    connect(yt, expires_at=NOW.timestamp() + 10)  # inside the 60 s margin
    assert yt.access_token("next-word") == "at-1"
    assert json.loads(yt.token_path("next-word").read_text())["access_token"] == "at-1"
    assert yt.access_token("next-word") == "at-1" and len(g.token_forms) == 1  # still fresh, no second refresh


def test_token_refresh_on_401(yt, g):
    connect(yt, access_token="stale")  # unexpired by the clock, but Google does not know it
    status, _, _ = yt._authed("next-word", "GET", youtube.API + "/channels?part=snippet&mine=true")
    assert status == 200 and len(g.token_forms) == 1
    assert g.urls("/channels")[-1] and g.valid >= {"at-1"}


def test_invalid_grant_needs_reconnect(yt, g, client):
    connect(yt, expires_at=0)
    g.invalid_grant = True
    with pytest.raises(youtube.NeedsReconnect) as e:
        yt.access_token("next-word")
    assert "Connect YouTube" in str(e.value)
    st = client.get("/api/youtube/status").get_json()["channels"]["next-word"]
    assert st["needs_reconnect"] is True and st["connected"] is False
    r = send(client, "nw:whatever")
    assert r.status_code == 404  # unknown item is checked first
    saved = json.loads(yt.token_path("next-word").read_text())
    assert "access_token" not in saved and saved["needs_reconnect"] is True


# ---------- metadata ----------

def make_nw(title, tmp_path):
    d = tmp_path / "meta"
    d.mkdir(exist_ok=True)
    (d / "upload.md").write_text(UPLOAD_MD.format(title=title), encoding="utf-8")
    return {"id": "nw:m", "channel": "next-word", "kind": "short",
            "source": {"dir": str(d), "video": "m.mp4", "cover": None, "copy_file": "upload.md"}}


def test_metadata_title_cut_flags_and_utc(tmp_path, cfg):
    ycfg = youtube.upload_cfg(cfg, "next-word")
    assert ycfg == {"enabled": True, "category_id": "24", "made_for_kids": False, "synthetic_media": False,
                    "set_thumbnail": False}
    long_title = ("word " * 40).strip()
    meta = youtube.build_metadata(make_nw(long_title, tmp_path), dict(ycfg, made_for_kids=True, synthetic_media=True), AT_NW)
    assert len(meta["snippet"]["title"]) <= 100 and meta["snippet"]["title"] == long_title[:99].rstrip()
    assert meta["snippet"]["description"] == "First line.\n\nSecond line."
    assert meta["snippet"]["categoryId"] == "24"
    assert meta["status"] == {"privacyStatus": "private", "publishAt": "2026-11-17T16:00:00Z",
                              "selfDeclaredMadeForKids": True, "containsSyntheticMedia": True}


def test_metadata_felt_sense_has_no_sources(tmp_path, cfg):
    d = tmp_path / "fs"
    d.mkdir()
    (d / "caption.txt").write_text(CAPTION, encoding="utf-8")
    item = {"id": "fs:a", "channel": "felt-sense", "kind": "reel",
            "source": {"dir": str(d), "video": "a.mp4", "cover": None, "copy_file": "caption.txt"}}
    meta = youtube.build_metadata(item, youtube.upload_cfg(cfg, "felt-sense"), "2026-11-16T18:30:00+05:30")
    assert meta["snippet"]["title"] == "A Felt Sense Title"
    assert "Sources" not in meta["snippet"]["description"] and "secret-source" not in json.dumps(meta)
    assert meta["snippet"]["categoryId"] == "22"
    assert meta["status"]["publishAt"] == "2026-11-16T13:00:00Z"  # IST is UTC+5:30


def test_publish_at_for_new_york_in_summer_and_winter():
    ny = timeutil.zone("America/New_York")
    summer = timeutil.to_iso(datetime(2027, 6, 15, 11, 0, tzinfo=ny))
    winter = timeutil.to_iso(datetime(2027, 1, 15, 11, 0, tzinfo=ny))
    assert summer.endswith("-04:00") and winter.endswith("-05:00")
    assert youtube.to_utc_z(summer) == "2027-06-15T15:00:00Z"   # daylight time: UTC-4
    assert youtube.to_utc_z(winter) == "2027-01-15T16:00:00Z"   # standard time: UTC-5
    assert youtube.to_utc_z("2026-11-16T18:30:00+05:30") == "2026-11-16T13:00:00Z"


def test_metadata_refuses_empty_title(tmp_path, cfg):
    with pytest.raises(youtube.YouTubeError, match="no YouTube title"):
        youtube.build_metadata(make_nw("", tmp_path), youtube.upload_cfg(cfg, "next-word"), AT_NW)


# ---------- config ----------

def test_config_block_is_optional_and_validated(cfg):
    import copy
    c = copy.deepcopy(cfg)
    del c["channels"]["next-word"]["platforms"]["youtube"]["youtube_upload"]
    validate_config(c)
    assert youtube.upload_cfg(c, "next-word") is None
    for block, word in (("yes", "object"), ({"enabled": "yes"}, "enabled"), ({"category_id": 24}, "category_id"),
                        ({"made_for_kids": 1}, "made_for_kids"), ({"synthetic_media": "no"}, "synthetic_media"),
                        ({"enabled": True, "extra": 1}, "unknown key")):
        c2 = copy.deepcopy(cfg)
        c2["channels"]["next-word"]["platforms"]["youtube"]["youtube_upload"] = block
        with pytest.raises(ConfigError, match=word):
            validate_config(c2)
    c3 = copy.deepcopy(cfg)
    c3["channels"]["felt-sense"]["platforms"]["instagram"]["youtube_upload"] = {"enabled": True}
    with pytest.raises(ConfigError, match="youtube"):
        validate_config(c3)


# ---------- the send route: refusals ----------

def refused(client, g, item_id, message, **body):
    r = send(client, item_id, **body)
    assert r.status_code == 400, r.get_data(as_text=True)
    assert message in r.get_json()["error"]
    assert init_calls(g) == []
    return r.get_json()


def test_refuse_not_enabled(client, store, roots, yt, g, cfg):
    connect(yt)
    iid = nw_item(store, roots)
    del cfg["channels"]["next-word"]["platforms"]["youtube"]["youtube_upload"]
    refused(client, g, iid, "not turned on")


def test_refuse_not_connected_and_no_secret(client, store, roots, yt, g):
    iid = nw_item(store, roots)
    refused(client, g, iid, "not connected to YouTube yet")
    connect(yt)
    (yt.dir / "client_secret.json").unlink()
    refused(client, g, iid, "client secret file is missing")


def test_refuse_needs_reconnect(client, store, roots, yt, g):
    iid = nw_item(store, roots)
    connect(yt, needs_reconnect=True)
    refused(client, g, iid, "has expired")


def test_refuse_wrong_channel_title(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots)
    refused(client, g, iid, "does not match", title="Some Other Channel")
    r = client.post(f"/api/items/{iid}/posts/youtube/send", json={})
    assert r.status_code == 400 and "does not match" in r.get_json()["error"]


def test_refuse_no_time_gives_suggestion(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots, status="ready")
    j = refused(client, g, iid, "Pick a time")
    assert j["needs_time"] is True and j["suggested_at"]


def test_refuse_time_too_soon(client, store, roots, yt, g):
    connect(yt)
    soon = timeutil.to_iso(NOW + timedelta(minutes=10))
    iid = nw_item(store, roots, at=soon)
    refused(client, g, iid, "less than 15 minutes")
    ok = timeutil.to_iso(NOW + timedelta(minutes=16))
    iid2 = nw_item(store, roots, name="v2", at=ok)
    assert send(client, iid2).status_code == 200


def test_refuse_already_scheduled_posted_or_uploaded_unless_forced(client, store, roots, yt, g):
    connect(yt)
    a = nw_item(store, roots, name="a", status="scheduled")
    b = nw_item(store, roots, name="b", status="posted")
    c = nw_item(store, roots, name="c", youtube={"video_id": "old1", "uploaded_at": "x", "publish_at": "y", "channel_title": "z"})
    for iid in (a, b, c):
        refused(client, g, iid, "already scheduled, posted or uploaded")
    assert send(client, c, force=True).status_code == 200
    assert send(client, a, force=True).status_code == 200


def test_refuse_missing_video_and_outside_roots(client, store, roots, yt, g, tmp_path):
    connect(yt)
    refused(client, g, nw_item(store, roots, name="gone", video=False), "not on disk")
    outside = tmp_path / "outside"
    outside.mkdir()
    (outside / "o.mp4").write_bytes(b"x" * 10)
    iid = nw_item(store, roots, name="o", src_dir=str(outside))
    refused(client, g, iid, "outside the folders")


def test_refuse_empty_title_and_missing_copy(client, store, roots, yt, g):
    connect(yt)
    refused(client, g, nw_item(store, roots, name="t", title=""), "no YouTube title")
    refused(client, g, nw_item(store, roots, name="n", copy=False), "no YouTube title")


def test_refuse_while_another_upload_runs(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots)
    assert yt._upload_lock.acquire(blocking=False)
    try:
        refused(client, g, iid, "Another upload is running")
    finally:
        yt._upload_lock.release()


def test_refuse_unknown_item_and_missing_post(client, store, roots, yt):
    connect(yt)
    assert send(client, "nw:nope").status_code == 404
    store.update(lambda led: make_item(led, "felt-sense", "reel", "ig", platforms=["instagram"]), by="seed")
    assert send(client, "fs:ig").status_code == 404


# ---------- the send route: a mocked upload ----------

def test_successful_upload_with_503_and_resume(client, store, roots, yt, g, sleeps, monkeypatch):
    monkeypatch.setattr(youtube, "CHUNK", 1000)
    connect(yt)
    iid = nw_item(store, roots, size=2500)
    g.fail_puts = [None, 503]   # first chunk goes through, the second one meets a 503
    wb = []
    real = writeback.apply
    monkeypatch.setattr(writeback, "apply", lambda item, platform, config: wb.append(item["id"]) or real(item, platform, config))

    r = send(client, iid)
    assert r.status_code == 200, r.get_data(as_text=True)
    prog = client.get(f"/api/items/{iid}/posts/youtube/send").get_json()["progress"]
    assert prog["state"] == "done" and prog["sent"] == prog["total"] == 2500 and prog["video_id"] == "vid123"
    assert bytes(g.received) == b"x" * 2500 and sleeps and g.probes == 1  # one wait, one "where was I" probe

    # what was sent to YouTube
    assert g.init_body["snippet"]["title"] == "A Title"
    assert g.init_body["status"] == {"privacyStatus": "private", "publishAt": "2026-11-17T16:00:00Z",
                                     "selfDeclaredMadeForKids": False, "containsSyntheticMedia": False}
    assert g.init_headers["X-Upload-Content-Length"] == "2500"
    assert g.urls("thumbnails/set") == []   # a Short gets no thumbnail call

    # what was recorded
    post = store.read()["items"][iid]["posts"]["youtube"]
    assert post["status"] == "scheduled" and post["confirmed"] is True
    assert post["url"] == "https://youtu.be/vid123"
    assert post["youtube"]["video_id"] == "vid123" and post["youtube"]["publish_at"] == "2026-11-17T16:00:00Z"
    assert post["youtube"]["channel_title"] == "My <Channel> & Co" and post["youtube"]["uploaded_at"]
    assert wb == [iid]
    status_json = json.loads((roots["next-word"] / "v1" / "status.json").read_text(encoding="utf-8"))
    assert status_json["stage"] == "scheduled" and status_json["upload"] == {"date": "2026-11-17", "time_et": "11:00"}
    log = [json.loads(l) for l in (store.dir / "log.jsonl").read_text(encoding="utf-8").splitlines()]
    assert any(r["item"] == iid and r["field"] == "status" and r["new"] == "scheduled" and r["by"] == "owner" for r in log)
    # the same video cannot go up twice by accident
    assert send(client, iid).status_code == 400


def test_felt_sense_upload_does_not_write_back(client, store, roots, yt, g, monkeypatch):
    connect(yt, "felt-sense", title="Felt Sense Channel")
    d = roots["felt-sense"] / "r1"
    d.mkdir()
    (d / "r1.mp4").write_bytes(b"y" * 300)
    (d / "caption.txt").write_text(CAPTION, encoding="utf-8")

    def fn(led):
        it = make_item(led, "felt-sense", "reel", "r1", status={"youtube": ("planned", "2026-11-16T18:30:00+05:30"),
                                                                 "instagram": ("ready", None)}, src_dir=str(d))
        it["source"]["copy_file"] = "caption.txt"
    store.update(fn, by="seed")
    monkeypatch.setattr(writeback, "apply", lambda *a: pytest.fail("write-back must not run for Felt Sense"))
    r = send(client, "fs:r1", title="Felt Sense Channel")
    assert r.status_code == 200, r.get_data(as_text=True)
    item = store.read()["items"]["fs:r1"]
    assert item["posts"]["youtube"]["status"] == "scheduled" and item["posts"]["instagram"]["status"] == "ready"
    assert g.init_body["status"]["publishAt"] == "2026-11-16T13:00:00Z" and "Sources" not in g.init_body["snippet"]["description"]
    assert (roots["felt-sense"] / "r1" / "caption.txt").read_text(encoding="utf-8") == CAPTION


def test_thumbnail_is_never_set_with_the_default_config(client, store, roots, yt, g):
    connect(yt)
    for name, kind in (("S1", "short"), ("L0", "long")):
        iid = nw_item(store, roots, name=name, kind=kind, cover=True, at="2026-11-20T14:00:00-05:00")
        assert send(client, iid).status_code == 200
    assert g.urls("thumbnails/set") == []
    assert youtube.upload_cfg(client.application.config["CONTENT_OS"]["config"], "next-word")["set_thumbnail"] is False


def test_long_video_sets_thumbnail_only_when_the_flag_is_on_and_failure_is_a_warning(client, store, roots, yt, g, cfg):
    cfg["channels"]["next-word"]["platforms"]["youtube"]["youtube_upload"]["set_thumbnail"] = True
    connect(yt)
    iid = nw_item(store, roots, name="L1", kind="long", cover=True, at="2026-11-20T14:00:00-05:00")
    assert send(client, iid).status_code == 200
    assert len(g.urls("thumbnails/set")) == 1
    p = client.get(f"/api/items/{iid}/posts/youtube/send").get_json()["progress"]
    assert p["state"] == "done" and p["warning"] is None

    g.thumb_status = 403
    iid2 = nw_item(store, roots, name="L2", kind="long", cover=True, at="2026-11-27T14:00:00-05:00")
    assert send(client, iid2).status_code == 200
    p = client.get(f"/api/items/{iid2}/posts/youtube/send").get_json()["progress"]
    assert p["state"] == "done" and "thumbnail" in p["warning"]
    assert store.read()["items"][iid2]["posts"]["youtube"]["status"] == "scheduled"


def test_upload_that_keeps_failing_reports_a_sentence_and_changes_nothing(client, store, roots, yt, g, sleeps):
    connect(yt)
    iid = nw_item(store, roots)
    g.fail_puts = [503] * 20
    assert send(client, iid).status_code == 200
    p = client.get(f"/api/items/{iid}/posts/youtube/send").get_json()["progress"]
    assert p["state"] == "failed" and "kept failing" in p["message"]
    assert len(sleeps) == youtube.MAX_TRIES
    post = store.read()["items"][iid]["posts"]["youtube"]
    assert post["status"] == "planned" and "youtube" not in post
    assert not yt.is_busy()


def test_refused_start_by_google_is_a_failure_sentence(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots)
    g.deny_init = True
    assert send(client, iid).status_code == 200
    p = client.get(f"/api/items/{iid}/posts/youtube/send").get_json()["progress"]
    assert p["state"] == "failed" and "quotaExceeded" in p["message"]
    assert store.read()["items"][iid]["posts"]["youtube"]["status"] == "planned"


def test_progress_is_idle_before_any_upload(client, store, roots):
    iid = nw_item(store, roots)
    assert client.get(f"/api/items/{iid}/posts/youtube/send").get_json()["progress"] == {"state": "idle"}


def test_sync_keeps_the_youtube_key(engines, store):
    from app import sync
    cfg, _, _ = engines
    led = store.read()
    sync.run(cfg, led)
    some = next(i for i in led["items"].values() if "youtube" in i["posts"])
    some["posts"]["youtube"]["youtube"] = {"video_id": "keep"}
    some["posts"]["youtube"]["confirmed"] = False
    sync.run(cfg, led)
    assert led["items"][some["id"]]["posts"]["youtube"]["youtube"] == {"video_id": "keep"}


# ---------- secrets ----------

def test_no_secret_reaches_the_browser_or_the_logs(client, store, roots, yt, g):
    connect(yt)
    connect(yt, "felt-sense", title="FS")
    iid = nw_item(store, roots)
    assert send(client, iid).status_code == 200
    bodies = [client.get("/api/state").get_data(as_text=True), client.get("/api/youtube/status").get_data(as_text=True),
              client.get(f"/api/items/{iid}/posts/youtube/send").get_data(as_text=True),
              client.get("/api/youtube/connect?channel=next-word").headers["Location"],
              (store.dir / "ledger.json").read_text(encoding="utf-8"), (store.dir / "log.jsonl").read_text(encoding="utf-8")]
    for text in bodies:
        for secret in (SECRET, REFRESH, "at-0", "at-code", "\"refresh_token\"", "\"access_token\""):
            assert secret not in text, secret


def test_token_files_are_not_served_by_the_static_folder(client, yt):
    connect(yt)
    for path in ("/client_secret.json", "/youtube/next-word.json", "/data/youtube/next-word.json", "/../data/youtube/next-word.json"):
        assert client.get(path).status_code == 404


def test_host_and_origin_guards_cover_the_new_routes(client, yt):
    assert client.get("/api/youtube/status", headers={"Host": "evil.example"}).status_code == 400
    r = client.post("/api/youtube/disconnect", json={"channel": "next-word"}, headers={"Origin": "http://evil.example"})
    assert r.status_code == 400
