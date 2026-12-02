"""Phase 1 (2026-11-30): lab projects, tags, stories, the extended Instagram fetch, numbers by age, read routes."""
import json

import pytest

from app import igstats, model, probe, projects, server, stories, sync
from tests.conftest import NOW, make_item
from tests.test_igstats import TOKEN, FakeIG, media


# ---------- helpers ----------

def lab_tree(tmp_path):
    """A small insta-animation lab: projects/ in four stages and two packages in videos/."""
    lab = tmp_path / "lab"
    p = lab / "projects"
    (p / "H_concept").mkdir(parents=True)
    (p / "H_concept" / "concept.md").write_text("idea", encoding="utf-8")
    (p / "S_scripted").mkdir()
    (p / "S_scripted" / "script.json").write_text(json.dumps({"title": "Scripted"}), encoding="utf-8")
    (p / "V_voiced" / "data").mkdir(parents=True)
    (p / "V_voiced" / "script.json").write_text("{}", encoding="utf-8")
    (p / "V_voiced" / "data" / "words.json").write_text("[]", encoding="utf-8")
    for name in ("R04_over_giving", "D_home"):
        (p / name / "renders").mkdir(parents=True)
        (p / name / "script.json").write_text(json.dumps({
            "title": name, "series": "two_hearts", "script_method": "classic",
            "reel_lab": {"variant": "recreate-30", "hook_type": "verdict"}}), encoding="utf-8")
        (p / name / "renders" / f"{name}.mp4").write_bytes(b"x")
    v = lab / "videos"
    for pkg, proj in (("2026-11-30_R04_over_giving", "R04_over_giving"), ("2026-11-24_D_home_v3", "D_home")):
        (v / pkg).mkdir(parents=True)
        (v / pkg / "script.json").write_text((p / proj / "script.json").read_text(encoding="utf-8"), encoding="utf-8")
        (v / pkg / f"{proj}.mp4").write_bytes(b"x" * 20)
        (v / pkg / "caption.txt").write_text(f"{proj} title\n\nbody", encoding="utf-8")
    return lab


def lab_cfg(cfg, lab):
    fs = cfg["channels"]["felt-sense"]
    fs["extra_shelves"] = [{"dir": str(lab / "videos"), "shelf": "new"}]
    fs["lab_projects"] = str(lab / "projects")
    return cfg


def lab_item(ledger, name, folder, variant=None, made="2026-11-28", tmp=None):
    it = make_item(ledger, "felt-sense", "reel", folder, src_dir=f"/lab/videos/{folder}")
    it["made"] = made
    if variant:
        it["tags"] = {"variant": variant}
    ledger.setdefault("projects", {})[f"felt-sense:{name}"] = {"channel": "felt-sense", "name": name}
    it["project"] = f"felt-sense:{name}"
    return it


# ---------- projects + tags through sync ----------

@pytest.fixture(autouse=True)
def no_ffprobe(monkeypatch):
    monkeypatch.setattr(probe, "duration", lambda path: 12.5)

def test_sync_reads_lab_projects_stages_and_links_packages(cfg, ledger, tmp_path):
    lab = lab_tree(tmp_path)
    c = lab_cfg(cfg, lab)
    sync.run(c, ledger)
    p = ledger["projects"]
    assert p["felt-sense:H_concept"]["stage"] == "concept"
    assert p["felt-sense:S_scripted"]["stage"] == "scripted" and p["felt-sense:S_scripted"]["title"] == "Scripted"
    assert p["felt-sense:V_voiced"]["stage"] == "voiced"
    assert p["felt-sense:R04_over_giving"]["stage"] == "packaged"
    assert p["felt-sense:R04_over_giving"]["item_id"] == "fs:2026-11-30_R04_over_giving"
    assert ledger["items"]["fs:2026-11-24_D_home_v3"]["project"] == "felt-sense:D_home"  # _v3 package -> D_home
    tags = projects.tags_of(ledger["items"]["fs:2026-11-30_R04_over_giving"])
    assert tags["series"] == "two_hearts" and tags["script_method"] == "classic" and tags["engine"] == "lab"
    assert tags["hook_type"] == "verdict" and tags["length_s"] == 12.5


def test_owner_experiment_flag_survives_a_rescan(cfg, ledger, tmp_path):
    c = lab_cfg(cfg, lab_tree(tmp_path))
    sync.run(c, ledger)
    ledger["projects"]["felt-sense:S_scripted"]["experiment"] = True
    sync.run(c, ledger)
    assert ledger["projects"]["felt-sense:S_scripted"]["experiment"] is True


