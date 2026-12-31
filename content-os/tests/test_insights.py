"""app/insights.py: the Reel Lab score from Content OS numbers, reading at an age, live baseline, Reel Lab judging,
groups and the remake queue. Reel Lab files come from a temporary folder, never the owner's workspace."""
import json
from datetime import datetime, timedelta, timezone

from app import insights

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
CONFIG = {"channels": {"felt-sense": {"instagram_api": {"reel_lab_page": "fs"},
                                      "platforms": {"instagram": {}, "instagram_trial": {}}}}}
BASE = {"views": 1000, "skip": 40.0, "watch_pct": 30.0, "share": 1.0, "save": 1.0}
W = {"share": 0.30, "watch": 0.25, "hold": 0.20, "save": 0.15, "views": 0.10}
T = {"hit_views_x": 2.0, "hit_share_x": 1.6, "hit_watch_pts": 5.0, "min_score": 0.95}


def iso(dt):
    return dt.isoformat(timespec="seconds")


def reel(name, days_ago, views, skip=40.0, watch=12.0, shares=10, saves=10, platform="instagram", story=None,
         made=None, rows=None):
    posted = NOW - timedelta(days=days_ago)
    stats = rows if rows is not None else [{"taken_at": iso(posted + timedelta(hours=70)), "views": views,
                                           "skip_pct": skip, "avg_watch_s": watch, "shares": shares, "saves": saves}]
    for r in stats:
        r.setdefault("taken_at", iso(posted + timedelta(hours=r.pop("h", 70))))
    return {"id": f"fs:{name}", "channel": "felt-sense", "title": name, "duration_s": 40.0, "story": story,
            "made": made or (posted.date().isoformat()), "source": {"dir": f"X:/videos/{name}"},
            "posts": {platform: {"status": "posted", "posted_at": iso(posted), "stats": stats}}}


def ledger(*items, stories=None):
    return {"items": {i["id"]: i for i in items}, "stories": stories or {}}


def test_score_matches_reel_lab_formula():
    m = {"views": 1000, "skip": 40.0, "watch_pct": 30.0, "share": 1.0, "save": 1.0}
    assert insights.score(m, BASE, W)[0] == 1.0  # a typical reel scores exactly 1
    m2 = dict(m, share=2.0)
    assert insights.score(m2, BASE, W)[0] == 1.3
    m3 = dict(m, views=10_000)  # capped at 3x
    assert insights.score(m3, BASE, W)[1]["views"] == 3.0
    assert insights.is_hit({"views": 2000}, BASE, T)
    assert insights.is_hit({"views": 100, "share": 1.6, "watch_pct": 35.0}, BASE, T)
    assert not insights.is_hit({"views": 100, "share": 1.6, "watch_pct": 34.0}, BASE, T)


def test_metrics_rates_are_percent_of_views():
    m = insights.metrics({"views": 2000, "shares": 20, "saves": 30, "likes": 40, "avg_watch_s": 12.0, "skip_pct": 41.0}, 40.0)
    assert m == {"views": 2000, "skip": 41.0, "avg_watch_s": 12.0, "reach": None, "watch_pct": 30.0,
                 "share": 1.0, "save": 1.5, "like": 2.0}


def test_row_at_picks_nearest_and_borrows_rates():
    post = reel("a", 20, 0, rows=[{"h": 16, "views": 2100}, {"h": 214, "views": 2400},
                                  {"h": 220, "views": 2410, "skip_pct": 43.8, "avg_watch_s": 11.0}])["posts"]["instagram"]
    r = insights.row_at(post, 72)
    assert r["views"] == 2400 and r["age_h"] == 214  # 214 h is nearer 72 h (by ratio) than 16 h
    assert r["skip_pct"] == 43.8 and set(r["borrowed"]) == {"skip_pct", "avg_watch_s"}
    assert insights.row_at(post, 24)["views"] == 2100
    assert insights.row_at(post, None)["views"] == 2410
    assert insights.row_at(reel("b", 20, 0, rows=[{"h": 400, "views": 9}])["posts"]["instagram"], 24) is None


