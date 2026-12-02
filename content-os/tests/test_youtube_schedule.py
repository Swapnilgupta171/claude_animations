"""Schedule means schedule on YouTube: the tick guard, the preview, moving and unscheduling a video that is
already on YouTube, and Check YouTube (reconcile). All HTTP is mocked; no network, no real tokens."""
import json
from datetime import timedelta

import pytest

from app import reconcile, server, timeutil, writeback, youtube
from app.store import Store
from tests.conftest import NOW, make_item
from tests.test_youtube import (AT_NW, REFRESH, FakeGoogle, connect, nw_item, send, sleeps, yt, client)  # noqa: F401


class FakeYT(FakeGoogle):
    """FakeGoogle plus the read and update calls of the new features."""

    def __init__(self):
        super().__init__()
        self.videos = {}       # id -> {"title", "publishedAt", "status": {...}}
        self.puts = []         # bodies sent with videos.update
        self.put_status = 200

    def add(self, vid, title, privacy="private", publish_at=None, published_at=None, **status):
        st = {"privacyStatus": privacy, "selfDeclaredMadeForKids": False, "embeddable": True,
              "license": "youtube", "publicStatsViewable": True, "uploadStatus": "processed"}
        if publish_at:
            st["publishAt"] = publish_at
        st.update(status)
        self.videos[vid] = {"title": title, "publishedAt": published_at or "2026-11-14T10:00:00Z", "status": st}

    def __call__(self, method, url, headers=None, data=None, timeout=120):
        api = youtube.API
        if url.startswith(f"{api}/channels?part=contentDetails"):
            self.calls.append((method, url))
            return 200, {}, json.dumps({"items": [{"contentDetails": {"relatedPlaylists": {"uploads": "UU1"}}}]}).encode()
        if url.startswith(f"{api}/playlistItems"):
            self.calls.append((method, url))
            items = [{"contentDetails": {"videoId": v}} for v in self.videos]
            return 200, {}, json.dumps({"items": items}).encode()
        if url.startswith(f"{api}/videos?part=status&id="):
            self.calls.append((method, url))
            vid = url.rsplit("=", 1)[1]
            items = [{"id": vid, "status": dict(self.videos[vid]["status"])}] if vid in self.videos else []
            return 200, {}, json.dumps({"items": items}).encode()
        if url.startswith(f"{api}/videos?part=snippet,status"):
            self.calls.append((method, url))
            out = [{"id": k, "snippet": {"title": v["title"], "publishedAt": v["publishedAt"]}, "status": v["status"]}
                   for k, v in self.videos.items()]
            return 200, {}, json.dumps({"items": out}).encode()
        if method == "PUT" and url == f"{api}/videos?part=status":
            self.calls.append((method, url))
            body = json.loads(data.decode())
            self.puts.append(body)
            if self.put_status == 200:
                self.videos[body["id"]]["status"] = body["status"]
                return 200, {}, b"{}"
            return self.put_status, {}, json.dumps({"error": {"message": "boom"}}).encode()
        return super().__call__(method, url, headers, data, timeout)


@pytest.fixture
def g(monkeypatch):
    fake = FakeYT()
    monkeypatch.setattr(youtube, "http_request", fake)
    return fake


FULL = list(youtube.SCOPES)
UTC_AT = "2026-11-17T16:00:00Z"          # AT_NW in UTC
ON_YT = {"video_id": "vid1", "uploaded_at": "x", "publish_at": UTC_AT, "channel_title": "t"}


def post_of(store, iid):
    return store.read()["items"][iid]["posts"]["youtube"]


def tick(client, iid, on=True, **extra):
    return client.post(f"/api/items/{iid}/posts/youtube/tick", json={"box": "scheduled", "on": on, **extra})


# ---------- one meaning of Schedule ----------