def test_lab_package_without_caption_arrives_skipped(cfg, ledger, tmp_path):
    lab = lab_tree(tmp_path)
    (lab / "videos" / "2026-11-30_R04_over_giving" / "caption.txt").unlink()
    sync.run(lab_cfg(cfg, lab), ledger)
    posts = ledger["items"]["fs:2026-11-30_R04_over_giving"]["posts"]
    assert {p["status"] for p in posts.values()} == {"skipped"}


def test_tag_edits_override_and_remove(ledger):
    it = make_item(ledger, "felt-sense", "reel", "a")
    it["tags"] = {"series": "why_you", "hook_type": "verdict"}
    it["tag_edits"] = {"hook_type": "promise + mirror", "series": None}
    assert projects.tags_of(it) == {"hook_type": "promise + mirror"}


# ---------- stories ----------

def story_ledger(ledger):
    lab_item(ledger, "N_strong_one", "2026-11-28_N_strong_one", made="2026-11-28")
    lab_item(ledger, "R01_strong_one", "2026-11-29_R01_strong_one", made="2026-11-29")
    lab_item(ledger, "M_weapon_hurts_you", "2026-11-28_M_weapon_hurts_you")
    lab_item(ledger, "M2_weapon_open_loop", "2026-11-29_M2_weapon_open_loop",
             variant="open-loop-test-1 (re-make of M_weapon_hurts_you)", made="2026-11-29")
    lab_item(ledger, "M3_weapon_stop", "2026-11-29_M3_weapon_stop", variant="open-loop-test-1b (M2 + STOP)", made="2026-11-29")
    lab_item(ledger, "J_empath_reads_room", "2026-11-28_J_empath_reads_room")
    lab_item(ledger, "R03_reads_room", "2026-11-29_R03_reads_room", made="2026-11-29")
    lab_item(ledger, "E_2am_friend", "2026-11-24_E_2am_friend", made="2026-11-24")
    lab_item(ledger, "R02_2am_call", "2026-11-29_R02_2am_call", made="2026-11-29")
    lab_item(ledger, "A_baseline", "2026-11-24_A_baseline", variant="FS-004C3")
    for name in ("2026-11-22_fs-004c3", "2026-11-22_fs-004c1", "2026-11-20_fs-001a1", "2026-11-13_social-hangover",
                 "2026-11-13_social-hangover-v2"):
        it = make_item(ledger, "felt-sense", "reel", name, src_dir=f"/studio/videos/new/{name}")
        it["made"] = name[:10]
    make_item(ledger, "next-word", "short", "S01-thing")
    return ledger


def test_stories_are_inferred(ledger):
    stories.apply(story_ledger(ledger))
    s = {i: it["story"] for i, it in ledger["items"].items()}
    assert s["fs:2026-11-29_R01_strong_one"] == s["fs:2026-11-28_N_strong_one"]                # name suffix
    assert s["fs:2026-11-29_M2_weapon_open_loop"] == s["fs:2026-11-28_M_weapon_hurts_you"]     # "re-make of"
    assert s["fs:2026-11-29_M3_weapon_stop"] == s["fs:2026-11-28_M_weapon_hurts_you"]          # code M3 -> M
    assert s["fs:2026-11-29_R03_reads_room"] == s["fs:2026-11-28_J_empath_reads_room"]
    assert s["fs:2026-11-29_R02_2am_call"] != s["fs:2026-11-24_E_2am_friend"]                  # not provable
    assert s["fs:2026-11-24_A_baseline"] == s["fs:2026-11-22_fs-004c3"] == s["fs:2026-11-22_fs-004c1"] == "s:fs-004c"
    assert s["fs:2026-11-20_fs-001a1"] == "s:fs-001a"
    assert s["fs:2026-11-13_social-hangover-v2"] == s["fs:2026-11-13_social-hangover"]
    assert s["nw:S01-thing"] == "s:s01-thing"
    st = ledger["stories"][s["fs:2026-11-28_N_strong_one"]]
    assert st["cuts"] == ["fs:2026-11-28_N_strong_one", "fs:2026-11-29_R01_strong_one"]   # oldest cut first
    assert all(it["story_by"] == "inferred" for it in ledger["items"].values())


