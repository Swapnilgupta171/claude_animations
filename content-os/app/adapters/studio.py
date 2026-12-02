"""Felt Sense adapter: reads the studio engine's videos/new and videos/old (logic.md 4.2). Read-only."""
from __future__ import annotations

import json
import os
import re

from .. import probe

SHELVES = ("new", "old")


def read_text(path: str) -> str:
    with open(path, encoding="utf-8-sig") as f:
        return f.read()


def _mp4s(folder: str) -> list[str]:
    return sorted(n for n in os.listdir(folder)
                  if n.lower().endswith(".mp4") and os.path.isfile(os.path.join(folder, n)))


def pick_video(folder: str, names: list[str]) -> str | None:
    """The mp4 named like the folder; else the largest one that is not *_voice-only."""
    stem = os.path.basename(folder.rstrip("/\\"))
    for n in names:
        if n[:-4] == stem:
            return n
    rest = [n for n in names if not n[:-4].endswith("_voice-only")]
    if not rest:
        return None
    return max(rest, key=lambda n: (os.path.getsize(os.path.join(folder, n)), n))


def slug_title(name: str) -> str:
    slug = re.sub(r"^\d{4}-\d{2}-\d{2}_", "", name)
    return slug.replace("-", " ").replace("_", " ").title()


def _title(folder: str, name: str) -> str:
    cap = os.path.join(folder, "caption.txt")
    if os.path.isfile(cap):
        for line in read_text(cap).splitlines():
            if line.strip():
                return line.strip()
    sj = os.path.join(folder, "script.json")
    if os.path.isfile(sj):
        data = json.loads(read_text(sj))
        t = data.get("title") if isinstance(data, dict) else None
        if isinstance(t, str) and t.strip():
            return t.strip()
    return slug_title(name)


def scan(channel_id: str, channel_cfg: dict) -> tuple[list[dict], list[str]]:
    """Return (found, problems)."""
    root = str(channel_cfg["root"]).replace("\\", "/").rstrip("/")
    platforms = list(channel_cfg["platforms"])
    found, problems = [], []
    # Engine folders: the studio's videos/new + videos/old, then any extra_shelves from config
    # (e.g. the insta-animation lab's flat videos/ folder), each {"dir": ..., "shelf": "new"|"old"}.
    dirs = [(shelf, f"{root}/videos/{shelf}") for shelf in SHELVES]
    extra_dirs = set()
    for extra in channel_cfg.get("extra_shelves") or []:
        d = str(extra["dir"]).replace("\\", "/").rstrip("/")
        dirs.append((extra.get("shelf", "new"), d))
        extra_dirs.add(d)
    for shelf, shelf_dir in dirs:
        try:
            names = sorted(os.listdir(shelf_dir))
        except OSError:
            problems.append(f"{shelf_dir} could not be read.")
            continue
        for name in names:
            folder = f"{shelf_dir}/{name}"
            if not os.path.isdir(folder):
                continue
            try:
                mp4s = _mp4s(folder)
                if not mp4s:
                    continue
                video = pick_video(folder, mp4s)
                title = _title(folder, name)
                m = re.match(r"(\d{4}-\d{2}-\d{2})", name)
                status = "ready" if shelf == "new" else "skipped"
                if shelf_dir in extra_dirs and not os.path.isfile(f"{folder}/caption.txt"):
                    status = "skipped"  # a lab test render: packaged without a caption, never meant to post
                found.append({
                    "id": f"fs:{name}", "channel": channel_id, "kind": "reel", "title": title,
                    "made": m.group(1) if m else None, "shelf": shelf,
                    "source": {"dir": folder, "video": video,
                               "cover": "cover.jpg" if os.path.isfile(f"{folder}/cover.jpg") else None,
                               "copy_file": "caption.txt" if os.path.isfile(f"{folder}/caption.txt") else None},
                    "duration_s": probe.duration(f"{folder}/{video}") if video else None,
                    "production": {"stage": "rendered", "next": None, "blocked_by": None},
                    "missing": False, "notes": "",
                    "initial_posts": {p: {"status": status, "at": None, "suggested_at": None, "posted_at": None}
                                      for p in platforms},
                })
            except (OSError, ValueError) as e:  # UnicodeDecodeError and JSON errors are ValueErrors
                problems.append(f"{folder} was skipped: {e}")
    return found, problems
