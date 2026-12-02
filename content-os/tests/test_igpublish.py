"""Instagram posting (app/igpublish.py + routes). All offline: igpublish.http_request is replaced."""
import copy
import json
import urllib.parse
from datetime import timedelta

import pytest

from app import igpublish, rules, server, timeutil
from app.store import load_config
from tests.conftest import NOW, REAL_CONFIG, make_item

TOKEN = "EAAsecret-publish-token-456"
IG_USER = "17841440022996315"
CAPTION = ("Nobody Checks on the Listener\n\nYou hold everyone's hardest nights.\n\n#feltsense #empath\n\n"
           "Sources:\n- Equity theory (1973).\n")


class Clock:
    def __init__(self, t):
        self.t = t

    def __call__(self):
        return self.t

    def sleep(self, s):
        self.t = self.t + timedelta(seconds=s)


class FakeMeta:
    """Graph API + rupload. `polls` = status codes returned in order by the container check."""

    def __init__(self, polls=("IN_PROGRESS", "FINISHED"), quota=0, publish_error=None, publish_oserror=False,
                 upload_status=200):
        self.calls = []
        self.polls = list(polls)
        self.quota = quota
        self.publish_error = publish_error
        self.publish_oserror = publish_oserror
        self.upload_status = upload_status

    def paths(self):
        return [(m, urllib.parse.urlparse(u).path) for m, u, *_ in self.calls]

    def __call__(self, method, url, headers=None, data=None, timeout=60):
        self.calls.append((method, url, headers or {}, data))
        u = urllib.parse.urlparse(url)
        path = u.path
        if u.netloc == "rupload.facebook.com":
            return self.upload_status, {}, json.dumps({"success": self.upload_status == 200}).encode()
        params = urllib.parse.parse_qs(u.query) if method == "GET" else urllib.parse.parse_qs((data or b"").decode())
        assert params["access_token"] == [TOKEN]
        if path.endswith("/content_publishing_limit"):
            return 200, {}, json.dumps({"data": [{"quota_usage": self.quota, "config": {"quota_total": 100}}]}).encode()
        if path.endswith(f"/{IG_USER}") and method == "GET":
            return 200, {}, json.dumps({"username": "the_felt.sense_studio", "id": IG_USER}).encode()
        if path.endswith(f"/{IG_USER}/media") and method == "POST":
            return 200, {}, json.dumps({"id": "C123", "uri": "https://rupload.facebook.com/ig-api-upload/v24.0/C123"}).encode()
        if path.endswith("/C123"):
            code = self.polls.pop(0) if len(self.polls) > 1 else self.polls[0]
            return 200, {}, json.dumps({"status_code": code, "status": "Error: bad video" if code == "ERROR" else ""}).encode()
        if path.endswith("/media_publish"):
            if self.publish_oserror:
                raise OSError("connection reset")
            if self.publish_error:
                return 400, {}, json.dumps({"error": {"message": f"{self.publish_error} token={TOKEN}"}}).encode()
            return 200, {}, json.dumps({"id": "M999"}).encode()
        if path.endswith("/M999"):
            return 200, {}, json.dumps({"permalink": "https://www.instagram.com/reel/ABC/",
                                        "timestamp": "2026-11-15T04:31:00+0000"}).encode()
        raise AssertionError(f"unexpected call {method} {url}")


@pytest.fixture
def igcfg(cfg):
    real = load_config(REAL_CONFIG)
    c = copy.deepcopy(cfg)
    fs = c["channels"]["felt-sense"]
    fs["platforms"]["instagram_trial"] = copy.deepcopy(real["channels"]["felt-sense"]["platforms"]["instagram_trial"])
    # Pin the rule limits these tests were written for (the owner's live trial schedule changes over time).
    fs["platforms"]["instagram_trial"].update(max_per_day=3, min_gap_hours=3)
    fs["instagram_api"] = {"enabled": True, "ig_user_id": IG_USER, "publish": True, "publish_grace_min": 10,
                           "reel_lab_page": "felt-sense"}
    return c


