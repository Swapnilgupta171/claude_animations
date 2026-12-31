"""The Insights screen's numbers (Phase 3, 2026-12-01), and the Reel Lab merge.

Every posted reel is read **at the same age** (24 h, 72 h, 7 d, or its latest numbers), because most views come in
the first hours. Each reel gets the Reel Lab score (the formula of ~/.claude/skills/reel-lab/lab.py and
references/scoring.md): rates against a typical reel, capped at 3, weighted share .30, watch .25, hold .20,
save .15, views .10. 1.00 = a typical reel.

"Typical" = the **live baseline**: the median of the channel's posted reels read at that same age (at least
MIN_LIVE reels), else Reel Lab's page.json baseline. This is the "revise the baseline every 2 weeks" step of the
Reel Lab method, done automatically.

Reel Lab merge: Content OS reads the Reel Lab workspace (page.json, ledger.json) and never writes it. It maps each
variant (FS-002B1) to its video by folder name, scores it from Content OS's own Instagram numbers (skip rate
included, so no screenshots and no `lab.py record`), and judges each angle with the same rule as `lab.py judge`.
"""
from __future__ import annotations

import json
import math
from datetime import datetime, timedelta
from pathlib import Path
from statistics import median

from . import model, timeutil
from .igpublish import variant_id
from .projects import tags_of

REEL_LAB = Path("D:/cluade-animations/reel-lab")
DEFAULT_LAB = {  # lab.py's own defaults, used when the page has none
    "baseline": {"views": 2500, "skip": 40.0, "watch_pct": 30.0, "share": 1.0, "save": 1.5},
    "thresholds": {"hit_views_x": 2.0, "hit_share_x": 1.6, "hit_watch_pts": 5.0, "min_score": 0.95},
    "weights": {"share": 0.30, "watch": 0.25, "hold": 0.20, "save": 0.15, "views": 0.10},
}
MIN_LIVE = 8
JUDGE_AGE = 72
SCORED_PLATFORMS = ("instagram", "instagram_trial", "youtube")
DIMS = [("pillar", "Lab"), ("hook_type", "Hook type"), ("script_method", "Script method"), ("lens", "Reel Lab lens"),
        ("series", "Series"), ("length", "Length"), ("engine", "Engine"), ("platform", "Posted as"),
        ("slot", "Time posted"), ("mood", "Content mood"), ("source", "Reference or original")]
# The test readout (2026-12-02): the owner posts the whole stock as trials for a few days from
# instagram_api.test_since, then reads which topic, hook, time and source work, to plan the next batches.
# Trials only (they all go to non-followers, so they compare fairly; a main reel shared from a trial is the same
# media and would count twice), each read at 24 h.
TEST_DIMS = [("series", "Topic"), ("hook_type", "Hook"), ("slot", "Time posted"), ("mood", "Content mood"),
             ("source", "Reference or original")]
TEST_AGE = 24
# The growth phase's four labs and their series (felt-sense-growth/SERIES.md, 2026-12-19). Each series has its own
# job, so each is judged by its own "Good" line there, not only by the overall score. A target is
# (metric, ">" or "<", value in % of views, or "typical" = the screen's baseline, words shown to the owner).
# "like" as a value means: beat this reel's own likes rate (QA: saves higher than likes).
LABS = [
    ("name_it", "Name It", "Reach and follows: she feels seen, gets a word for it, follows for the next number.", [
        ("ni", "Name It", [("skip", "<", 40.0, "skip under 40%"), ("share", ">", 0.5, "over 5 shares per 1K views")]),
    ]),
    ("door", "The Door", "Save-worthy value at 10 PM: one small thing to use tonight.", [
        ("qa", "Questions to Ask", [("save", ">", "like", "more saves than likes")]),
        ("st", "Say This Instead", [("share", ">", "typical", "shares above a typical reel")]),
        ("sc", "Star Check", [("comment", ">", "typical", "comments above a typical reel")]),
        ("dt", "Do This Tonight", [("save", ">", "typical", "saves above a typical reel")]),
    ]),
    ("sort", "Sort", "Identity and tagging: \"I'm such a Sponge\", \"tag your Lantern\".", [
        ("sr", "Sorting reel", [("comment", ">", "typical", "comments above a typical reel"),
                                ("share", ">", "typical", "shares above a typical reel")]),
        ("ty", "Type reels", [("comment", ">", "typical", "comments above a typical reel"),
                              ("share", ">", "typical", "shares above a typical reel")]),
    ]),
    ("lab", "Lab pilots", "New formats tested cheaply for about 2 weeks each.", [
        ("qc", "Question-card carousels", [("save", ">", "typical", "saves above a typical reel"),
                                           ("share", ">", "typical", "sends above a typical reel")]),
    ]),
]
SERIES_LAB = {code: lab for lab, _, _, ss in LABS for code, _, _ in ss}
EARLY_H = 20           # read younger than this = early, may still move
PLATFORM_WORD = {"instagram": "main reel", "instagram_trial": "trial", "youtube": "YouTube"}
REMAKE_MIN_VIEWS = 1000
REMAKE_MIN_SCORE = 1.05


