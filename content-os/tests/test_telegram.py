"""app/telegram.py and the /api/telegram routes. Telegram and ffmpeg are faked: nothing leaves the machine."""
import json
import time
import urllib.parse

import pytest

from app import server, telegram
from tests.conftest import NOW, make_item

TOKEN = "123456789:AAH" + "x" * 32


class FakeHTTP:
    def __init__(self, updates=None, fail=None):
        self.calls = []
        self.updates = updates if updates is not None else [
            {"message": {"chat": {"id": -5, "type": "group"}}},
            {"message": {"chat": {"id": 42, "type": "private", "first_name": "Owner"}}}]
        self.fail = fail

    def __call__(self, url, data, headers, timeout):
        method = url.rsplit("/", 1)[1]
        assert url.startswith(f"{telegram.API}/bot")
        fields = {}
        if data is not None and "urlencoded" in headers.get("Content-Type", ""):
            fields = dict(urllib.parse.parse_qsl(data.decode()))
        self.calls.append((method, fields, len(data or b"")))
        if self.fail == method:
            return {"ok": False, "description": "Unauthorized"}
        if method == "getMe":
            return {"ok": True, "result": {"username": "felt_bot"}}
        if method == "getUpdates":
            return {"ok": True, "result": self.updates}
        return {"ok": True, "result": {"message_id": len(self.calls)}}

    def methods(self):
        return [c[0] for c in self.calls]


def wait(tg):
    for _ in range(200):
        j = tg.job()
        if j and j["state"] != "sending":
            return j
        time.sleep(0.02)
    raise AssertionError("send did not finish")


def test_token_link_and_status(tmp_path):
    http = FakeHTTP()
    tg = telegram.Telegram(tmp_path, http=http)
    with pytest.raises(telegram.TelegramError):
        tg.set_token("not a token")
    st = tg.set_token(TOKEN)
    assert st["has_token"] and st["bot"] == "felt_bot" and not st["connected"]
    st = tg.link()
    assert st["connected"] and st["chat_name"] == "Owner"
    assert json.loads((tmp_path / "telegram" / "bot.json").read_text())["chat_id"] == 42  # the private chat only
    assert http.calls[-1][0] == "sendMessage" and http.calls[-1][1]["chat_id"] == "42"
    assert "token" not in st and TOKEN not in json.dumps(st)  # the token never comes back to the page


def test_link_without_start_and_bad_token(tmp_path):
    tg = telegram.Telegram(tmp_path, http=FakeHTTP(updates=[]))
    tg.set_token(TOKEN)
    with pytest.raises(telegram.TelegramError, match="press Start"):
        tg.link()
    tg2 = telegram.Telegram(tmp_path / "b", http=FakeHTTP(fail="getMe"))
    with pytest.raises(telegram.TelegramError, match="refused the bot token"):
        tg2.set_token(TOKEN)


def test_prepare_shrinks_big_videos(tmp_path, monkeypatch):
    monkeypatch.setattr(telegram, "LIMIT", 100)
    big = tmp_path / "a_voice-only.mp4"
    big.write_bytes(b"x" * 500)
    runs = []

    def fake_run(args, **kw):
        runs.append(args)
        out = args[-1]
        open(out, "wb").write(b"y" * (200 if "23" in args else 50))  # crf 23 still too big, crf 27 fits

        class R:
            returncode = 0
        return R()

    tg = telegram.Telegram(tmp_path, http=FakeHTTP(), which=lambda n: "ffmpeg", run=fake_run)
    out = tg.prepare(big)
    assert out.stat().st_size == 50 and "crf27" in out.name and len(runs) == 2
    assert big.stat().st_size == 500  # the original is untouched
    small = tmp_path / "s.mp4"
    small.write_bytes(b"x" * 10)
    assert tg.prepare(small) == small
    tg2 = telegram.Telegram(tmp_path / "c", http=FakeHTTP(), which=lambda n: None)
    with pytest.raises(telegram.TelegramError, match="ffmpeg"):
        tg2.prepare(big)


def test_send_day_messages(tmp_path):
    http = FakeHTTP()
    tg = telegram.Telegram(tmp_path, http=http)
    tg.set_token(TOKEN)
    tg.link()
    v = tmp_path / "v.mp4"
    v.write_bytes(b"video")
    entries = [{"item_id": "fs:a", "label": "Trial 1", "time": "6:00 PM", "title": "A", "caption": "Cap A",
                "video": v, "note": "Post as a Trial reel."},
               {"item_id": "fs:b", "label": "Main reel", "time": "7:00 PM", "title": "B", "caption": None,
                "video": None, "note": "Share to profile."}]
    http.calls.clear()
    tg.start("2026-12-01", "Tue 1 Dec", entries, NOW)
    j = wait(tg)
    assert j["state"] == "done" and j["done"] == 2
    assert http.methods() == ["sendMessage", "sendVideo", "sendMessage", "sendMessage"]
    assert "6:00 PM · Trial 1 · A" in http.calls[0][1]["text"]
    assert tg.sent()["2026-12-01"]["items"] == ["fs:a", "fs:b"]


@pytest.fixture
def tg_client(cfg, store, tmp_path):
    http = FakeHTTP()
    tg = telegram.Telegram(tmp_path / "tgdata", http=http)
    app = server.create_app(cfg, store, now_fn=lambda: NOW, opener=lambda *a: None, telegram_client=tg)
    app.config["TESTING"] = True
    return app.test_client(), tg, http


def test_routes_day_and_send(tg_client, store, roots):
    client, tg, http = tg_client
    day = client.get("/api/challenge").get_json()
    today = next(d for d in day["days"] if d["date"] == "2026-11-15")
    slot = next(t for t in today["targets"] if t["platform"] == "instagram")["slots"][-1]["at"]
    folder = roots["felt-sense"] / "videos" / "new" / "2026-11-15_reel"
    folder.mkdir(parents=True)
    (folder / "reel_voice-only.mp4").write_bytes(b"video")
    (folder / "caption.txt").write_text("The Title\n\nThe body.", encoding="utf-8")
    store.update(lambda led: make_item(led, "felt-sense", "reel", "2026-11-15_reel",
                                       status={"instagram": ("scheduled", slot)}, src_dir=str(folder)), by="seed")

    def arm(led):
        led["items"]["fs:2026-11-15_reel"]["posts"]["instagram"]["instagram"] = {"auto": True}
    store.update(arm, by="seed")

    r = client.get("/api/telegram/day?date=2026-11-15").get_json()
    assert r["status"]["connected"] is False
    e = r["entries"][0]
    assert e["label"] == "Main reel" and e["has_video"] and e["armed"] and r["armed"] == 1 and not r["problems"]
    assert "video" not in e and "caption" not in e
    assert client.post("/api/telegram/send", json={"date": "2026-11-15"}).status_code == 400  # not linked yet
    assert client.get("/api/telegram/day?date=1999-01-01").status_code == 400

    client.post("/api/telegram/token", json={"token": TOKEN})
    client.post("/api/telegram/link")
    r = client.post("/api/telegram/send", json={"date": "2026-11-15", "cancel_auto": True})
    assert r.status_code == 200
    assert wait(tg)["state"] == "done"
    post = store.read()["items"]["fs:2026-11-15_reel"]["posts"]["instagram"]
    assert post["status"] == "planned" and post["instagram"]["auto"] is False  # the auto-post was cancelled
    sent = [c for c in http.calls if c[0] == "sendMessage"]
    assert any(c[1].get("text") == "The Title\n\nThe body." for c in sent)
