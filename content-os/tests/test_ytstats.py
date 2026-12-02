"""YouTube numbers: the 8-a-day limit, batching, rows appended, and the routes.
No network: ytstats.http_request is a fake, and tokens come from a fake YouTube client."""
import json
from datetime import datetime, timedelta

import pytest

from app import server, timeutil, ytstats
from tests.conftest import IST, NOW, make_item


class FakeYT:
    def __init__(self, connected=("next-word",)):
        self.connected = set(connected)
        self.forced = []

    def status(self):
        return {c: {"enabled": True, "connected": c in self.connected, "channel_title": c, "has_client_secret": True,
                    "needs_reconnect": False, "can_update": False} for c in ("felt-sense", "next-word")}

    def access_token(self, channel, force=False):
        self.forced.append(force)
        return "tok-2" if force else "tok-1"


class FakeHTTP:
    def __init__(self):
        self.calls = []
        self.status = 200
        self.reject_first_token = False
        self.missing = set()

    def __call__(self, method, url, headers=None, data=None, timeout=60):
        self.calls.append((method, url, dict(headers or {})))
        if self.reject_first_token and headers.get("Authorization") == "Bearer tok-1":
            return 401, {}, b"{}"
        if self.status != 200:
            return self.status, {}, json.dumps({"error": {"message": "quotaExceeded"}}).encode()
        ids = url.split("id=", 1)[1].split("&")[0].split(",")
        items = [{"id": i, "statistics": {"viewCount": str(100 + n), "likeCount": str(n), "commentCount": "2"}}
                 for n, i in enumerate(ids) if i not in self.missing]
        return 200, {}, json.dumps({"items": items}).encode()


@pytest.fixture
def http(monkeypatch):
    fake = FakeHTTP()
    monkeypatch.setattr(ytstats, "http_request", fake)
    return fake


@pytest.fixture
def clock():
    return {"now": NOW}


@pytest.fixture
def yt():
    return FakeYT()


@pytest.fixture
def runner(cfg, store, yt, clock):
    return ytstats.StatsRunner(cfg, store, yt, lambda: clock["now"])


def posted(led, name, vid, channel="next-word", status="posted"):
    it = make_item(led, channel, "short" if channel == "next-word" else "reel", name,
                   status=status, at="2026-11-14T17:00:00-05:00")
    it["posts"]["youtube"]["youtube"] = {"video_id": vid, "publish_at": "2026-11-14T22:00:00Z"}
    return it


def add(store, fn):
    store.update(lambda led: fn(led), by="seed")


# ---------- the limit ----------

def test_first_run_is_allowed_and_recorded(runner, store, http, clock):
    add(store, lambda led: posted(led, "a", "vidA"))
    assert runner.allowed()
    r = runner.run()
    assert r["ran"] and r["updated"] == 1
    runs = json.loads((store.dir / "cache" / "stats-runs.json").read_text())["runs"]
    assert runs == [timeutil.to_iso(NOW)]


def test_three_hours_apart_and_eight_a_day(runner, store, http, clock):
    add(store, lambda led: posted(led, "a", "vidA"))
    clock["now"] = datetime(2026, 11, 15, 0, 0, tzinfo=IST)
    assert runner.run()["ran"]
    clock["now"] = datetime(2026, 11, 15, 2, 59, tzinfo=IST)
    r = runner.run()
    assert not r["ran"] and "3 hours" in r["message"]
    assert r["next_at"] == "2026-11-15T03:00:00+05:30"
    for h in (3, 6, 9, 12, 15, 18, 21):
        clock["now"] = datetime(2026, 11, 15, h, 0, tzinfo=IST)
        assert runner.run()["ran"]
    clock["now"] = datetime(2026, 11, 16, 0, 0, tzinfo=IST) - timedelta(minutes=1)   # 3 h after, but the day had 8
    r = runner.run()
    assert not r["ran"]
    assert r["next_at"] == "2026-11-16T00:00:00+05:30"
    clock["now"] = datetime(2026, 11, 16, 0, 5, tzinfo=IST)
    assert runner.run()["ran"]
    assert len(http.calls) == 9


def _fill_day(runner, clock, last):
    for h in (0, 3, 6, 9, 12, 15, 18):
        clock["now"] = datetime(2026, 11, 15, h, 30, tzinfo=IST)
        runner.run()
    clock["now"] = last
    runner.run()


def test_next_day_still_waits_three_hours(runner, store, http, clock):
    add(store, lambda led: posted(led, "a", "vidA"))
    _fill_day(runner, clock, datetime(2026, 11, 15, 22, 30, tzinfo=IST))
    assert runner.next_allowed() == datetime(2026, 11, 16, 1, 30, tzinfo=IST)


def test_days_follow_ist_not_utc(runner, store, http, clock):
    add(store, lambda led: posted(led, "a", "vidA"))
    _fill_day(runner, clock, datetime(2026, 11, 15, 21, 30, tzinfo=IST))   # the first (00:30) is still 14 Nov in UTC
    clock["now"] = datetime(2026, 11, 16, 0, 30, tzinfo=IST) - timedelta(minutes=1)
    assert not runner.allowed()                                         # eight on 15 Nov IST already