# ---------------------------------------------------------------- Reel Lab (read-only)
def lab_page(page: str | None, lab_dir: Path = REEL_LAB) -> tuple[dict, dict | None]:
    """(page config with defaults filled in, Reel Lab ledger or None). Never raises: a missing or broken file
    just means the defaults and no concepts."""
    cfg = json.loads(json.dumps(DEFAULT_LAB))
    led = None
    if not page:
        return cfg, None
    d = lab_dir / "pages" / page
    try:
        pj = json.loads((d / "page.json").read_text(encoding="utf-8"))
        for k in ("baseline", "thresholds", "weights"):
            if isinstance(pj.get(k), dict):
                cfg[k].update({kk: v for kk, v in pj[k].items() if isinstance(v, (int, float))})
        if isinstance(pj.get("hit_benchmark"), dict):
            cfg["hit_benchmark"] = pj["hit_benchmark"]
    except (OSError, ValueError):
        pass
    try:
        led = json.loads((d / "ledger.json").read_text(encoding="utf-8"))
        if not isinstance(led, dict) or not isinstance(led.get("ideas"), dict):
            led = None
    except (OSError, ValueError):
        led = None
    return cfg, led


# ---------------------------------------------------------------- numbers
def metrics(row: dict, duration_s: float | None) -> dict:
    """A Content OS stats row as Reel Lab metrics: rates are % of views."""
    v = row.get("views")
    out = {"views": v, "skip": row.get("skip_pct"), "avg_watch_s": row.get("avg_watch_s"), "reach": row.get("reach")}
    out["watch_pct"] = (round(row["avg_watch_s"] / duration_s * 100, 1)
                        if row.get("avg_watch_s") is not None and duration_s else None)
    for src, dst in (("shares", "share"), ("saves", "save"), ("likes", "like")):
        out[dst] = round(row[src] / v * 100, 2) if v and row.get(src) is not None else None
    if row.get("comments") is not None:   # only where fetched, so older readings keep their shape
        out["comment"] = round(row["comments"] / v * 100, 2) if v else None
    return out


def ratios(m: dict, base: dict) -> dict:
    r = {}
    if m.get("skip") is not None and base.get("skip") is not None and base["skip"] < 100:
        r["hold"] = (100 - m["skip"]) / (100 - base["skip"])
    if m.get("watch_pct") is not None and base.get("watch_pct"):
        r["watch"] = m["watch_pct"] / base["watch_pct"]
    for k in ("share", "save", "views"):
        if m.get(k) is not None and base.get(k):
            r[k] = m[k] / base[k]
    return {k: round(min(x, 3.0), 3) for k, x in r.items()}


def score(m: dict, base: dict, weights: dict) -> tuple[float | None, dict]:
    r = ratios(m, base)
    tot = sum(weights.get(k, 0) for k in r)
    return (round(sum(weights.get(k, 0) * x for k, x in r.items()) / tot, 3) if tot else None), r


def is_hit(m: dict, base: dict, t: dict) -> bool:
    if m.get("views") and base.get("views") and m["views"] >= t["hit_views_x"] * base["views"]:
        return True
    return bool(m.get("share") and m.get("watch_pct") is not None and base.get("share") and base.get("watch_pct")
                and m["share"] >= t["hit_share_x"] * base["share"]
                and m["watch_pct"] >= base["watch_pct"] + t["hit_watch_pts"])


