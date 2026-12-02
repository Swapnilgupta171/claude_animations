import json

import pytest

from app import server, writeback
from tests.conftest import NOW, make_item


@pytest.fixture
def opened():
    return []


@pytest.fixture
def client(cfg, store, opened):
    app = server.create_app(cfg, store, now_fn=lambda: NOW, opener=opened.append)
    app.config["TESTING"] = True
    return app.test_client()


def add(store, fn):
    store.update(lambda led: fn(led), by="seed")


def test_state_empty(client):
    r = client.get("/api/state")
    assert r.status_code == 200
    s = r.get_json()
    assert set(s) == {"config", "items", "warnings", "challenge", "now", "last_sync", "tonight", "projects", "stories"}
    assert s["items"] == [] and len(s["challenge"]["days"]) == 100
    assert s["now"] == "2026-11-15T10:00:00+05:30"


def test_challenge_route(client):
    assert client.get("/api/challenge").get_json()["today_n"] == 3


def test_unknown_id_is_404(client):
    bad = "fs:nope"
    for r in (client.patch(f"/api/items/{bad}/posts/instagram", json={"notes": "x"}),
              client.post(f"/api/items/{bad}/posts/instagram/tick", json={"box": "posted", "on": True}),
              client.post(f"/api/items/{bad}/posts/instagram/stats", json={"views": 1}),
              client.patch(f"/api/items/{bad}", json={"notes": "x"}),
              client.get(f"/api/items/{bad}/copy?platform=instagram"),
              client.post(f"/api/items/{bad}/open", json={"what": "folder"}),
              client.get(f"/media/{bad}/cover"),
              client.get(f"/media/{bad}/video"),
              client.get(f"/api/free-slots?item={bad}&platform=instagram")):
        assert r.status_code == 404, r.request.path
        assert r.get_json()["error"]
    assert client.get("/api/nothing").status_code == 404


def test_tick_needs_time(client, store):
    add(store, lambda led: make_item(led, "felt-sense", "reel", "a"))
    r = client.post("/api/items/fs:a/posts/instagram/tick", json={"box": "scheduled", "on": True})
    assert r.status_code == 400
    j = r.get_json()
    assert j["needs_time"] is True and j["suggested_at"] == "2026-11-15T18:00:00+05:30" and j["error"]
    assert store.read()["items"]["fs:a"]["posts"]["instagram"]["status"] == "ready"  # nothing saved
    r = client.post("/api/items/fs:a/posts/instagram/tick",
                    json={"box": "scheduled", "on": True, "at": j["suggested_at"]})
    assert r.status_code == 200
    j = r.get_json()
    assert set(j) == {"item", "warnings", "challenge", "write_back_warning"}
    assert j["item"]["posts"]["instagram"]["status"] == "scheduled" and j["write_back_warning"] is None


def test_tick_posted_and_back(client, store):
    add(store, lambda led: make_item(led, "felt-sense", "reel", "a", status="planned", at="2026-11-15T09:00:00+05:30"))
    j = client.post("/api/items/fs:a/posts/instagram/tick", json={"box": "posted", "on": True}).get_json()
    assert j["item"]["posts"]["instagram"]["status"] == "posted"
    assert j["item"]["posts"]["instagram"]["posted_at"] == "2026-11-15T09:00:00+05:30"
    assert j["challenge"]["posted_total"] == 1
    j = client.post("/api/items/fs:a/posts/instagram/tick", json={"box": "posted", "on": False}).get_json()
    assert j["item"]["posts"]["instagram"]["status"] == "scheduled"
    assert client.post("/api/items/fs:a/posts/instagram/tick", json={"box": "posted"}).status_code == 400


def test_patch_post_and_item_routes_do_not_collide(client, store):
    add(store, lambda led: make_item(led, "felt-sense", "reel", "a"))
    r = client.patch("/api/items/fs:a/posts/instagram", json={"at": "2026-11-16T09:00:00+05:30", "notes": "n"})
    assert r.status_code == 200
    p = r.get_json()["item"]["posts"]["instagram"]
    assert p["status"] == "planned" and p["notes"] == "n" and p["confirmed"] is True
    r = client.patch("/api/items/fs:a", json={"notes": "item note"})
    assert r.get_json()["item"]["notes"] == "item note"
    assert client.patch("/api/items/fs:a", json={"title": "x"}).status_code == 400
    assert client.patch("/api/items/fs:a/posts/instagram", json={"status": "bogus"}).status_code == 400
    assert client.patch("/api/items/fs:a/posts/tiktok", json={"notes": "x"}).status_code == 404


def test_stats_route(client, store):
    add(store, lambda led: make_item(led, "felt-sense", "reel", "a"))
    r = client.post("/api/items/fs:a/posts/instagram/stats", json={"views": 120, "likes": 9})
    assert r.get_json()["item"]["posts"]["instagram"]["stats"][0]["views"] == 120


def test_write_back_only_for_channels_that_ask(client, store, monkeypatch):
    calls = []
    monkeypatch.setattr(writeback, "apply", lambda item, platform, config: calls.append((item["id"], platform)) or "Could not write.")
    add(store, lambda led: (make_item(led, "next-word", "short", "n", status="planned", at="2026-11-16T11:00:00-05:00"),
                            make_item(led, "felt-sense", "reel", "f", status="planned", at="2026-11-16T09:00:00+05:30")))
    j = client.post("/api/items/nw:n/posts/youtube/tick", json={"box": "scheduled", "on": True, "manual": True}).get_json()
    assert calls == [("nw:n", "youtube")] and j["write_back_warning"] == "Could not write."
    client.post("/api/items/fs:f/posts/instagram/tick", json={"box": "scheduled", "on": True})
    assert calls == [("nw:n", "youtube")]  # felt-sense has write_back off
    client.patch("/api/items/nw:n/posts/youtube", json={"notes": "just a note"})
    assert len(calls) == 1  # notes alone do not trigger write-back


