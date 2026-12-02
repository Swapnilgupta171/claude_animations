"""Write-back to a Next Word status.json (logic.md section 6). The only code that writes to an engine."""
from __future__ import annotations

import json
import os
from datetime import datetime

from . import timeutil

NY = "America/New_York"
LIVE_STAGES = ("scheduled", "published")


def _inside_root(path: str, root: str) -> bool:
    p, r = os.path.normcase(os.path.realpath(path)), os.path.normcase(os.path.realpath(root))
    try:
        return os.path.commonpath([p, r]) == r
    except ValueError:
        return False


def _write(path: str, data: dict) -> None:
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)
        f.write("\n")
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)


def _ny(iso: str) -> tuple[str, str]:
    local = timeutil.convert(timeutil.parse_dt(iso), NY)
    return local.strftime("%Y-%m-%d"), local.strftime("%H:%M")


def apply(item: dict, platform: str, config: dict, today: str | None = None) -> str | None:
    """Update the Next Word status.json for this post. Return a warning sentence, or None."""
    ch = config["channels"].get(item.get("channel"))
    if not ch or not ch.get("write_back"):
        return None
    post = (item.get("posts") or {}).get(platform)
    src = item.get("source") or {}
    if not post or not src.get("dir"):
        return "The status.json file could not be updated: this video has no folder recorded. The change is saved in the app."
    path = os.path.join(src["dir"], "status.json")
    if not _inside_root(path, ch["root"]):
        return "The status.json file is outside the Next Word folder, so it was not touched. The change is saved in the app."
    try:
        with open(path, encoding="utf-8-sig") as f:
            data = json.load(f)
        if not isinstance(data, dict):
            raise ValueError("status.json is not an object")
    except (OSError, ValueError) as e:
        return f"The status.json file could not be read ({e}). The change is saved in the app."

    status = post.get("status")
    production = item.setdefault("production", {})
    stage = data.get("stage")
    new = dict(data)
    if status in ("scheduled", "posted"):
        when = post.get("posted_at") or post.get("at") if status == "posted" else post.get("at")
        if not when:
            return "The status.json file was not updated because the post has no time. The change is saved in the app."
        if production.get("stage_before") is None:
            # remember what the engine said before we touched it; a live stage is not a place to return to
            production["stage_before"] = stage if stage not in LIVE_STAGES and stage else "rendered"
        date_s, time_s = _ny(when)
        upload = dict(new["upload"]) if isinstance(new.get("upload"), dict) else {}
        upload["date"], upload["time_et"] = date_s, time_s
        new["upload"] = upload
        new["stage"] = "scheduled" if status == "scheduled" else "published"
    else:
        before = production.get("stage_before")
        if stage not in LIVE_STAGES or not before:
            return None  # nothing of ours to undo
        new["stage"] = before
        production["stage_before"] = None  # restored; the next write-back saves a fresh one
    if new == data:
        return None
    new["updated"] = today or datetime.now().astimezone().strftime("%Y-%m-%d")
    try:
        _write(path, new)
    except OSError as e:
        return f"The status.json file could not be written ({e}). The change is saved in the app."
    return None