def row_at(post: dict, age: float | None) -> dict | None:
    """The stats row read nearest that age (None = the latest row), with its real age in `age_h`.

    Fetches were sparse before 30 Nov, so the row may be read anywhere from a quarter to four times the asked age
    (views flatten out after the first day, so a late reading is close). Skip rate and average watch time are
    rates that barely move and skip rate was only fetched from 30 Nov: when the chosen row lacks them, they are
    borrowed from the nearest row that has them, and `borrowed` names them."""
    at = post.get("posted_at") or post.get("at")
    rows = [r for r in post.get("stats") or [] if r.get("views") is not None and r.get("taken_at")]
    if not rows or not at:
        return None
    start = timeutil.parse_dt(at)
    aged = [((timeutil.parse_dt(r["taken_at"]) - start).total_seconds() / 3600, r) for r in rows]
    if age is None:
        h, row = aged[-1]
    else:
        ok = [(h, r) for h, r in aged if 0.25 * age <= h <= 4 * age and h > 0]
        if not ok:
            return None
        h, row = min(ok, key=lambda x: abs(math.log(x[0] / age)))
    out = dict(row, age_h=round(h, 1))
    borrowed = []
    for k in ("skip_pct", "avg_watch_s"):
        if out.get(k) is None:
            has = [(hh, r) for hh, r in aged if r.get(k) is not None]
            if has:
                out[k] = min(has, key=lambda x: abs(x[0] - h))[1][k]
                borrowed.append(k)
    out["borrowed"] = borrowed
    return out


def _length_bucket(s: float | None) -> str | None:
    if s is None:
        return None
    return "under 30 s" if s < 30 else "30–39 s" if s < 40 else "40–49 s" if s < 50 else "50 s +"


def _slot(at: str, tz: str) -> str:
    h = timeutil.convert(timeutil.parse_dt(at), tz).hour
    return ("morning (before 11)" if 5 <= h < 11 else "afternoon (11 to 5)" if h < 17
            else "evening (5 to 11)" if h < 23 else "late night")


def _source(tags: dict) -> str:
    if tags.get("source"):
        return tags["source"]
    return "reference remake" if "recreate" in str(tags.get("variant") or "").lower() else "original"


def posted_reels(config: dict, ledger: dict, channel: str, age: float | None, platform: str | None,
                 since: datetime | None) -> tuple[list[dict], int]:
    """(one entry per posted post with numbers at that age, how many posted posts had none)."""
    out, missing = [], 0
    for item in ledger.get("items", {}).values():
        if item.get("channel") != channel:
            continue
        for p, post in (item.get("posts") or {}).items():
            if p not in SCORED_PLATFORMS or p not in config["channels"][channel]["platforms"]:
                continue
            if platform and p != platform:
                continue
            if post.get("status") != "posted":
                continue
            at = post.get("posted_at") or post.get("at")
            if not at or (since and timeutil.parse_dt(at) < since):
                continue
            row = row_at(post, age)
            if not row:
                missing += 1
                continue
            tags = tags_of(item)
            vid = variant_id(item)
            out.append({"item_id": item["id"], "platform": p, "story": item.get("story"), "posted_at": at,
                        "age_h": row.get("age_h"), "borrowed": row.get("borrowed") or [], "m": metrics(row, item.get("duration_s")),
                        "tags": {**{k: tags.get(k) for k in ("hook_type", "script_method", "series", "engine")},
                                 "pillar": tags.get("pillar") if tags.get("pillar") in dict((l[0], 1) for l in LABS)
                                 else SERIES_LAB.get(tags.get("series")),
                                 "length": _length_bucket(item.get("duration_s")), "platform": PLATFORM_WORD.get(p, p),
                                 "slot": _slot(at, config.get("display_tz", "Asia/Kolkata")),
                                 "mood": tags.get("daypart"), "source": _source(tags)},
                        "variant": vid})
    return out, missing


def live_baseline(reels: list[dict]) -> dict:
    b = {"n": len(reels)}
    for k in ("views", "skip", "watch_pct", "share", "save", "like", "comment"):
        vals = [r["m"][k] for r in reels if r["m"].get(k) is not None]
        b[k] = round(median(vals), 2) if vals else None
    return b