def test_the_tick_on_an_enabled_channel_needs_an_upload_and_changes_nothing(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots)
    before = store.read()
    r = tick(client, iid)
    j = r.get_json()
    assert r.status_code == 400 and j["needs_upload"] is True and j["connected"] is True and j["reschedule"] is False
    assert store.read() == before
    r = client.patch(f"/api/items/{iid}/posts/youtube", json={"status": "scheduled", "at": AT_NW})
    assert r.status_code == 400 and r.get_json()["needs_upload"] is True
    assert store.read() == before


def test_the_tick_says_not_connected_when_it_is_not(client, store, roots, yt, g):
    iid = nw_item(store, roots)
    j = tick(client, iid).get_json()
    assert j["needs_upload"] is True and j["connected"] is False


def test_already_scheduled_in_studio_still_ticks(client, store, roots, yt, g):
    iid = nw_item(store, roots)
    r = tick(client, iid, manual=True)
    assert r.status_code == 200 and post_of(store, iid)["status"] == "scheduled"
    assert "youtube" not in post_of(store, iid)
    assert client.post(f"/api/items/{iid}/posts/youtube/tick", json={"box": "scheduled", "on": True, "manual": "yes"}).status_code == 400


def test_the_tick_is_unchanged_for_instagram_and_for_a_channel_that_is_switched_off(client, store, roots, yt, cfg):
    store.update(lambda led: make_item(led, "felt-sense", "reel", "f1", status="planned", at="2026-11-16T09:00:00+05:30"), by="seed")
    assert client.post("/api/items/fs:f1/posts/instagram/tick", json={"box": "scheduled", "on": True}).status_code == 200
    del cfg["channels"]["next-word"]["platforms"]["youtube"]["youtube_upload"]
    iid = nw_item(store, roots)
    assert tick(client, iid).status_code == 200 and post_of(store, iid)["status"] == "scheduled"


def test_ticking_a_video_that_is_on_youtube_with_a_time_is_a_plain_tick(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots, status="planned", youtube=dict(ON_YT))
    assert tick(client, iid).status_code == 200 and post_of(store, iid)["status"] == "scheduled"


# ---------- preview ----------

def test_preview_uses_build_metadata_and_never_leaks_secrets(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots, title="The Exact Title")
    r = client.get(f"/api/items/{iid}/posts/youtube/preview")
    j = r.get_json()
    assert r.status_code == 200 and j["channel_title"] == "My <Channel> & Co" and j["connected"] is True
    assert j["title"] == "The Exact Title" and j["description"] == "First line.\n\nSecond line."
    assert j["publish_at"] == UTC_AT and j["at"] == AT_NW and j["problems"] == [] and j["can_send"] is True
    assert j["cover_uploaded"] is False
    text = r.get_data(as_text=True)
    for secret in (REFRESH, "at-0", "refresh_token", "access_token", "CLIENT-SECRET"):
        assert secret not in text
    assert g.calls == []   # a preview never calls Google


def test_preview_problems_disable_the_upload(client, store, roots, yt, g):
    connect(yt)
    def probs(iid):
        j = client.get(f"/api/items/{iid}/posts/youtube/preview").get_json()
        return {p["code"] for p in j["problems"]}, j["can_send"]
    assert probs(nw_item(store, roots, name="a", title="")) == ({"no_title"}, False)
    assert probs(nw_item(store, roots, name="b", at=timeutil.to_iso(NOW + timedelta(minutes=10)))) == ({"too_soon"}, False)
    assert probs(nw_item(store, roots, name="c", at=timeutil.to_iso(NOW - timedelta(hours=1)))) == ({"past"}, False)
    assert probs(nw_item(store, roots, name="d", status="ready")) == ({"no_time"}, False)
    assert probs(nw_item(store, roots, name="e", video=False)) == ({"no_video"}, False)


def test_preview_refused_when_not_enabled(client, store, roots, cfg):
    iid = nw_item(store, roots)
    del cfg["channels"]["next-word"]["platforms"]["youtube"]["youtube_upload"]
    assert client.get(f"/api/items/{iid}/posts/youtube/preview").status_code == 400