def make_folder(root, name="2026-11-21_fs-002b1", caption=CAPTION, voice=True):
    d = root / name
    d.mkdir()
    (d / f"{name}.mp4").write_bytes(b"main-video")
    if voice:
        (d / f"{name[11:]}_voice-only.mp4").write_bytes(b"\x00voice-only-video-bytes")
    (d / "caption.txt").write_text(caption, encoding="utf-8")
    (d / "script.json").write_text(json.dumps({"cover_t": 2.0}), encoding="utf-8")
    return d


@pytest.fixture
def env(igcfg, store, roots, monkeypatch):
    def go(trial=("planned", "2026-11-15T12:00:00+05:30"), main=("ready", None), fake=None, clock=None, **folder):
        fake = fake or FakeMeta()
        monkeypatch.setattr(igpublish, "http_request", fake)
        d = make_folder(roots["felt-sense"], **folder)

        def seed(led):
            it = make_item(led, "felt-sense", "reel", "2026-11-21_fs-002b1", title="Nobody Checks on the Listener",
                           platforms=["instagram", "instagram_trial"],
                           status={"instagram_trial": trial, "instagram": main}, src_dir=str(d))
            it["source"]["copy_file"] = "caption.txt"
        store.update(seed, by="owner")
        clock = clock or Clock(NOW)
        lab = []
        pub = igpublish.Publisher(igcfg, store, clock, lambda ch: TOKEN, sleep=clock.sleep, spawn=lambda fn: fn(),
                                  lab_run=lambda args: (lab.append(args), (0, "FS-002B1: trial posted"))[1])
        return pub, fake, clock, lab
    return go


IID = "fs:2026-11-21_fs-002b1"


def post_of(store, p="instagram_trial"):
    return store.read()["items"][IID]["posts"][p]


# ---------- pure helpers ----------

def test_variant_id_from_folder():
    assert igpublish.variant_id({"source": {"dir": "D:/x/2026-11-21_fs-002b1"}}) == "FS-002B1"
    assert igpublish.variant_id({"source": {"dir": "D:/x/2026-11-16_pattern-empath"}}) is None


def test_container_params_trial_vs_main():
    t = igpublish.container_params("instagram_trial", "cap", 2000)
    assert t["media_type"] == "REELS" and t["upload_type"] == "resumable"
    assert json.loads(t["trial_params"]) == {"graduation_strategy": "MANUAL"} and "share_to_feed" not in t
    assert t["thumb_offset"] == "2000"
    m = igpublish.container_params("instagram", "cap", None)
    assert "trial_params" not in m and m["share_to_feed"] == "true" and "thumb_offset" not in m


def test_caption_drops_sources(tmp_path):
    d = make_folder(tmp_path)
    cap = igpublish.build_caption({"source": {"dir": str(d), "copy_file": "caption.txt"}})
    assert cap.startswith("Nobody Checks on the Listener\n\nYou hold") and "Sources" not in cap and "1973" not in cap


def test_voice_only_file_is_required(tmp_path):
    d = make_folder(tmp_path, voice=False)
    with pytest.raises(igpublish.IGPublishError, match="voice-only"):
        igpublish.find_video({"source": {"dir": str(d)}})


# ---------- post now ----------