# ---------------------------------------------------------------- Reel Lab concepts, judged from Content OS numbers
def judge_concepts(lab_ledger: dict | None, by_variant: dict, cfg: dict) -> list[dict]:
    if not lab_ledger:
        return []
    t = cfg["thresholds"]
    out = []
    for iid in sorted(lab_ledger["ideas"]):
        idea = lab_ledger["ideas"][iid]
        angles = []
        for L in sorted(idea.get("angles") or {}):
            ang = idea["angles"][L]
            vs = []
            for h in sorted(ang.get("variants") or {}):
                vid = f"{iid}{L}{h}"
                r = by_variant.get(vid)
                vs.append({"vid": vid, "item_id": r["item_id"] if r else by_variant.get(("item", vid)),
                           "hook_type": r["tags"].get("hook_type") if r else by_variant.get(("hook", vid)),
                           "posted": bool(r) or vid in by_variant.get("posted", set()),
                           "platform": r["platform"] if r else None, "score": r["score"] if r else None,
                           "hit": r["hit"] if r else False, "views": r["m"]["views"] if r else None})
            scored = [v for v in vs if v["score"] is not None]
            hits = [v for v in scored if v["hit"]]
            waiting = [v for v in vs if v["posted"] and v["score"] is None]
            winner, verdict = None, "untested"
            if hits:
                winner, verdict = max(hits, key=lambda v: v["score"])["vid"], "winner"
            elif scored and not waiting:
                best = max(scored, key=lambda v: v["score"])
                if best["score"] >= t["min_score"]:
                    winner, verdict = best["vid"], "winner"
                else:
                    verdict = "dropped"
            elif waiting:
                verdict = "waiting"
            angles.append({"id": f"{iid}{L}", "lens": ang.get("lens"), "tag": ang.get("tag"), "title": ang.get("title"),
                           "verdict": verdict, "winner": winner, "lab_status": ang.get("status"),
                           "lab_winner": ang.get("winner"), "variants": vs})
        out.append({"id": iid, "title": idea.get("title"), "angles": angles})
    return out


# ---------------------------------------------------------------- the whole screen
def build(config: dict, ledger: dict, now: datetime, channel: str, age: float | None = JUDGE_AGE,
          platform: str | None = None, days: int | None = None, lab_dir: Path = REEL_LAB) -> dict:
    ch = config["channels"][channel]
    page = (ch.get("instagram_api") or {}).get("reel_lab_page")
    cfg, lab_led = lab_page(page, lab_dir)
    since = now - timedelta(days=days) if days else None
    reels, missing = posted_reels(config, ledger, channel, age, platform, since)
    live = live_baseline(reels)
    use_live = live["n"] >= MIN_LIVE
    base = live if use_live else cfg["baseline"]
    for r in reels:
        r["score"], r["ratios"] = score(r["m"], base, cfg["weights"])
        r["hit"] = is_hit(r["m"], base, cfg["thresholds"])
    reels.sort(key=lambda r: (r["score"] is None, -(r["score"] or 0), -(r["m"]["views"] or 0)))

    # Reel Lab: concepts judged at 72 h on every posted post, whatever the screen's own filters are
    lab_reels, _ = posted_reels(config, ledger, channel, JUDGE_AGE, None, None) if lab_led else ([], 0)
    lab_base = live_baseline(lab_reels)
    lab_base = lab_base if lab_base["n"] >= MIN_LIVE else cfg["baseline"]
    by_variant: dict = {"posted": set()}
    for r in lab_reels:
        if not r["variant"]:
            continue
        r["score"], _ = score(r["m"], lab_base, cfg["weights"])
        r["hit"] = is_hit(r["m"], lab_base, cfg["thresholds"])
        cur = by_variant.get(r["variant"])
        if not cur or (r["score"] or 0) > (cur["score"] or 0):
            by_variant[r["variant"]] = r
    if lab_led:
        for item in ledger.get("items", {}).values():
            vid = variant_id(item) if item.get("channel") == channel else None
            if vid:
                by_variant[("item", vid)] = item["id"]
                by_variant[("hook", vid)] = tags_of(item).get("hook_type")
                if any(p.get("status") == "posted" for k, p in (item.get("posts") or {}).items() if k in SCORED_PLATFORMS):
                    by_variant["posted"].add(vid)
    concepts = judge_concepts(lab_led, by_variant, cfg)
    lens_of = {}
    for c in concepts:
        for a in c["angles"]:
            for v in a["variants"]:
                lens_of[v["vid"]] = a["lens"]
    for r in reels:
        r["tags"]["lens"] = lens_of.get(r["variant"])

    groups = []
    for dim, label in DIMS:
        vals: dict = {}
        for r in reels:
            v = r["tags"].get(dim)
            if v:
                vals.setdefault(str(v), []).append(r)
        rows = []
        for v, rs in vals.items():
            sc = [r["score"] for r in rs if r["score"] is not None]
            rows.append({"value": v, "n": len(rs), "median_score": round(median(sc), 2) if sc else None,
                         "median_views": round(median([r["m"]["views"] for r in rs])),
                         "best": {"item_id": rs[0]["item_id"], "platform": rs[0]["platform"]}})
        if sum(1 for x in rows if x["n"] >= 2) >= 2:
            rows.sort(key=lambda x: (x["median_score"] is None, -(x["median_score"] or 0)))
            groups.append({"dim": dim, "label": label, "values": rows})

    test = test_readout(config, ledger, channel, cfg)
    return {"channel": channel, "age": age, "platform": platform, "days": days, "test": test,
            "labs": labs_readout(reels, base, ledger, channel),
            "baseline": {**base, "source": "live" if use_live else "reel_lab"} if use_live else
                        {**cfg["baseline"], "n": live["n"], "source": "reel_lab"},
            "page_baseline": cfg["baseline"], "hit_benchmark": cfg.get("hit_benchmark"),
            "thresholds": cfg["thresholds"], "weights": cfg["weights"], "reel_lab_page": page,
            "reels": reels, "not_read": missing, "groups": groups,
            "remake": remake_queue(ledger, reels, now), "concepts": concepts}


