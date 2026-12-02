"""Merge what the adapters find into the ledger (logic.md section 4)."""
from __future__ import annotations

import copy
import os

from . import model, projects, stories
from .adapters import nextword, studio

ADAPTERS = {"studio": studio, "nextword": nextword}
REFRESH_ITEM = ("title", "source", "duration_s", "shelf", "made")
REFRESH_POST = ("status", "at", "suggested_at", "posted_at")


def _merge_production(old: dict | None, fresh: dict) -> dict:
    out = dict(fresh)
    out["stage_before"] = (old or {}).get("stage_before")  # belongs to write-back, never to the engine
    return out


def _add(ledger: dict, found: dict) -> None:
    posts = {}
    for pid, p in found["initial_posts"].items():
        post = model.new_post(p.get("status", "ready"))
        for k in REFRESH_POST:
            post[k] = p.get(k)
        post["confirmed"] = False
        posts[pid] = post
    item = {k: copy.deepcopy(found[k]) for k in ("id", "channel", "kind", "title", "made", "shelf", "source",
                                                  "duration_s", "missing", "notes")}
    item["production"] = _merge_production(None, found["production"])
    item["posts"] = posts
    ledger["items"][item["id"]] = item


def _refresh(item: dict, found: dict) -> None:
    for k in REFRESH_ITEM:
        item[k] = copy.deepcopy(found.get(k))
    item["production"] = _merge_production(item.get("production"), found["production"])
    item["missing"] = False
    for pid, p in found["initial_posts"].items():
        post = item["posts"].get(pid)
        if post is None:
            post = item["posts"][pid] = model.new_post(p.get("status", "ready"))
            post["confirmed"] = False
        if post.get("confirmed"):
            continue
        for k in REFRESH_POST:
            post[k] = p.get(k)


def run(config: dict, ledger: dict) -> dict:
    """Merge adapter results into ledger in place. Return {added, changed, missing, skipped}."""
    report = {"added": [], "changed": [], "missing": [], "skipped": []}
    items = ledger.setdefault("items", {})
    seen: set[str] = set()
    scanned: set[str] = set()
    for ch_id, ch in config["channels"].items():
        adapter = ADAPTERS.get(ch["adapter"])
        if adapter is None:
            report["skipped"].append(f"{ch_id}: unknown adapter {ch['adapter']}.")
            continue
        if not os.path.isdir(ch["root"]):
            report["skipped"].append(f"{ch['name']}: the folder {ch['root']} cannot be reached, so it was not scanned.")
            continue
        scanned.add(ch_id)
        try:
            found, problems = adapter.scan(ch_id, ch)
        except Exception as e:  # noqa: BLE001  one channel failing never stops the other
            report["skipped"].append(f"{ch['name']}: the scan failed ({e}).")
            continue
        report["skipped"].extend(problems)
        for f in found:
            seen.add(f["id"])
            current = items.get(f["id"])
            if current is None:
                _add(ledger, f)
                report["added"].append(f["id"])
                continue
            before = copy.deepcopy(current)
            _refresh(current, f)
            if current != before:
                report["changed"].append(f["id"])
    for iid, item in items.items():
        if iid in seen or item.get("channel") not in scanned:
            continue
        d = (item.get("source") or {}).get("dir")
        if d and os.path.isdir(d):
            continue  # still on disk but skipped this time (a broken file): not gone
        if not item.get("missing"):
            item["missing"] = True
            report["missing"].append(iid)
    # Phase 1: lab projects (with their stage), tags on each cut, and stories (cuts grouped).
    found_projects, proj_scanned = {}, set()
    for ch_id in scanned:
        ch = config["channels"][ch_id]
        if ch.get("lab_projects"):
            found, problems = projects.scan(ch_id, ch)
            report["skipped"].extend(problems)
            if not problems:
                found_projects.update(found)
                proj_scanned.add(ch_id)
    projects.merge(ledger, found_projects, proj_scanned)
    projects.refresh_tags(ledger, config)
    stories.apply(ledger)
    return report