def test_build_live_baseline_scores_and_groups(tmp_path):
    items = [reel(f"r{i}", 10 + i, 1000 + i * 10) for i in range(9)]
    items[0]["tags"] = {"hook_type": "label"}
    items[1]["tags"] = {"hook_type": "label"}
    items[2]["tags"] = {"hook_type": "sting"}
    items[3]["tags"] = {"hook_type": "sting"}
    items.append(reel("big", 5, 5000, shares=100))
    out = insights.build(CONFIG, ledger(*items), NOW, "felt-sense", 72, lab_dir=tmp_path)
    assert out["baseline"]["source"] == "live" and out["baseline"]["n"] == 10
    assert out["reels"][0]["item_id"] == "fs:big" and out["reels"][0]["hit"]
    assert [g["dim"] for g in out["groups"]] == ["hook_type"]
    few = insights.build(CONFIG, ledger(*items[:3]), NOW, "felt-sense", 72, lab_dir=tmp_path)
    assert few["baseline"]["source"] == "reel_lab"  # under 8 reels: Reel Lab's page baseline
    trials = insights.build(CONFIG, ledger(*items), NOW, "felt-sense", 72, platform="instagram_trial", lab_dir=tmp_path)
    assert trials["reels"] == []


def test_reel_lab_concepts_judged_read_only(tmp_path):
    page = tmp_path / "pages" / "fs"
    page.mkdir(parents=True)
    (page / "page.json").write_text(json.dumps({"baseline": BASE, "thresholds": T, "weights": W}), encoding="utf-8")
    lab = {"ideas": {"FS-009": {"title": "Idea", "angles": {
        "A": {"lens": "pattern", "tag": "why_you", "status": "open", "winner": None,
              "variants": {"1": {}, "2": {}}},
        "B": {"lens": "cost", "tag": "x", "status": "open", "winner": None, "variants": {"1": {}}},
        "C": {"lens": "turn", "tag": "x", "status": "open", "winner": None, "variants": {"1": {}}}}}}}
    (page / "ledger.json").write_text(json.dumps(lab), encoding="utf-8")
    before = (page / "ledger.json").read_bytes()
    items = [reel(f"base{i}", 10 + i, 1000) for i in range(8)]
    items += [reel("2026-11-21_fs-009a1", 6, 1000, shares=20), reel("2026-11-21_fs-009a2", 5, 1000, shares=5),
              reel("2026-11-21_fs-009b1", 4, 500, skip=60.0, shares=2, saves=2, watch=6.0)]
    c = insights.build(CONFIG, ledger(*items), NOW, "felt-sense", 72, lab_dir=tmp_path)["concepts"][0]
    a, b, cc = c["angles"]
    assert a["verdict"] == "winner" and a["winner"] == "FS-009A1"
    assert b["verdict"] == "dropped" and b["winner"] is None
    assert cc["verdict"] == "untested"
    assert (page / "ledger.json").read_bytes() == before  # never written


def test_remake_queue_and_waiting_cut(tmp_path):
    items = [reel(f"r{i}", 20 + i, 1000) for i in range(8)]
    items.append(reel("best", 15, 4000, shares=80, story="s:best"))
    items.append({"id": "fs:best2", "channel": "felt-sense", "title": "Best again", "made": (NOW - timedelta(days=2)).date().isoformat(),
                  "story": "s:best", "posts": {"instagram": {"status": "ready"}}})
    stories = {"s:best": {"title": "Best", "cuts": ["fs:best", "fs:best2"]}}
    q = insights.build(CONFIG, ledger(*items, stories=stories), NOW, "felt-sense", 72, lab_dir=tmp_path)["remake"]
    assert [x["story"] for x in q] == ["s:best"]
    assert q[0]["waiting"] == ["fs:best2"] and q[0]["remade"] == 1 and q[0]["days_since"] == 15