def _med(rs: list[dict], k: str) -> float | None:
    vals = [r["m"][k] for r in rs if r["m"].get(k) is not None]
    return round(median(vals), 2) if vals else None


def _series_row(rs: list[dict]) -> dict:
    sc = [r["score"] for r in rs if r["score"] is not None]
    return {"n": len(rs), "median_score": round(median(sc), 2) if sc else None,
            "beat": sum(1 for x in sc if x >= 1),
            "m": {k: _med(rs, k) for k in ("views", "skip", "avg_watch_s", "watch_pct", "share", "save", "like", "comment")},
            "best": max(rs, key=lambda r: r["score"] or 0)["item_id"] if rs else None}


def _check(m: dict, rs: list[dict], base: dict, target: tuple) -> dict:
    """One series target: met True/False, or None when there is nothing to judge yet."""
    k, op, ref, words = target
    if ref == "like":   # judged per reel, then the share of reels that pass
        pairs = [(r["m"].get(k), r["m"].get("like")) for r in rs]
        pairs = [(a, b) for a, b in pairs if a is not None and b is not None]
        met = (sum(1 for a, b in pairs if a > b) * 2 >= len(pairs)) if pairs else None
        return {"words": words, "met": met, "value": m.get(k), "ref": m.get("like")}
    goal = base.get(k) if ref == "typical" else ref
    val = m.get(k)
    met = None if val is None or goal is None else (val > goal if op == ">" else val < goal)
    return {"words": words, "met": met, "value": val, "ref": goal}


def labs_readout(reels: list[dict], base: dict, ledger: dict, channel: str) -> list[dict]:
    """The four labs, each with its series, read from the same reels as the leaderboard (same age and filters).
    Every lab and series is listed even with no posts, so the owner sees what is not tested yet. Reels from before
    the labs (old series such as why_you) are grouped last for comparison. `scripted` counts the lab projects
    that exist for the series but are not posted yet."""
    scripted: dict = {}
    for p in (ledger.get("projects") or {}).values():
        if p.get("channel") == channel and not p.get("gone") and not p.get("item_id") and p.get("series") in SERIES_LAB:
            scripted[p["series"]] = scripted.get(p["series"], 0) + 1
    out = []
    for lab, label, job, series in LABS:
        lab_rs = [r for r in reels if r["tags"].get("pillar") == lab]
        rows = []
        for code, name, targets in series:
            rs = [r for r in lab_rs if r["tags"].get("series") == code]
            row = _series_row(rs)
            row.update({"code": code, "name": name, "scripted": scripted.get(code, 0),
                        "targets": [_check(row["m"], rs, base, t) for t in targets]})
            rows.append(row)
        out.append({"lab": lab, "label": label, "job": job, **_series_row(lab_rs), "series": rows})
    old = [r for r in reels if not r["tags"].get("pillar")]
    if old:
        by: dict = {}
        for r in old:
            by.setdefault(str(r["tags"].get("series") or "untagged"), []).append(r)
        rows = [{"code": k, "name": k.replace("_", " "), "scripted": 0, "targets": [], **_series_row(v)}
                for k, v in sorted(by.items(), key=lambda kv: -len(kv[1]))]
        out.append({"lab": "before", "label": "Before the labs", "job": "Reels made before 19 Dec 2026, for comparison.",
                    **_series_row(old), "series": rows})
    return out


