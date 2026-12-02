"""Instagram numbers (app/igstats.py). All offline: igstats.http_request is replaced."""
import json
import urllib.parse
from datetime import timedelta

import pytest

from app import igstats
from tests.conftest import NOW, make_item

TOKEN = "EAAsecret-token-value-123"


def media(mid, ts, caption, shared, permalink=None):
    return {"id": mid, "timestamp": ts, "caption": caption, "is_shared_to_feed": shared,
            "permalink": permalink or f"https://www.instagram.com/reel/{mid}/", "media_product_type": "REELS"}


def insights(views=1000, avg_ms=7091):
    names = {"views": views, "reach": views - 100, "likes": 40, "comments": 2, "saved": 21, "shares": 3,
             "total_interactions": 66, "ig_reels_avg_watch_time": avg_ms, "ig_reels_video_view_total_time": 999}
    return {"data": [{"name": k, "values": [{"value": v}]} for k, v in names.items()]}


class FakeIG:
    def __init__(self, items, fail_insights=()):
        self.items = items
        self.fail = set(fail_insights)
        self.urls = []

    def __call__(self, method, url, headers=None, data=None, timeout=60):
        self.urls.append(url)
        path = urllib.parse.urlparse(url).path
        q = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
        assert q["access_token"] == [TOKEN]
        if path.endswith("/media"):
            return 200, {}, json.dumps({"data": self.items}).encode()
        if path.endswith("/insights"):
            mid = path.split("/")[-2]
            if mid in self.fail:
                return 400, {}, json.dumps({"error": {"message": f"bad metric for token {TOKEN}"}}).encode()
            return 200, {}, json.dumps(insights()).encode()
        return 200, {}, json.dumps({"username": "the_felt.sense_studio", "followers_count": 1153, "media_count": 11}).encode()


@pytest.fixture
def setup(cfg, store, tmp_path, monkeypatch):
    def go(items, fail=()):
        fake = FakeIG(items, fail)
        monkeypatch.setattr(igstats, "http_request", fake)
        (store.dir / "instagram").mkdir(parents=True, exist_ok=True)
        (store.dir / "instagram" / "felt-sense-token.txt").write_text(TOKEN + "\n", encoding="utf-8")
        runner = igstats.InstagramStats(cfg, store, lambda: NOW)
        return runner, fake
    return go


def seed(store, fn):
    store.update(lambda led: fn(led), by="owner")


def test_norm_and_same_text():
    assert igstats.norm("Why You Don't Just Leave") == "whyyoudontjustleave"
    assert igstats.same_text("whyyoudontjustleave", "whyyoudontjustleaveextra")
    assert not igstats.same_text("short", "short")  # too short to trust


def test_match_trial_vs_main_and_unmatched(ledger):
    make_item(ledger, "felt-sense", "reel", "pattern", title="The Pattern-Recognizing Empath", shelf="new",
              platforms=["instagram", "instagram_trial", "youtube"])
    m = [media("1", "2026-11-19T01:53:00+0000", "The Pattern-Recognizing Empath\n\nmore", False),
         media("2", "2026-11-19T14:54:00+0000", "The Pattern-Recognizing Empath", True),
         media("3", "2026-11-15T07:05:00+0000", "We all are one, if it hurts you", False)]
    links, unmatched = igstats.match(ledger, "felt-sense", m, "Asia/Kolkata")
    got = {(l["media"]["id"], l["platform"], l["how"]) for l in links}
    assert got == {("1", "instagram_trial", "caption"), ("2", "instagram", "caption")}
    assert [u["id"] for u in unmatched] == ["3"]


def test_match_prefers_new_shelf_over_old_duplicate_titles(ledger):
    make_item(ledger, "felt-sense", "reel", "old", title="You Just Know Why She's Crying", shelf="old",
              platforms=["instagram", "instagram_trial"])
    make_item(ledger, "felt-sense", "reel", "v2", title="You Just Know Why She's Crying", shelf="new",
              platforms=["instagram", "instagram_trial"])
    links, _ = igstats.match(ledger, "felt-sense", [media("9", "2026-11-15T04:33:00+0000", "You Just Know Why She's Crying", False)], "Asia/Kolkata")
    assert links[0]["item_id"] == "fs:v2" and links[0]["platform"] == "instagram_trial"