def test_post_now_full_sequence(env, store):
    pub, fake, clock, lab = env()
    pub.start(IID, "instagram_trial")
    assert pub.get_progress(IID, "instagram_trial")["state"] == "done"
    paths = fake.paths()
    assert ("POST", f"/v24.0/{IG_USER}/media") in paths and ("POST", f"/v24.0/{IG_USER}/media_publish") in paths
    assert paths.index(("POST", f"/v24.0/{IG_USER}/media")) < paths.index(("POST", f"/v24.0/{IG_USER}/media_publish"))
    # container: REELS + resumable + trial params, caption without Sources
    _, _, _, data = next(c for c in fake.calls if c[1].endswith(f"{IG_USER}/media"))
    form = urllib.parse.parse_qs(data.decode())
    assert form["media_type"] == ["REELS"] and form["upload_type"] == ["resumable"]
    assert json.loads(form["trial_params"][0]) == {"graduation_strategy": "MANUAL"}
    assert "Sources" not in form["caption"][0]
    # rupload: OAuth header, offset 0, file size, the voice-only bytes
    up = next(c for c in fake.calls if "rupload" in c[1])
    assert up[2]["Authorization"] == f"OAuth {TOKEN}" and up[2]["offset"] == "0"
    assert up[2]["file_size"] == str(len(b"\x00voice-only-video-bytes")) and up[3] == b"\x00voice-only-video-bytes"
    # polled twice (IN_PROGRESS, FINISHED)
    assert sum(1 for m, u, *_ in fake.calls if m == "GET" and u.split("?")[0].endswith("/C123")) == 2
    post = post_of(store)
    assert post["status"] == "posted" and post["instagram"]["media_id"] == "M999"
    assert post["instagram"]["permalink"] == post["url"] == "https://www.instagram.com/reel/ABC/"
    assert post["posted_at"] == "2026-11-15T10:01:00+05:30" and post["instagram"]["trial"] is True
    assert lab == [["posted", "felt-sense", "FS-002B1", "--at", "2026-11-15 10:01"]]
    assert "trial posted" in post["instagram"]["reel_lab"]


def test_main_post_has_no_trial_params_and_no_reel_lab(env, store):
    pub, fake, _, lab = env(trial=("skipped", None), main=("planned", "2026-11-15T19:30:00+05:30"))
    pub.start(IID, "instagram")
    _, _, _, data = next(c for c in fake.calls if c[1].endswith(f"{IG_USER}/media"))
    form = urllib.parse.parse_qs(data.decode())
    assert "trial_params" not in form and form["share_to_feed"] == ["true"]
    assert post_of(store, "instagram")["status"] == "posted" and lab == []


def test_processing_error_publishes_nothing(env, store):
    pub, fake, _, _ = env(fake=FakeMeta(polls=("IN_PROGRESS", "ERROR")))
    pub.start(IID, "instagram_trial")
    pr = pub.get_progress(IID, "instagram_trial")
    assert pr["state"] == "failed" and "ERROR" in pr["message"]
    assert not any(p.endswith("/media_publish") for _, p in fake.paths())
    post = post_of(store)
    assert post["status"] == "planned" and "ERROR" in post["instagram"]["error"]


def test_quota_used_up(env, store):
    pub, fake, _, _ = env(fake=FakeMeta(quota=100))
    pub.start(IID, "instagram_trial")
    assert "limit" in pub.get_progress(IID, "instagram_trial")["message"]
    assert not any(p.endswith(f"{IG_USER}/media") for _, p in fake.paths())


def test_publish_error_is_masked_and_cleared(env, store):
    pub, _, _, _ = env(fake=FakeMeta(publish_error="Media ID is not available"))
    pub.start(IID, "instagram_trial")
    msg = pub.get_progress(IID, "instagram_trial")["message"]
    assert "not available" in msg and TOKEN not in msg
    ig = post_of(store)["instagram"]
    assert "publishing" not in ig and not ig.get("needs_check") and TOKEN not in json.dumps(store.read())


def test_no_answer_on_publish_flags_check_and_never_retries(env, store, igcfg):
    pub, fake, clock, _ = env(fake=FakeMeta(publish_oserror=True))
    pub.start(IID, "instagram_trial")
    ig = post_of(store)["instagram"]
    assert ig["needs_check"] and ig["publishing"]["container_id"] == "C123"
    probs = pub.problems(store.read()["items"][IID], "instagram_trial")
    assert any("got no answer" in p for p in probs)
    codes = [w["code"] for w in rules.compute(igcfg, store.read(), clock())]
    assert "ig_needs_check" in codes
    pub.clear_check(IID, "instagram_trial")
    assert not pub.problems(store.read()["items"][IID], "instagram_trial")


def test_never_twice(env, store):
    pub, fake, _, _ = env()
    pub.start(IID, "instagram_trial")
    n = len(fake.calls)
    pub.start(IID, "instagram_trial")
    assert "already on Instagram" in pub.get_progress(IID, "instagram_trial")["message"]
    assert len(fake.calls) == n
    assert post_of(store)["instagram"]["media_id"] == "M999"