def test_open_route_selects_the_copy_file(cfg, store, roots, yt):
    opened = []
    app = server.create_app(cfg, store, now_fn=lambda: NOW, opener=opened.append, youtube_client=yt)
    c = app.test_client()
    iid = nw_item(store, roots)
    assert c.post(f"/api/items/{iid}/open", json={"what": "copy"}).status_code == 200
    assert opened[0][0] == "explorer.exe" and opened[0][1].startswith("/select,") and opened[0][1].endswith("upload.md")


# ---------- moving ----------

def test_move_keeps_every_other_status_field(client, store, roots, yt, g, monkeypatch):
    connect(yt, scopes=FULL)
    iid = nw_item(store, roots, status="scheduled", youtube=dict(ON_YT))
    g.add("vid1", "A Title", publish_at=UTC_AT, selfDeclaredMadeForKids=True, containsSyntheticMedia=True,
          license="creativeCommon", embeddable=False, publicStatsViewable=False)
    wb = []
    real = writeback.apply
    monkeypatch.setattr(writeback, "apply", lambda item, platform, config: wb.append(item["id"]) or real(item, platform, config))
    new_at = "2026-11-18T17:00:00-05:00"
    r = client.post(f"/api/items/{iid}/posts/youtube/move", json={"at": new_at})
    assert r.status_code == 200, r.get_data(as_text=True)
    sent = g.puts[0]["status"]
    assert g.puts[0]["id"] == "vid1" and g.urls("videos?part=status")  # read first, then replaced
    assert sent == {"privacyStatus": "private", "publishAt": "2026-11-18T22:00:00Z", "selfDeclaredMadeForKids": True,
                    "containsSyntheticMedia": True, "license": "creativeCommon", "embeddable": False,
                    "publicStatsViewable": False}  # read-only fields such as uploadStatus are not sent back
    post = post_of(store, iid)
    assert post["at"] == new_at and post["status"] == "scheduled" and post["youtube"]["publish_at"] == "2026-11-18T22:00:00Z"
    assert wb == [iid]
    sj = json.loads((roots["next-word"] / "v1" / "status.json").read_text(encoding="utf-8"))
    assert sj["upload"] == {"date": "2026-11-18", "time_et": "17:00"}


def test_declining_a_move_asks_nothing_of_youtube_and_a_failed_move_changes_nothing(client, store, roots, yt, g):
    connect(yt, scopes=FULL)
    iid = nw_item(store, roots, status="scheduled", youtube=dict(ON_YT))
    g.add("vid1", "A Title", publish_at=UTC_AT)
    before = store.read()
    # "No" is answered in the browser: no request is made, so nothing moves anywhere
    assert g.calls == [] and store.read() == before
    g.put_status = 500
    r = client.post(f"/api/items/{iid}/posts/youtube/move", json={"at": "2026-11-18T17:00:00-05:00"})
    assert r.status_code == 400 and "would not change" in r.get_json()["error"]
    assert store.read() == before


def test_move_is_refused_when_live(client, store, roots, yt, g):
    connect(yt, scopes=FULL)
    iid = nw_item(store, roots, status="posted", youtube=dict(ON_YT))
    r = client.post(f"/api/items/{iid}/posts/youtube/move", json={"at": "2026-11-18T17:00:00-05:00"})
    assert r.status_code == 400 and "already live" in r.get_json()["error"] and g.puts == []
    # the app thinks it is scheduled but YouTube already made it public
    iid2 = nw_item(store, roots, name="v2", status="scheduled", youtube=dict(ON_YT, video_id="vid2"))
    g.add("vid2", "Two", privacy="public")
    r = client.post(f"/api/items/{iid2}/posts/youtube/move", json={"at": "2026-11-18T17:00:00-05:00"})
    assert r.status_code == 400 and "already public" in r.get_json()["error"] and g.puts == []