def test_stock_test_readout_groups_trials_since_the_start():
    cfg = json.loads(json.dumps(CONFIG))
    cfg["display_tz"] = "Asia/Kolkata"
    cfg["channels"]["felt-sense"]["instagram_api"]["test_since"] = "2026-11-28"
    items = []
    # 3 afternoon office trials that did well, 2 evening trials that did not, 1 old trial before the start
    for n, (d, hour, views, series, hook, variant) in enumerate([
            (2, 7, 3000, "office", "label", "recreate-30"), (2, 8, 2800, "office", "label", ""),
            (2, 9, 2600, "office", "contra", ""), (2, 13, 500, "sad", "moment", ""), (1, 14, 400, "sad", "moment", ""),
            (6, 8, 1000, "old", "label", "")]):
        posted = NOW.replace(hour=hour) - timedelta(days=d)
        it = reel(f"t{n}", 0, views, platform="instagram_trial",
                  rows=[{"taken_at": iso(posted + timedelta(hours=24)), "views": views, "skip_pct": 40.0,
                         "avg_watch_s": 12.0, "shares": views // 100, "saves": views // 100}])
        it["posts"]["instagram_trial"]["posted_at"] = iso(posted)
        it["tags"] = {"series": series, "hook_type": hook, "variant": variant}
        it["tag_edits"] = {"daypart": "afternoon" if hour < 11 else "evening"}
        items.append(it)
    t = insights.test_readout(cfg, ledger(*items), "felt-sense", {**insights.DEFAULT_LAB})
    assert t["n"] == 5 and t["since"] == "2026-11-28"  # the trial from before the start is left out
    by = {g["dim"]: {v["value"]: v for v in g["values"]} for g in t["dims"]}
    assert by["series"]["office"]["n"] == 3 and by["series"]["office"]["median_score"] > by["series"]["sad"]["median_score"]
    assert by["slot"]["afternoon (11 to 5)"]["n"] == 3 and by["slot"]["evening (5 to 11)"]["n"] == 2  # 12:30-14:30 IST vs 18:30-19:30 IST
    assert by["source"]["reference remake"]["n"] == 1 and by["source"]["original"]["n"] == 4
    assert by["mood"]["afternoon"]["n"] == 3
    assert insights.test_readout(CONFIG, ledger(*items), "felt-sense", insights.DEFAULT_LAB) is None  # no start date, no readout


def test_labs_readout_groups_by_lab_and_series_with_targets(tmp_path):
    """2026-12-20: Insights groups reels by lab (pillar) and series, and checks each series' own target."""
    items = [reel(f"old{i}", 20 + i, 1000) for i in range(8)]
    for it in items:
        it["tags"] = {"series": "why_you"}
    ni = reel("ni1", 3, 3000, skip=35.0, shares=30)                 # 1% shares = 10 per 1K, skip 35
    ni["tags"] = {"series": "ni", "pillar": "name_it"}
    qa = reel("qa1", 2, 1000, saves=40)
    qa["posts"]["instagram"]["stats"][0]["likes"] = 20             # saves 4% > likes 2%
    qa["tags"] = {"series": "qa"}                                  # no pillar: worked out from the series
    led = ledger(*items, ni, qa)
    led["projects"] = {"felt-sense:CV03": {"channel": "felt-sense", "name": "CV03", "series": "st", "item_id": None}}
    out = insights.build(CONFIG, led, NOW, "felt-sense", 72, lab_dir=tmp_path)
    labs = {l["lab"]: l for l in out["labs"]}
    assert list(labs) == ["name_it", "door", "sort", "lab", "before"]
    s_ni = labs["name_it"]["series"][0]
    assert s_ni["n"] == 1 and [t["met"] for t in s_ni["targets"]] == [True, True]
    door = {s["code"]: s for s in labs["door"]["series"]}
    assert door["qa"]["n"] == 1 and door["qa"]["targets"][0]["met"] is True
    assert door["st"]["n"] == 0 and door["st"]["scripted"] == 1 and door["st"]["targets"][0]["met"] is None
    assert labs["before"]["series"][0]["code"] == "why_you" and labs["before"]["n"] == 8
    # "What's working" only shows a dimension once two of its values have 2+ reels each; one reel per lab isn't enough
    assert not any(g["dim"] == "pillar" for g in out["groups"])