def test_winner_main_post_is_blocked(env, store):
    pub, _, _, _ = env(trial=("posted", "2026-11-14T08:00:00+05:30"), main=("planned", "2026-11-15T19:30:00+05:30"))
    probs = pub.problems(store.read()["items"][IID], "instagram")
    assert any("Share to profile" in p for p in probs)


def test_max_per_day_rule(env, store):
    pub, _, _, _ = env()

    def more(led):
        for i, h in enumerate(("08:00", "12:00", "15:00")):
            make_item(led, "felt-sense", "reel", f"other{i}", platforms=["instagram_trial"],
                      status={"instagram_trial": ("posted", f"2026-11-15T{h}:00+05:30")})
    store.update(more, by="owner")
    when = timeutil.parse_dt("2026-11-15T18:30:00+05:30")
    probs = pub.problems(store.read()["items"][IID], "instagram_trial", when)
    assert any("3 of 3" in p for p in probs)


# ---------- scheduling ----------

def test_armed_post_goes_out_at_its_slot(env, store):
    clock = Clock(NOW)                               # 10:00 IST, slot 12:00
    pub, fake, clock, lab = env(clock=clock)
    pub.arm(IID, "instagram_trial")
    post = post_of(store)
    assert post["status"] == "scheduled" and post["instagram"]["auto"] is True
    assert pub.tick() == [] and fake.calls == []    # too early: nothing happens
    clock.t = NOW + timedelta(hours=1, minutes=46)  # 11:46, inside the 15-minute lead
    fake.calls.clear()
    pub.tick()
    assert pub.get_progress(IID, "instagram_trial")["state"] == "done"
    # the worker slept until the slot before publishing
    assert clock() >= timeutil.parse_dt("2026-11-15T12:00:00+05:30")
    post = post_of(store)
    assert post["status"] == "posted" and post["instagram"]["slot"] == "2026-11-15T12:00:00+05:30"
    assert lab


def test_missed_slot_is_not_posted_and_warns(env, store, igcfg):
    clock = Clock(NOW)
    pub, fake, clock, lab = env(clock=clock)
    pub.arm(IID, "instagram_trial")
    clock.t = NOW + timedelta(hours=2, minutes=11)  # 12:11: 11 minutes late, grace is 10
    lines = pub.tick()
    assert any("missed" in s for s in lines)
    assert not any("rupload" in c[1] or c[1].endswith("/media_publish") for c in fake.calls)
    post = post_of(store)
    assert post["status"] == "planned" and post["instagram"]["missed"] == "2026-11-15T12:00:00+05:30"
    assert post["instagram"]["auto"] is False and lab == []
    codes = [w["code"] for w in rules.compute(igcfg, store.read(), clock())]
    assert "ig_missed_slot" in codes and "overdue" not in codes
    assert pub.tick() == []                          # never retried


def test_cancelled_before_slot_publishes_nothing(env, store):
    clock = Clock(NOW + timedelta(hours=1, minutes=50))
    pub, fake, clock, _ = env(clock=clock)
    pub.arm(IID, "instagram_trial")
    real_sleep = clock.sleep

    def sleep_and_cancel(s):
        real_sleep(s)
        store.update(lambda led: led["items"][IID]["posts"]["instagram_trial"]["instagram"].update(auto=False), by="owner")
    pub.sleep = sleep_and_cancel
    pub.tick()
    assert not any(c[1].endswith("/media_publish") for c in fake.calls)
    assert "cancelled" in pub.get_progress(IID, "instagram_trial")["message"]


def test_arm_refuses_past_time(env):
    pub, _, _, _ = env(trial=("planned", "2026-11-15T08:00:00+05:30"))
    with pytest.raises(igpublish.IGPublishError, match="past"):
        pub.arm(IID, "instagram_trial")


# ---------- routes ----------

@pytest.fixture
def client(env, igcfg, store):
    def go(**kw):
        pub, fake, clock, lab = env(**kw)
        app = server.create_app(igcfg, store, now_fn=clock, opener=lambda a: None, ig_publisher=pub)
        return app.test_client(), pub, fake
    return go