def test_owner_story_wins_and_auto_undoes_it(ledger):
    stories.apply(story_ledger(ledger))
    e = ledger["items"]["fs:2026-11-24_E_2am_friend"]["story"]
    sid = stories.set_story(ledger, "fs:2026-11-29_R02_2am_call", "fs:2026-11-24_E_2am_friend", title="The 2 AM friend")
    assert sid == e and ledger["stories"][e]["title"] == "The 2 AM friend"
    stories.apply(ledger)  # a later sync keeps the owner's choice and title
    assert ledger["items"]["fs:2026-11-29_R02_2am_call"]["story"] == e
    assert ledger["items"]["fs:2026-11-29_R02_2am_call"]["story_by"] == "owner"
    assert ledger["stories"][e]["title"] == "The 2 AM friend"
    new = stories.set_story(ledger, "fs:2026-11-29_R01_strong_one", "new")
    assert new == "s:2026-11-29_r01_strong_one" and ledger["stories"][new]["cuts"] == ["fs:2026-11-29_R01_strong_one"]
    stories.set_story(ledger, "fs:2026-11-29_R01_strong_one", "auto")
    assert ledger["items"]["fs:2026-11-29_R01_strong_one"]["story"] == ledger["items"]["fs:2026-11-28_N_strong_one"]["story"]


def test_story_stays_in_one_channel(ledger):
    stories.apply(story_ledger(ledger))
    with pytest.raises(stories.StoryError):
        stories.set_story(ledger, "nw:S01-thing", "fs:2026-11-24_E_2am_friend")
    with pytest.raises(stories.StoryError):
        stories.set_story(ledger, "nw:S01-thing", "s:nothing-like-this")


# ---------- Instagram: new metrics, fallback, raw snapshot ----------

def full_insights(views=1000):
    names = {"views": views, "reach": 900, "likes": 40, "comments": 2, "saved": 21, "shares": 3, "total_interactions": 66,
             "ig_reels_avg_watch_time": 19250, "ig_reels_video_view_total_time": 7_200_000, "reels_skip_rate": 31.24,
             "reposts": 4}
    return {"data": [{"name": k, "values": [{"value": v}]} for k, v in names.items()]}


def test_stats_row_keeps_skip_rate_total_watch_and_reposts():
    ins = {r["name"]: r["values"][0]["value"] for r in full_insights()["data"]}
    row = igstats.stats_row(ins)
    assert row["skip_pct"] == 31.2 and row["total_watch_h"] == 2.0 and row["reposts"] == 4 and row["avg_watch_s"] == 19.2
    model.add_stats({"stats": []}, dict(row, taken_at="2026-11-15T10:00:00+05:30"), NOW, by="instagram")  # all valid keys


class FullIG(FakeIG):
    """Answers the full metric list, except for reels in `old_api`, which refuse the two new metrics."""
    def __init__(self, items, old_api=()):
        super().__init__(items)
        self.old_api = set(old_api)

    def __call__(self, method, url, headers=None, data=None, timeout=60):
        import urllib.parse
        path = urllib.parse.urlparse(url).path
        if path.endswith("/insights"):
            self.urls.append(url)
            mid = path.split("/")[-2]
            metric = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)["metric"][0]
            if "reels_skip_rate" in metric and mid in self.old_api:
                return 400, {}, json.dumps({"error": {"message": "metric not supported"}}).encode()
            body = full_insights()
            if "reels_skip_rate" not in metric:
                body["data"] = [r for r in body["data"] if r["name"] not in ("reels_skip_rate", "reposts")]
            return 200, {}, json.dumps(body).encode()
        return super().__call__(method, url, headers, data, timeout)


@pytest.fixture
def ig_runner(cfg, store, monkeypatch):
    def go(items, old_api=()):
        fake = FullIG(items, old_api)
        monkeypatch.setattr(igstats, "http_request", fake)
        (store.dir / "instagram").mkdir(parents=True, exist_ok=True)
        (store.dir / "instagram" / "felt-sense-token.txt").write_text(TOKEN + "\n", encoding="utf-8")
        return igstats.InstagramStats(cfg, store, lambda: NOW), fake
    return go


