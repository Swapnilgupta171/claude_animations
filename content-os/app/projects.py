"""Lab projects and cut tags (Phase 1, 2026-11-30). Read-only on the engine folders.

A channel may name a `lab_projects` folder (the insta-animation lab's `projects/`). Each sub-folder is one project;
how far it got is read from its files:

  concept   only notes (no script.json)
  scripted  script.json
  voiced    data/narration.wav or data/words.json
  rendered  renders/*.mp4
  packaged  a ledger item was found for it (videos/<YYYY-MM-DD>_<project>)

Projects live in ledger["projects"] keyed "<channel>:<project>". The owner's `experiment` flag (a test that will
never be posted) is kept across scans.

Tags describe a cut (a ledger item) for the Insights screen and the sheet: taken from the video's script.json where
it exists, overridden by the owner's `tag_edits`.
"""
from __future__ import annotations

import json
import os
import re

STAGES = ("concept", "scripted", "voiced", "rendered", "packaged")
TAG_KEYS = ("series", "script_method", "hook_type", "variant", "pillar", "funnel", "target_action", "engine",
            # the owner's posting plan (2026-12-01): pick = main | best | decent | backup, daypart = afternoon | evening,
            # pick_note = why, in one line. Shown on Pipeline cards and in the Calendar's ready tray.
            "pick", "daypart", "pick_note",
            # 2026-12-02: "reference remake" | "original" (else worked out from variant: "recreate" = reference)
            "source")
PACKAGE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}_(.+)$")


def _read_json(path: str) -> dict | None:
    try:
        with open(path, encoding="utf-8-sig") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else None
    except (OSError, ValueError):
        return None


def _has_mp4(folder: str) -> bool:
    try:
        return any(n.lower().endswith(".mp4") for n in os.listdir(folder))
    except OSError:
        return False


def stage_of(folder: str) -> str:
    if _has_mp4(os.path.join(folder, "renders")):
        return "rendered"
    if os.path.isfile(os.path.join(folder, "data", "narration.wav")) or os.path.isfile(os.path.join(folder, "data", "words.json")):
        return "voiced"
    if os.path.isfile(os.path.join(folder, "script.json")):
        return "scripted"
    return "concept"


def project_name_of(item: dict) -> str | None:
    """The lab project a packaged video belongs to: videos/2026-11-30_R04_over_giving -> R04_over_giving."""
    d = (item.get("source") or {}).get("dir") or ""
    m = PACKAGE_RE.match(os.path.basename(d.rstrip("/\\")))
    return m.group(1) if m else None


def scan(channel_id: str, channel_cfg: dict) -> tuple[dict, list[str]]:
    """Return ({key: project}, problems) for the channel's lab_projects folder (empty when it has none)."""
    root = channel_cfg.get("lab_projects")
    if not root:
        return {}, []
    root = str(root).replace("\\", "/").rstrip("/")
    try:
        names = sorted(os.listdir(root))
    except OSError:
        return {}, [f"{root} could not be read, so lab projects were not scanned."]
    out = {}
    for name in names:
        folder = f"{root}/{name}"
        if not os.path.isdir(folder):
            continue
        script = _read_json(f"{folder}/script.json") or {}
        rl = script.get("reel_lab") if isinstance(script.get("reel_lab"), dict) else {}
        try:
            mtime = max(os.path.getmtime(os.path.join(dp, f)) for dp, _, fs in os.walk(folder) for f in fs)
        except ValueError:  # an empty folder
            mtime = os.path.getmtime(folder)
        out[f"{channel_id}:{name}"] = {
            "channel": channel_id, "name": name, "dir": folder, "stage": stage_of(folder),
            "title": script.get("title") if isinstance(script.get("title"), str) else None,
            "series": script.get("series"), "script_method": script.get("script_method"),
            "pillar": script.get("pillar") if isinstance(script.get("pillar"), str) else None,
            "variant": rl.get("variant"), "hook_type": rl.get("hook_type"), "mtime": round(mtime),
        }
    return out, []


def merge(ledger: dict, found: dict, scanned_channels: set[str]) -> None:
    """Refresh ledger["projects"] from a scan; keep the owner's flags; link packaged items both ways."""
    projects = ledger.setdefault("projects", {})
    for key, p in found.items():
        old = projects.get(key) or {}
        projects[key] = {**p, "experiment": bool(old.get("experiment")), "item_id": None, "gone": False}
    for key, p in projects.items():
        if p.get("channel") in scanned_channels and key not in found:
            p["gone"] = True  # folder deleted or renamed; kept so links survive
    by_name = {(p["channel"], p["name"]): key for key, p in projects.items()}
    for iid, item in ledger.get("items", {}).items():
        name = project_name_of(item)
        key = by_name.get((item.get("channel"), name)) if name else None
        if name and not key:  # a re-packaged version: videos/2026-11-24_D_home_v3 -> project D_home
            key = by_name.get((item.get("channel"), re.sub(r"_v\d+$", "", name)))
        if key:
            item["project"] = key
            projects[key]["item_id"] = iid
            projects[key]["stage"] = "packaged"
        elif "project" in item and item.get("channel") in scanned_channels:
            item.pop("project")


def engine_of(item: dict, config: dict) -> str | None:
    ch = config["channels"].get(item.get("channel")) or {}
    d = ((item.get("source") or {}).get("dir") or "").replace("\\", "/").lower()
    for extra in ch.get("extra_shelves") or []:
        if d.startswith(str(extra["dir"]).replace("\\", "/").rstrip("/").lower() + "/"):
            return extra.get("engine") or "lab"
    return {"studio": "studio", "nextword": "nextword"}.get(ch.get("adapter"))


def auto_tags(item: dict, config: dict) -> dict:
    """Tags read from the video's own script.json (copied into its package folder by both engines)."""
    d = (item.get("source") or {}).get("dir")
    script = _read_json(os.path.join(d, "script.json")) if d else None
    script = script or {}
    rl = script.get("reel_lab") if isinstance(script.get("reel_lab"), dict) else {}
    # 2026-12-20: growth-phase scripts carry "pillar" (the lab: name_it | door | sort | lab) and "engine" (canvas)
    # at the top level; older scripts kept a free-text pillar inside reel_lab.
    tags = {"series": script.get("series"), "script_method": script.get("script_method"),
            "hook_type": rl.get("hook_type"), "variant": rl.get("variant"),
            "pillar": script.get("pillar") or rl.get("pillar"),
            "funnel": rl.get("funnel"), "target_action": rl.get("target_action"),
            "engine": script.get("engine") or engine_of(item, config)}
    return {k: v for k, v in tags.items() if isinstance(v, str) and v.strip()}


def refresh_tags(ledger: dict, config: dict) -> None:
    for item in ledger.get("items", {}).values():
        if item.get("channel") in config["channels"]:
            item["tags"] = auto_tags(item, config)


def tags_of(item: dict) -> dict:
    """The tags as shown: the files' tags, then the owner's edits (an edit of null removes a tag)."""
    out = dict(item.get("tags") or {})
    for k, v in (item.get("tag_edits") or {}).items():
        if v is None:
            out.pop(k, None)
        else:
            out[k] = v
    if item.get("duration_s") is not None:
        out["length_s"] = item["duration_s"]
    return out