def test_broken_runs_file_counts_as_empty(runner, store, http):
    (store.dir / "cache").mkdir(parents=True, exist_ok=True)
    (store.dir / "cache" / "stats-runs.json").write_text("not json", encoding="utf-8")
    assert runner.allowed() and runner.runs() == []


# ---------- what is fetched and stored ----------

def test_rows_appended_with_the_stats_shape(runner, store, http):
    add(store, lambda led: posted(led, "a", "vidA"))
    runner.run()
    row = store.read()["items"]["nw:a"]["posts"]["youtube"]["stats"][0]
    assert row == {"views": 100, "likes": 0, "comments": 2, "taken_at": timeutil.to_iso(NOW), "by": "youtube"}
    method, url, headers = http.calls[0]
    assert method == "GET" and "part=statistics" in url and headers["Authorization"] == "Bearer tok-1"


def test_batches_of_fifty(runner, store, http):
    def fn(led):
        for i in range(120):
            posted(led, f"v{i:03d}", f"id{i:03d}")
    add(store, fn)
    r = runner.run()
    assert r["updated"] == 120
    sizes = [len(c[1].split("id=", 1)[1].split("&")[0].split(",")) for c in http.calls]
    assert sizes == [50, 50, 20]


def test_only_posted_youtube_posts_on_connected_channels(runner, store, http, yt):
    def fn(led):
        posted(led, "live", "vidLive")
        posted(led, "sched", "vidSched", status="scheduled")
        make_item(led, "next-word", "short", "noid", status="posted", at="2026-11-14T17:00:00-05:00")
        fs = make_item(led, "felt-sense", "reel", "fs1", status="posted", at="2026-11-14T18:00:00+05:30")
        fs["posts"]["youtube"]["youtube"] = {"video_id": "vidFS"}
    add(store, fn)
    runner.run()
    ids = http.calls[0][1].split("id=", 1)[1].split("&")[0].split(",")
    assert ids == ["vidLive"] and len(http.calls) == 1
    led = store.read()["items"]
    assert led["nw:sched"]["posts"]["youtube"].get("stats") == []
    assert led["fs:fs1"]["posts"]["youtube"].get("stats") == []    # Felt Sense YouTube is not connected


def test_a_video_youtube_does_not_return_gets_no_row(runner, store, http):
    add(store, lambda led: (posted(led, "a", "vidA"), posted(led, "b", "vidB")))
    http.missing = {"vidB"}
    assert runner.run()["updated"] == 1
    assert store.read()["items"]["nw:b"]["posts"]["youtube"]["stats"] == []


def test_expired_token_is_refreshed_once(runner, store, http, yt):
    add(store, lambda led: posted(led, "a", "vidA"))
    http.reject_first_token = True
    assert runner.run()["ran"]
    assert yt.forced == [False, True] and len(http.calls) == 2


def test_failure_is_not_recorded_and_nothing_is_written(runner, store, http):
    add(store, lambda led: posted(led, "a", "vidA"))
    http.status = 403
    r = runner.run()
    assert not r["ran"] and "quotaExceeded" in r["message"]
    assert not (store.dir / "cache" / "stats-runs.json").exists()
    assert store.read()["items"]["nw:a"]["posts"]["youtube"]["stats"] == []


def test_nothing_connected_makes_no_call(cfg, store, http, clock):
    r = ytstats.StatsRunner(cfg, store, FakeYT(connected=()), lambda: clock["now"])
    add(store, lambda led: posted(led, "a", "vidA"))
    assert r.run_if_allowed() is None
    assert r.run()["ran"] is False and http.calls == []


def test_owner_rows_carry_no_by(cfg, store):
    from app import model
    post = {"stats": []}
    model.add_stats(post, {"views": 3}, NOW)
    assert "by" not in post["stats"][0]
    with pytest.raises(model.ModelError):
        model.add_stats(post, {"by": "youtube"}, NOW)       # the owner cannot claim a row came from YouTube


def test_loop_runs_then_waits(runner, store, http):
    add(store, lambda led: posted(led, "a", "vidA"))
    waits = []

    class Stop:
        n = 0

        def is_set(self):
            self.n += 1
            return self.n > 2

    runner.loop(stop=Stop(), every=3600, sleep=waits.append)
    assert waits == [3600, 3600] and len(http.calls) == 1   # the second pass is refused by the limit


# ---------- routes ----------

@pytest.fixture
def client(cfg, store, yt, clock):
    app = server.create_app(cfg, store, now_fn=lambda: clock["now"], youtube_client=yt)
    app.config["TESTING"] = True
    return app.test_client()


def test_refresh_route_respects_the_limit(client, store, http):
    add(store, lambda led: posted(led, "a", "vidA"))
    st = client.get("/api/stats/status").get_json()
    assert st["allowed"] and st["last_run"] is None and st["channels"] == ["next-word"]
    r = client.post("/api/stats/refresh").get_json()
    assert r["ran"] and r["updated"] == 1 and r["state"]["items"][0]["posts"]["youtube"]["stats"][0]["by"] == "youtube"
    r2 = client.post("/api/stats/refresh").get_json()
    assert r2["ran"] is False and "state" not in r2 and r2["status"]["next_at"] == "2026-11-15T13:00:00+05:30"
    assert len(http.calls) == 1