def test_move_without_the_update_scope_asks_to_reconnect(client, store, roots, yt, g):
    connect(yt)  # an old connection: no scopes recorded
    iid = nw_item(store, roots, status="scheduled", youtube=dict(ON_YT))
    st = client.get("/api/youtube/status").get_json()["channels"]["next-word"]
    assert st["connected"] is True and st["can_update"] is False
    r = client.post(f"/api/items/{iid}/posts/youtube/move", json={"at": "2026-11-18T17:00:00-05:00"})
    j = r.get_json()
    assert r.status_code == 400 and j["error"] == "Reconnect once to allow moving videos on YouTube." and j["needs_scope"] is True
    r = client.post(f"/api/items/{iid}/posts/youtube/unschedule")
    assert r.status_code == 400 and r.get_json()["needs_scope"] is True
    assert g.calls == [] and post_of(store, iid)["status"] == "scheduled"
    # uploads still work without the scope
    iid2 = nw_item(store, roots, name="v2")
    assert send(client, iid2).status_code == 200


def test_move_refuses_a_close_time_and_a_post_without_a_video(client, store, roots, yt, g):
    connect(yt, scopes=FULL)
    iid = nw_item(store, roots, status="scheduled", youtube=dict(ON_YT))
    soon = timeutil.to_iso(NOW + timedelta(minutes=5))
    assert client.post(f"/api/items/{iid}/posts/youtube/move", json={"at": soon}).status_code == 400
    iid2 = nw_item(store, roots, name="v2")
    assert "no video on YouTube" in client.post(f"/api/items/{iid2}/posts/youtube/move", json={"at": AT_NW}).get_json()["error"]
    assert g.puts == []


# ---------- unscheduling ----------

def test_unschedule_yes_makes_it_plain_private(client, store, roots, yt, g):
    connect(yt, scopes=FULL)
    iid = nw_item(store, roots, status="scheduled", youtube=dict(ON_YT))
    g.add("vid1", "A Title", publish_at=UTC_AT, containsSyntheticMedia=True)
    r = client.post(f"/api/items/{iid}/posts/youtube/unschedule")
    assert r.status_code == 200, r.get_data(as_text=True)
    sent = g.puts[0]["status"]
    assert sent["privacyStatus"] == "private" and "publishAt" not in sent and sent["containsSyntheticMedia"] is True
    post = post_of(store, iid)
    assert post["status"] == "planned" and post["youtube"]["video_id"] == "vid1" and post["youtube"]["publish_at"] is None
    sj = json.loads((roots["next-word"] / "v1" / "status.json").read_text(encoding="utf-8"))
    assert sj["stage"] == "rendered"
    # ticking Scheduled again asks for a re-schedule on YouTube, not a plain tick
    j = tick(client, iid).get_json()
    assert j["needs_upload"] is True and j["reschedule"] is True
    r = client.post(f"/api/items/{iid}/posts/youtube/move", json={"at": AT_NW, "schedule": True})
    assert r.status_code == 200 and post_of(store, iid)["status"] == "scheduled"
    assert g.videos["vid1"]["status"]["publishAt"] == UTC_AT


def test_unschedule_only_here_does_not_call_youtube(client, store, roots, yt, g):
    connect(yt, scopes=FULL)
    iid = nw_item(store, roots, status="scheduled", youtube=dict(ON_YT))
    r = tick(client, iid, on=False)
    assert r.status_code == 200 and g.calls == []
    post = post_of(store, iid)
    assert post["status"] == "planned" and post["youtube"]["video_id"] == "vid1"


# ---------- Check YouTube ----------

def run_check(client):
    r = client.post("/api/youtube/check", json={})
    assert r.status_code == 200, r.get_data(as_text=True)
    return r.get_json()