def test_readout(config: dict, ledger: dict, channel: str, cfg: dict) -> dict | None:
    """The stock test: every trial posted since instagram_api.test_since, read at 24 h, grouped by TEST_DIMS."""
    start = (config["channels"][channel].get("instagram_api") or {}).get("test_since")
    if not start:
        return None
    tz = config.get("display_tz", "Asia/Kolkata")
    try:
        since = datetime.fromisoformat(str(start)).replace(tzinfo=timeutil.zone(tz))
    except ValueError:
        return None
    every, _ = posted_reels(config, ledger, channel, TEST_AGE, None, None)
    live = live_baseline(every)
    base = live if live["n"] >= MIN_LIVE else cfg["baseline"]
    reels, missing = posted_reels(config, ledger, channel, TEST_AGE, "instagram_trial", since)
    for r in reels:
        r["score"], r["ratios"] = score(r["m"], base, cfg["weights"])
        r["hit"] = is_hit(r["m"], base, cfg["thresholds"])
        r["early"] = (r.get("age_h") or 0) < EARLY_H
    dims = []
    for dim, label in TEST_DIMS:
        vals: dict = {}
        for r in reels:
            vals.setdefault(str(r["tags"].get(dim) or ""), []).append(r)
        untagged = len(vals.pop("", []))
        rows = []
        for v, rs in vals.items():
            sc = [r["score"] for r in rs if r["score"] is not None]
            rows.append({"value": v, "n": len(rs), "median_score": round(median(sc), 2) if sc else None,
                         "median_views": round(median([r["m"]["views"] for r in rs])),
                         "beat": sum(1 for x in sc if x >= 1), "early": sum(1 for r in rs if r["early"]),
                         "best": max(rs, key=lambda r: r["score"] or 0)["item_id"]})
        rows.sort(key=lambda x: (x["median_score"] is None, -(x["median_score"] or 0)))
        dims.append({"dim": dim, "label": label, "values": rows, "untagged": untagged})
    return {"since": start, "age": TEST_AGE, "n": len(reels), "not_read": missing,
            "early": sum(1 for r in reels if r["early"]), "baseline": {**base, "n": live["n"]},
            "dims": dims, "reels": sorted(({"item_id": r["item_id"], "posted_at": r["posted_at"], "age_h": r["age_h"],
                                             "score": r["score"], "hit": r["hit"], "early": r["early"],
                                             "tags": r["tags"]} for r in reels), key=lambda r: r["posted_at"])}


def remake_queue(ledger: dict, reels: list[dict], now: datetime) -> list[dict]:
    """Stories worth telling again: the best scored post of the story has at least REMAKE_MIN_VIEWS views and
    scores REMAKE_MIN_SCORE or more (or is a hit). A story whose newer cut is not posted yet says so ("waiting")."""
    best: dict = {}
    for r in reels:
        if r["score"] is None or not r["story"]:
            continue
        if (r["m"]["views"] or 0) < REMAKE_MIN_VIEWS or not (r["hit"] or r["score"] >= REMAKE_MIN_SCORE):
            continue
        cur = best.get(r["story"])
        if not cur or r["score"] > cur["score"]:
            best[r["story"]] = r
    items = ledger.get("items", {})
    out = []
    for sid, r in best.items():
        s = (ledger.get("stories") or {}).get(sid) or {}
        cuts = [items[c] for c in s.get("cuts") or [] if c in items] or [items[r["item_id"]]]
        posted_at = timeutil.parse_dt(r["posted_at"])
        newer = [c for c in cuts if c["id"] != r["item_id"] and (c.get("made") or "") >= posted_at.date().isoformat()]
        waiting = [c["id"] for c in newer
                   if not any(p.get("status") == "posted" for p in (c.get("posts") or {}).values())
                   and not all(p.get("status") == "skipped" for p in (c.get("posts") or {}).values())]
        out.append({"story": sid, "title": s.get("title") or items[r["item_id"]].get("title"),
                    "item_id": r["item_id"], "platform": r["platform"], "score": r["score"], "hit": r["hit"],
                    "m": r["m"], "ratios": r["ratios"], "cuts": len(cuts), "waiting": waiting,
                    "remade": len(newer), "days_since": (now - posted_at).days})
    out.sort(key=lambda x: (bool(x["waiting"]), -x["score"]))
    return out