def test_graduated_trial_links_main_post(ledger):
    it = make_item(ledger, "felt-sense", "reel", "a1", title="Some Long Reel Title Here", shelf="new",
                   platforms=["instagram", "instagram_trial"])
    it["posts"]["instagram_trial"]["instagram"] = {"media_id": "5"}
    links, _ = igstats.match(ledger, "felt-sense", [media("5", "2026-11-27T02:30:00+0000", "Some Long Reel Title Here", True)], "Asia/Kolkata")
    assert {(l["platform"], l["how"]) for l in links} == {("instagram_trial", "linked"), ("instagram", "graduated")}


def test_run_imports_token_links_corrects_time_and_adds_stats(setup, store):
    seed(store, lambda led: make_item(led, "felt-sense", "reel", "leave", title="Why You Don't Just Leave", shelf="new",
                                      platforms=["instagram", "instagram_trial", "youtube"],
                                      status={"instagram_trial": ("posted", "2026-11-20T09:27:00+05:30")}))
    runner, fake = setup([media("17878", "2026-11-20T15:57:31+0000", "Why You Don't Just Leave", False)])
    r = runner.run(manual=True)
    assert r["ran"] and r["updated"] == 1 and r["linked"] == 1
    assert not (store.dir / "instagram" / "felt-sense-token.txt").exists()
    assert json.loads((store.dir / "instagram" / "felt-sense.json").read_text())["token"] == TOKEN
    post = store.read()["items"]["fs:leave"]["posts"]["instagram_trial"]
    assert post["instagram"]["media_id"] == "17878"
    assert post["posted_at"].startswith("2026-11-20T21:27")   # 15:57 UTC = 21:27 IST
    row = post["stats"][-1]
    assert row["by"] == "instagram" and row["views"] == 1000 and row["saves"] == 21 and row["avg_watch_s"] == 7.1
    assert row["reach"] == 900
    # second manual run inside 10 minutes is refused; links are kept, not re-made
    assert runner.run(manual=True)["ran"] is False


def test_token_never_leaks(setup, store):
    seed(store, lambda led: make_item(led, "felt-sense", "reel", "x", title="A Reel With A Long Enough Title",
                                      shelf="new", platforms=["instagram", "instagram_trial"]))
    runner, _ = setup([media("1", "2026-11-14T12:30:00+0000", "A Reel With A Long Enough Title", True)], fail=["1"])
    r = runner.run(manual=True)
    blob = json.dumps(r) + json.dumps(runner.status()) + json.dumps(store.read())
    assert TOKEN not in blob
    assert any("***" in e for e in r["errors"])


def test_unmatched_cached_and_counted(setup, store):
    runner, _ = setup([media("3", "2026-11-15T07:05:00+0000", "We all are one, if it hurts you", False)])
    r = runner.run(manual=True)
    assert r["unmatched"] == 1
    assert runner.status()["unmatched"] == 1
    assert runner.unmatched()[0]["trial"] is True


def test_limit_twice_a_day(setup, store):
    runner, _ = setup([])
    runner._record(NOW - timedelta(hours=1))
    assert not runner.allowed()                       # 6 h gap
    assert not runner.allowed(manual=True) is False   # manual only needs 10 minutes
    runner._record(NOW - timedelta(hours=8))
    assert runner.next_allowed() > NOW


def test_not_connected(cfg, store):
    r = igstats.InstagramStats(cfg, store, lambda: NOW).run(manual=True)
    assert r["ran"] is False and "not connected" in r["message"]


def test_never_links_a_reel_to_a_video_made_after_it(ledger):
    old = make_item(ledger, "felt-sense", "reel", "old-pattern", title="The Pattern-Recognizing Empath", shelf="new",
                    platforms=["instagram", "instagram_trial"])
    old["made"] = "2026-11-16"
    new = make_item(ledger, "felt-sense", "reel", "fs-001a1", title="The Pattern-Recognizing Empath", shelf="new",
                    platforms=["instagram", "instagram_trial"],
                    status={"instagram_trial": ("planned", "2026-11-27T08:00:00+05:30")})
    new["made"] = "2026-11-20"
    links, _ = igstats.match(ledger, "felt-sense", [media("7", "2026-11-19T01:53:00+0000", "The Pattern-Recognizing Empath", False)], "Asia/Kolkata")
    assert [(l["item_id"], l["platform"]) for l in links] == [("fs:old-pattern", "instagram_trial")]