def test_check_private_future_video_schedules_the_post_and_writes_back(client, store, roots, yt, g, monkeypatch):
    connect(yt)
    iid = nw_item(store, roots, title="Alexa Laughs")
    g.add("abc", "Alexa Laughs!", publish_at="2026-11-18T22:00:00Z")   # punctuation does not matter
    wb = []
    real = writeback.apply
    monkeypatch.setattr(writeback, "apply", lambda item, platform, config: wb.append(item["id"]) or real(item, platform, config))
    j = run_check(client)
    assert j["summary"] == {"matched": 1, "updated": 1, "warnings": 0}
    post = post_of(store, iid)
    assert post["status"] == "scheduled" and post["at"] == "2026-11-18T17:00:00-05:00" and post["confirmed"] is True
    assert post["url"] == "https://youtu.be/abc" and post["youtube"]["video_id"] == "abc"
    assert post["youtube"]["publish_at"] == "2026-11-18T22:00:00Z"
    assert wb == [iid]
    sj = json.loads((roots["next-word"] / "v1" / "status.json").read_text(encoding="utf-8"))
    assert sj["stage"] == "scheduled" and sj["upload"] == {"date": "2026-11-18", "time_et": "17:00"}
    log = [json.loads(l) for l in (store.dir / "log.jsonl").read_text(encoding="utf-8").splitlines()]
    assert any(r["item"] == iid and r["field"] == "status" and r["by"] == "youtube" for r in log)
    # a second check changes nothing
    assert run_check(client)["summary"] == {"matched": 1, "updated": 0, "warnings": 0} and wb == [iid]


def test_check_matches_by_video_id_first(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots, title="Local Title", youtube=dict(ON_YT, video_id="vid9"))
    g.add("vid9", "A Different Title On YouTube", publish_at="2026-11-19T22:00:00Z")
    nw_item(store, roots, name="v2", title="A Different Title On YouTube")   # same text, but no id: not used
    j = run_check(client)
    assert j["summary"]["matched"] == 1 and post_of(store, iid)["status"] == "scheduled"
    assert post_of(store, "nw:v2")["status"] == "planned"


def test_check_time_differs_so_youtube_wins(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots, status="scheduled", youtube=dict(ON_YT))
    g.add("vid1", "A Title", publish_at="2026-11-20T21:00:00Z")
    assert run_check(client)["summary"]["updated"] == 1
    post = post_of(store, iid)
    assert post["at"] == "2026-11-20T16:00:00-05:00" and post["status"] == "scheduled"


def test_check_public_video_is_posted(client, store, roots, yt, g):
    connect(yt)
    a = nw_item(store, roots, name="a", title="Alpha", status="scheduled", youtube=dict(ON_YT, video_id="va"))
    b = nw_item(store, roots, name="b", title="Beta")
    g.add("va", "Alpha", privacy="public", publish_at="2026-11-14T22:00:00Z")
    g.add("vb", "Beta", privacy="public", published_at="2026-11-13T22:00:00Z")
    j = run_check(client)
    assert j["summary"]["updated"] == 2
    pa, pb = post_of(store, a), post_of(store, b)
    assert pa["status"] == "posted" and pa["posted_at"] == "2026-11-14T17:00:00-05:00"
    assert pb["status"] == "posted" and pb["posted_at"] == "2026-11-13T17:00:00-05:00" and pb["youtube"]["video_id"] == "vb"
    sj = json.loads((roots["next-word"] / "b" / "status.json").read_text(encoding="utf-8"))
    assert sj["stage"] == "published"


def test_check_warns_when_a_video_stayed_private(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots, status="scheduled", youtube=dict(ON_YT))
    g.add("vid1", "A Title", publish_at="2026-11-15T04:00:00Z")          # 30 minutes before NOW (04:30Z): not yet late
    assert run_check(client)["summary"]["warnings"] == 0
    g.videos["vid1"]["status"]["publishAt"] = "2026-11-15T03:59:00Z"       # 31 minutes: late
    j = run_check(client)
    assert j["summary"] == {"matched": 1, "updated": 0, "warnings": 1}
    w = [x for x in j["state"]["warnings"] if x["code"] == "yt_stayed_private"]
    assert len(w) == 1 and "stayed Private after its time" in w[0]["message"] and "youtube-setup.md step 6" in w[0]["message"]
    assert post_of(store, iid)["at"] == AT_NW   # a warning never changes the post