def test_routes_preview_publish_schedule(client, store):
    c, pub, fake = client()
    base = f"/api/items/{IID}/posts/instagram_trial/instagram"
    pv = c.get(f"{base}/preview").get_json()
    assert pv["username"] == "the_felt.sense_studio" and pv["trial"] and pv["file"].endswith("_voice-only.mp4")
    assert pv["problems"] == [] and pv["thumb_offset_ms"] == 2000 and TOKEN not in json.dumps(pv)
    r = c.post(f"{base}/publish", json={"confirm_username": "someone_else"})
    assert r.status_code == 400 and "does not match" in r.get_json()["error"]
    assert not any("rupload" in x[1] for x in fake.calls)
    r = c.post(f"{base}/schedule", json={"confirm_username": "the_felt.sense_studio"})
    assert r.status_code == 200 and r.get_json()["item"]["posts"]["instagram_trial"]["instagram"]["auto"] is True
    r = c.post(f"{base}/unschedule", json={})
    assert r.get_json()["item"]["posts"]["instagram_trial"]["status"] == "planned"
    r = c.post(f"{base}/publish", json={"confirm_username": "@the_felt.sense_studio"})
    assert r.status_code == 200 and r.get_json()["progress"]["state"] == "done"
    assert c.get(f"{base}/publish").get_json()["progress"]["media_id"] == "M999"
    st = c.get("/api/state").get_json()
    assert TOKEN not in json.dumps(st)


def test_plain_untick_cancels_auto_post(client, store):
    c, pub, _ = client()
    base = f"/api/items/{IID}/posts/instagram_trial"
    c.post(f"{base}/instagram/schedule", json={"confirm_username": "the_felt.sense_studio"})
    c.post(f"{base}/tick", json={"box": "scheduled", "on": False})
    assert post_of(store)["instagram"]["auto"] is False


def test_routes_refuse_non_instagram_platform(client):
    c, _, _ = client()
    r = c.get(f"/api/items/{IID}/posts/youtube/instagram/preview")
    assert r.status_code == 404


# ---------- upload in pieces (2026-12-01: one big request was dropped by Instagram on a slow line) ----------

class ChunkMeta(FakeMeta):
    """rupload answers 206 PartialRequestError until it has every byte, then 200."""

    def __init__(self, **kw):
        super().__init__(**kw)
        self.got = b""

    def __call__(self, method, url, headers=None, data=None, timeout=60):
        if urllib.parse.urlparse(url).netloc == "rupload.facebook.com":
            self.calls.append((method, url, headers or {}, data))
            assert int(headers["offset"]) == len(self.got)
            self.got += data
            if len(self.got) < int(headers["file_size"]):
                return 206, {}, json.dumps({"debug_info": {"retriable": True, "type": "PartialRequestError"}}).encode()
            return 200, {}, json.dumps({"success": True, "message": "Upload Successful."}).encode()
        return super().__call__(method, url, headers, data, timeout)


def test_upload_goes_in_pieces(env, store, monkeypatch):
    monkeypatch.setattr(igpublish, "CHUNK", 5)
    fake = ChunkMeta()
    pub, fake, clock, lab = env(fake=fake)
    pub.start(IID, "instagram_trial")
    assert pub.get_progress(IID, "instagram_trial")["state"] == "done"
    ups = [c for c in fake.calls if "rupload" in c[1]]
    assert [c[2]["offset"] for c in ups] == ["0", "5", "10", "15", "20"]
    assert fake.got == b"\x00voice-only-video-bytes"


def test_big_files_are_shrunk_first(env, store, monkeypatch, tmp_path):
    monkeypatch.setattr(igpublish, "SHRINK_OVER", 3)
    small = tmp_path / "small.mp4"
    small.write_bytes(b"tiny")
    pub, fake, clock, lab = env()
    seen = []
    pub.shrink = lambda v: (seen.append(v.name), small)[1]
    pub.start(IID, "instagram_trial")
    assert pub.get_progress(IID, "instagram_trial")["state"] == "done"
    assert seen == ["fs-002b1_voice-only.mp4"]
    assert next(c for c in fake.calls if "rupload" in c[1])[3] == b"tiny"