def test_run_stores_new_metrics_falls_back_and_saves_a_raw_snapshot(ig_runner, store):
    store.update(lambda led: make_item(led, "felt-sense", "reel", "pattern", title="The Pattern-Recognizing Empath",
                                       shelf="new", platforms=["instagram", "instagram_trial"]), by="owner")
    items = [media("1", "2026-11-14T03:00:00+0000", "The Pattern-Recognizing Empath", False),
             media("2", "2026-11-13T03:00:00+0000", "We all are one, a reel from before the app", False)]
    runner, fake = ig_runner(items, old_api={"1"})
    r = runner.run(manual=True)
    assert r["ran"] and r["updated"] == 1
    row = store.read()["items"]["fs:pattern"]["posts"]["instagram_trial"]["stats"][-1]
    assert row["avg_watch_s"] == 19.2 and "skip_pct" not in row         # reel 1 refused the new metrics: base list used
    snaps = sorted((store.dir / "instagram" / "snapshots" / "felt-sense").glob("*.json"))
    assert len(snaps) == 1
    snap = json.loads(snaps[0].read_text(encoding="utf-8"))
    by_id = {m["id"]: m for m in snap["media"]}
    assert set(by_id) == {"1", "2"}                                      # the unmatched reel is in the snapshot too
    assert by_id["1"]["item_id"] == "fs:pattern" and by_id["1"]["platform"] == "instagram_trial"
    assert by_id["2"]["item_id"] is None and by_id["2"]["insights"]["reels_skip_rate"] == 31.24
    assert TOKEN not in snaps[0].read_text(encoding="utf-8")


# ---------- numbers at an age ----------

def test_stats_at_age_picks_the_closest_row_inside_the_window():
    post = {"posted_at": "2026-11-20T19:00:00+05:30", "stats": [
        {"views": 100, "taken_at": "2026-11-21T07:00:00+05:30"},   # 12 h
        {"views": 400, "taken_at": "2026-11-21T21:00:00+05:30"},   # 26 h
        {"views": 900, "taken_at": "2026-11-23T20:00:00+05:30"}]}  # 73 h
    assert model.stats_at_age(post, 24)["views"] == 400 and model.stats_at_age(post, 24)["age_h"] == 26.0
    assert model.stats_at_age(post, 72)["views"] == 900
    assert model.stats_at_age(post, 168) is None                     # nothing near 7 days yet
    assert model.stats_at_age({"stats": post["stats"]}, 24) is None   # never posted


# ---------- routes ----------

@pytest.fixture
def client(cfg, store):
    app = server.create_app(cfg, store, now_fn=lambda: NOW, opener=lambda *a: None)
    app.config["TESTING"] = True
    return app.test_client()


def test_story_tags_numbers_and_project_routes(client, store):
    def seed(led):
        story_ledger(led)
        it = led["items"]["fs:2026-11-28_N_strong_one"]
        it["posts"]["instagram"].update(status="posted", posted_at="2026-11-14T19:00:00+05:30",
                                        stats=[{"views": 5, "taken_at": "2026-11-15T19:30:00+05:30"}])
        led["projects"]["felt-sense:N_strong_one"].update(stage="packaged", mtime=1)
        stories.apply(led)
    store.update(seed, by="seed")
    s = client.get("/api/stories?channel=felt-sense").get_json()
    n = next(x for x in s["stories"] if "fs:2026-11-28_N_strong_one" in [c["id"] for c in x["cuts"]])
    assert [c["id"] for c in n["cuts"]] == ["fs:2026-11-28_N_strong_one", "fs:2026-11-29_R01_strong_one"]
    assert n["cuts"][0]["posts"]["instagram"]["at"]["24h"]["views"] == 5
    assert s["ages"] == ["24h", "72h", "168h"]

    r = client.post("/api/items/fs:2026-11-29_R02_2am_call/story", json={"to": "fs:2026-11-24_E_2am_friend"})
    assert r.status_code == 200 and "fs:2026-11-29_R02_2am_call" in r.get_json()["cuts"]
    assert client.post("/api/items/fs:2026-11-29_R02_2am_call/story", json={"to": 3}).status_code == 400

    r = client.post("/api/items/fs:2026-11-28_N_strong_one/tags", json={"hook_type": "verdict"})
    assert r.get_json()["tags"]["hook_type"] == "verdict"
    assert client.post("/api/items/fs:2026-11-28_N_strong_one/tags", json={"colour": "red"}).status_code == 400

    r = client.get("/api/items/fs:2026-11-28_N_strong_one/numbers?platform=instagram&ages=24")
    assert r.get_json()["at"]["24h"]["views"] == 5
    assert client.get("/api/items/fs:2026-11-28_N_strong_one/numbers?platform=instagram&ages=x").status_code == 400

    assert client.post("/api/projects/felt-sense:N_strong_one", json={"experiment": True}).get_json()["experiment"] is True
    assert client.post("/api/projects/felt-sense:nope", json={"experiment": True}).status_code == 404
    assert any(p["key"] == "felt-sense:N_strong_one" for p in client.get("/api/projects").get_json()["projects"])