def test_check_duplicate_titles_warn_and_change_nothing(client, store, roots, yt, g):
    connect(yt)
    iid = nw_item(store, roots, title="Skinwalker")
    g.add("v1", "Skinwalker", publish_at="2026-11-18T22:00:00Z")
    g.add("v2", "skinwalker")                                          # a leftover private draft
    before = store.read()
    j = run_check(client)
    assert j["summary"] == {"matched": 0, "updated": 0, "warnings": 1}
    assert store.read() == before and post_of(store, iid)["status"] == "planned"
    assert any(w["code"] == "yt_duplicate_title" for w in j["state"]["warnings"])
    # the warning shows in /api/state too
    assert any(w["code"] == "yt_duplicate_title" for w in client.get("/api/state").get_json()["warnings"])


def test_check_needs_a_connected_channel_and_the_start_up_check_never_raises(client, store, roots, yt, g):
    r = client.post("/api/youtube/check", json={})
    assert r.status_code == 400 and "No YouTube channel is connected" in r.get_json()["error"]
    client.application.check_youtube_quietly()    # only logs
    assert client.post("/api/youtube/check", json={"channel": "zzz"}).status_code == 400


def test_check_failure_from_youtube_is_a_sentence(client, store, roots, yt, g, monkeypatch):
    connect(yt)
    monkeypatch.setattr(youtube, "http_request", lambda *a, **k: (500, {}, b"{}"))
    r = client.post("/api/youtube/check", json={})
    assert r.status_code == 400 and "would not give" in r.get_json()["error"]


def test_reconcile_ignores_other_channels_and_normalises_titles(cfg, ledger):
    make_item(ledger, "next-word", "short", "x", status="planned", at=AT_NW, title="Don't Look  Up!")
    make_item(ledger, "felt-sense", "reel", "y", status="planned", at="2026-11-16T18:30:00+05:30", title="Don't Look Up")
    vids = [{"id": "z", "title": "dont look up", "privacy": "private", "publish_at": "2026-11-18T22:00:00Z", "published_at": None}]
    res = reconcile.apply(cfg, ledger, "next-word", vids, NOW)
    assert res["matched"] == 1 and ledger["items"]["nw:x"]["posts"]["youtube"]["status"] == "scheduled"
    assert ledger["items"]["fs:y"]["posts"]["youtube"]["status"] == "planned"


# ---------- connection and scopes ----------

def test_callback_records_the_granted_scopes(client, yt, g):
    import urllib.parse
    loc = client.get("/api/youtube/connect?channel=next-word").headers["Location"]
    q = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(loc).query))
    assert youtube.SCOPE_UPDATE in q["scope"].split()
    client.get(f"/api/youtube/callback?state={q['state']}&code=c")
    saved = json.loads(yt.token_path("next-word").read_text(encoding="utf-8"))
    assert saved["scopes"] == list(youtube.SCOPES)


def test_connecting_without_the_update_scope_still_works_but_cannot_update(client, yt, g, monkeypatch):
    import urllib.parse
    monkeypatch.setattr(youtube, "SCOPES", (youtube.SCOPE_UPLOAD, youtube.SCOPE_READ))
    loc = client.get("/api/youtube/connect?channel=next-word").headers["Location"]
    q = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(loc).query))
    assert client.get(f"/api/youtube/callback?state={q['state']}&code=c").status_code == 200
    st = client.get("/api/youtube/status").get_json()["channels"]["next-word"]
    assert st["connected"] is True and st["can_update"] is False


def test_the_log_accepts_youtube_and_nothing_else_unknown(tmp_path):
    s = Store(tmp_path / "d")
    s.update(lambda led: led["items"].update({"a": {"id": "a", "posts": {}}}), by="youtube")
    with pytest.raises(ValueError):
        s.update(lambda led: None, by="somebody")