def test_write_back_failure_keeps_ledger_change(client, store, monkeypatch):
    def boom(*a):
        raise OSError("locked")
    monkeypatch.setattr(writeback, "apply", boom)
    add(store, lambda led: make_item(led, "next-word", "short", "n", status="planned", at="2026-11-16T11:00:00-05:00"))
    j = client.post("/api/items/nw:n/posts/youtube/tick", json={"box": "scheduled", "on": True, "manual": True}).get_json()
    assert "locked" in j["write_back_warning"]
    assert store.read()["items"]["nw:n"]["posts"]["youtube"]["status"] == "scheduled"


def test_slots_and_free_slots(client, store):
    add(store, lambda led: (make_item(led, "felt-sense", "reel", "a", status={"instagram": ("planned", "2026-11-16T09:00:00+05:30")}),
                            make_item(led, "felt-sense", "reel", "b")))
    slots = client.get("/api/slots?from=2026-11-16&days=1").get_json()["slots"]
    ig = [s for s in slots if s["channel"] == "felt-sense" and s["platform"] == "instagram"]
    assert [s["item_id"] for s in ig] == ["fs:a", None]
    nw = [s for s in slots if s["channel"] == "next-word"]
    assert {s["kind"] for s in nw} == {"short"}  # Mon 16 Nov: no long slot
    free = client.get("/api/free-slots?item=fs:b&platform=instagram&count=3").get_json()["slots"]
    assert free == ["2026-11-15T18:00:00+05:30", "2026-11-16T18:00:00+05:30", "2026-11-17T09:00:00+05:30"]
    assert client.get("/api/slots?from=bad").status_code == 400


def test_sync_route(client):
    j = client.post("/api/sync").get_json()
    assert set(j) == {"added", "changed", "missing", "skipped", "state"}
    assert j["state"]["last_sync"] == "2026-11-15T10:00:00+05:30"


# ---------- path safety ----------

def test_open_and_media_inside_roots(client, store, roots, opened):
    folder = roots["felt-sense"] / "videos" / "new" / "a"
    folder.mkdir(parents=True)
    (folder / "a.mp4").write_bytes(b"0123456789")
    (folder / "cover.jpg").write_bytes(b"jpgdata")
    add(store, lambda led: make_item(led, "felt-sense", "reel", "a", src_dir=str(folder).replace("\\", "/")))
    assert client.post("/api/items/fs:a/open", json={"what": "folder"}).get_json() == {"ok": True}
    assert client.post("/api/items/fs:a/open", json={"what": "video"}).status_code == 200
    assert opened[0][0] == "explorer.exe" and opened[0][1].endswith("a")
    assert opened[1][1].startswith("/select,") and opened[1][1].endswith("a.mp4")
    assert client.get("/media/fs:a/cover").data == b"jpgdata"
    r = client.get("/media/fs:a/video", headers={"Range": "bytes=2-5"})
    assert r.status_code == 206 and r.data == b"2345"
    assert client.get("/media/fs:a/other").status_code == 404
    assert client.post("/api/items/fs:a/open", json={"what": "everything"}).status_code == 400


def test_open_and_media_outside_roots_refused(client, store, tmp_path, opened):
    outside = tmp_path / "elsewhere"
    outside.mkdir()
    (outside / "a.mp4").write_bytes(b"secret")
    (outside / "cover.jpg").write_bytes(b"secret")
    add(store, lambda led: make_item(led, "felt-sense", "reel", "a", src_dir=str(outside)))
    for what in ("folder", "video", "cover"):
        r = client.post("/api/items/fs:a/open", json={"what": what})
        assert r.status_code == 400, what
        assert "outside" in r.get_json()["error"]
    assert client.get("/media/fs:a/video").status_code == 400
    assert client.get("/media/fs:a/cover").status_code == 400
    assert opened == []


def test_dotdot_escape_refused(client, store, roots, tmp_path, opened):
    folder = roots["felt-sense"] / "a"
    folder.mkdir()
    (tmp_path / "secret.mp4").write_bytes(b"secret")

    def fn(led):
        it = make_item(led, "felt-sense", "reel", "a", src_dir=str(folder))
        it["source"]["video"] = "../../secret.mp4"
    add(store, fn)
    assert client.get("/media/fs:a/video").status_code == 400
    assert client.post("/api/items/fs:a/open", json={"what": "video"}).status_code == 400
    assert opened == []


def test_sibling_folder_with_same_prefix_refused(client, store, roots, tmp_path):
    sib = tmp_path / "studio-evil"
    sib.mkdir()
    (sib / "a.mp4").write_bytes(b"x")
    add(store, lambda led: make_item(led, "felt-sense", "reel", "a", src_dir=str(sib)))
    assert client.get("/media/fs:a/video").status_code == 400


def test_foreign_host_refused(client):
    r = client.get("/api/state", headers={"Host": "evil.example.com"})
    assert r.status_code == 400
    r = client.post("/api/sync", headers={"Origin": "http://evil.example.com"})
    assert r.status_code == 400


def test_binds_to_loopback_only():
    assert server.HOST == "127.0.0.1"
    assert "0.0.0.0" not in open(server.__file__, encoding="utf-8").read().replace('"0.0.0.0"', "").replace("Never 0.0.0.0", "")


def test_index_without_web_page(client):
    assert client.get("/").status_code == 200
