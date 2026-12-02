"""Next Word adapter: reads the ytvideos engine's videos/shorts and videos/long (logic.md 4.3). Read-only."""
from __future__ import annotations

import json
import os
from datetime import datetime

from .. import copytext, probe, timeutil

NY = "America/New_York"
STAGE_STATUS = {"topic": "making", "research": "making", "script": "making", "direction": "making",
                "build": "making", "review": "making", "rendered": "ready", "packaged": "ready",
                "scheduled": "scheduled", "published": "posted", "dropped": "skipped"}
COVERS = ("cover.jpg", "cover.png", "thumbnail.jpg", "thumbnail.png")
KIND_DIRS = (("shorts", "short"), ("long", "long"))


def _ny_iso(date_text, time_text) -> str | None:
    if not (isinstance(date_text, str) and isinstance(time_text, str)):
        return None
    try:
        dt = datetime.fromisoformat(f"{date_text}T{time_text}").replace(tzinfo=timeutil.zone(NY))
    except ValueError:
        return None
    return timeutil.to_iso(dt)


def _find_cover(folder: str) -> str | None:
    for sub in ("", "renders/"):
        for c in COVERS:
            if os.path.isfile(f"{folder}/{sub}{c}"):
                return f"{sub}{c}"
    name = os.path.basename(folder.rstrip("/\\"))  # S01-S05 shape: renders/<folder>-cover.png
    for ext in ("png", "jpg"):
        if os.path.isfile(f"{folder}/renders/{name}-cover.{ext}"):
            return f"renders/{name}-cover.{ext}"
    return None


def scan(channel_id: str, channel_cfg: dict) -> tuple[list[dict], list[str]]:
    """Return (found, problems)."""
    root = str(channel_cfg["root"]).replace("\\", "/").rstrip("/")
    prefix = str(channel_cfg.get("id_prefix") or "nw")  # a second channel on this engine needs its own prefix
    pf_id = next(iter(channel_cfg["platforms"]))
    pf_cfg = channel_cfg["platforms"][pf_id]
    found, problems = [], []
    for sub, default_kind in KIND_DIRS:
        base = f"{root}/videos/{sub}"
        try:
            names = sorted(os.listdir(base))
        except OSError:
            problems.append(f"{base} could not be read.")
            continue
        for name in names:
            if name.startswith("_"):
                continue
            folder = f"{base}/{name}"
            sj = f"{folder}/status.json"
            if not (os.path.isdir(folder) and os.path.isfile(sj)):
                continue
            try:
                with open(sj, encoding="utf-8-sig") as f:
                    st = json.load(f)
                if not isinstance(st, dict):
                    raise ValueError("status.json is not an object")
                kind = st.get("kind") if st.get("kind") in ("short", "long") else default_kind
                stage = st.get("stage")
                status = STAGE_STATUS.get(stage, "making")
                video_rel = f"renders/{name}.mp4"
                has_video = os.path.isfile(f"{folder}/{video_rel}")
                title = name
                copy_file = None
                if os.path.isfile(f"{folder}/upload.md"):
                    copy_file = "upload.md"
                    with open(f"{folder}/upload.md", encoding="utf-8-sig") as f:
                        title = copytext.parse_upload(f.read())["title"] or name
                upload = st.get("upload") if isinstance(st.get("upload"), dict) else {}
                time_et = upload.get("time_et")
                if not time_et:  # no time written: fall back to the first slot time of this kind
                    spec = (pf_cfg.get("slots") or {}).get(kind) or {}
                    time_et = (spec.get("times") or [None])[0]
                when = _ny_iso(upload.get("date"), time_et)
                at = posted_at = None
                if stage in ("scheduled", "published"):
                    at = when
                    if stage == "published":
                        posted_at = when
                    if at is None:  # no usable date: do not claim a time we do not have
                        status = "ready" if has_video else "making"
                post = {"status": status, "at": at, "suggested_at": when, "posted_at": posted_at}
                updated = st.get("updated")
                found.append({
                    "id": f"{prefix}:{name}", "channel": channel_id, "kind": kind, "title": title,
                    "made": updated if isinstance(updated, str) else None, "shelf": None,
                    "source": {"dir": folder, "video": video_rel if has_video else None,
                               "cover": _find_cover(folder), "copy_file": copy_file},
                    "duration_s": probe.duration(f"{folder}/{video_rel}") if has_video else None,
                    "production": {"stage": stage, "next": st.get("next"), "blocked_by": st.get("blocked_by")},
                    "missing": False, "notes": "",
                    "initial_posts": {pf_id: post},
                })
            except (OSError, ValueError) as e:
                problems.append(f"{folder} was skipped: {e}")
    return found, problems
