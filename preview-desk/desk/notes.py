"""Change requests: one JSON file per video in data/notes/, plus the CHANGES.md an agent works from.

Status: open (written) -> sent (handed over) -> fixed (the agent says it is done) -> approved, or back to open.
The files are read fresh on every call, so the browser, the command line and an agent can all use them.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import threading
import time
from datetime import datetime
from pathlib import Path

HOME = Path(__file__).resolve().parent.parent
DATA = HOME / "data"
LOCK = threading.RLock()
STATUS = ("open", "sent", "fixed", "approved")
SNAP_MAX = 90 * 2 ** 20
EDITABLE = {"t0", "t1", "target", "kind", "text", "priority", "mark", "change", "status", "reply", "shot", "video", "view", "asked"}


def slug(key):
    return re.sub(r"[^A-Za-z0-9._-]+", "_", key)


def now():
    return datetime.now().astimezone().isoformat(timespec="seconds")


def path(key):
    return DATA / "notes" / f"{slug(key)}.json"


def load(key):
    try:
        return json.loads(path(key).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {"key": key, "next": 1, "rounds": [], "notes": []}


def save(doc):
    p = path(doc["key"])
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
    for _ in range(20):   # Windows refuses the swap while another program is reading the file
        try:
            return os.replace(tmp, p)
        except PermissionError:
            time.sleep(0.05)
    os.replace(tmp, p)


def create(key, note):
    with LOCK:
        doc = load(key)
        n = {k: v for k, v in note.items() if k in EDITABLE}
        n.update(n=doc["next"], status="open", created=now(), updated=now())
        doc["next"] += 1
        doc["notes"].append(n)
        save(doc)
        return n


def update(key, number, changes):
    if changes.get("status") not in (None, *STATUS):
        raise ValueError(f"status must be one of {STATUS}")
    with LOCK:
        doc = load(key)
        for n in doc["notes"]:
            if n["n"] == number:
                n.update({k: v for k, v in changes.items() if k in EDITABLE}, updated=now())
                save(doc)
                return n
    raise KeyError(f"no change request {number} for {key}")


def delete(key, number):
    with LOCK:
        doc = load(key)
        doc["notes"] = [n for n in doc["notes"] if n["n"] != number]
        save(doc)


def shot_path(key, name):
    return DATA / "shots" / slug(key) / name


def tc(t):
    return f"{int(t // 60)}:{t % 60:05.2f}"


def where(mark):
    if not mark:
        return ""
    pct = lambda v: f"{round(v * 100)}%"
    if mark["type"] == "point":
        return f"the spot {pct(mark['x'])} from the left, {pct(mark['y'])} from the top"
    if mark["type"] == "box":
        return f"the box from {pct(mark['x'])}, {pct(mark['y'])} to {pct(mark['x'] + mark['w'])}, {pct(mark['y'] + mark['h'])} (left, top)"
    return "the hand-drawn mark on the picture"


def brief(project, notes, round_no):
    """The hand-over an agent reads. Everything it needs to find the exact place, nothing it has to guess."""
    desk = (HOME / "desk.py").as_posix()
    out = [f"# Changes for: {project['title']}", "",
           f"Round {round_no}, sent {now()[:16].replace('T', ' ')}. {len(notes)} change request{'s' if len(notes) != 1 else ''} from the owner, made in Preview Desk.", "",
           f"- Video key: `{project['key']}`", f"- Project folder: `{project['dir']}`",
           f"- Watched file: `{notes[0].get('video') or 'live preview'}`" if notes else "", "",
           "## How to work", "",
           "1. Make only the changes below. If one is unclear or breaks a channel rule, do not guess: say so in the reply.",
           "2. \"Written in\" is where the desk read the value. File paths are inside the project folder unless they start with a drive letter.",
           "3. Look at the picture linked in each request; the owner's mark is drawn on it.",
           "4. When a change is done, mark it so the owner sees it in the desk:",
           f"   `python {desk} fixed \"{project['key']}\" <number> \"what you changed\"`",
           "5. Leave approving to the owner.", "", "### How this video is rebuilt", ""]
    out += [f"- {r}" for r in project.get("rebuild", [])] + [""]
    for title, group in (("Must change", [n for n in notes if n.get("priority") != "nice"]), ("Nice to have", [n for n in notes if n.get("priority") == "nice"])):
        if not group:
            continue
        out += [f"## {title}", ""]
        for n in sorted(group, key=lambda n: n["t0"]):
            t = n.get("target") or {}
            span = tc(n["t0"]) + (f" to {tc(n['t1'])}" if n.get("t1") else "")
            out += [f"### {n['n']}. {span} · {n.get('kind', 'Change')}", ""]
            if n.get("text"):
                out += ["> " + n["text"].replace("\n", "\n> "), ""]
            if t.get("label"):
                out.append(f"- Layer: {t.get('track')}, \"{t['label']}\"")
            if t.get("src"):
                out.append(f"- Written in: `{t['src']}`")
            for c in n.get("change") or []:
                out.append(f"- Change **{c['name']}**: `{c['from']}` -> `{c['to']}`")
            if n.get("mark"):
                out.append(f"- Where in the picture: {where(n['mark'])}")
            if n.get("shot"):
                out.append(f"- Picture: `{shot_path(project['key'], n['shot']).as_posix()}`")
            if n.get("reply"):
                out.append(f"- Sent back by the owner. Last reply was: {n['reply']}")
            out.append("")
    return "\n".join(out)


def send(project):
    """Hand every open request over: writes CHANGES.md and keeps a copy of the video as the "before" version."""
    key = project["key"]
    with LOCK:
        doc = load(key)
        todo = [n for n in doc["notes"] if n["status"] in ("open", "sent")]
        if not any(n["status"] == "open" for n in todo):
            raise ValueError("There are no new change requests to send.")
        round_no = len(doc["rounds"]) + 1
        folder = DATA / "handover" / slug(key)
        folder.mkdir(parents=True, exist_ok=True)
        text = brief(project, todo, round_no)
        f = folder / "CHANGES.md"
        f.write_text(text, encoding="utf-8")
        (folder / f"round-{round_no}.md").write_text(text, encoding="utf-8")
        before = None
        watched = next((v for v in project["videos"] if v["id"] == todo[0].get("video")), project["videos"][0] if project["videos"] else None)
        if watched and watched["bytes"] <= SNAP_MAX and shutil.disk_usage(DATA).free > 2 * 2 ** 30:
            for old in folder.glob("before*.mp4"):
                old.unlink()
            before = folder / f"before-round-{round_no}.mp4"
            shutil.copy2(watched["path"], before)
        for n in todo:
            n.update(status="sent", updated=now())
        doc["rounds"].append({"round": round_no, "sent": now(), "notes": [n["n"] for n in todo], "before": before.name if before else None})
        save(doc)
    return {"file": str(f), "prompt": f"Open {f} and make the changes in it. Mark each one fixed as the file explains.", "count": len(todo), "before": bool(before)}


def counts():
    out = {}
    for f in (DATA / "notes").glob("*.json"):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except ValueError:
            continue
        c = {s: 0 for s in STATUS}
        for n in d["notes"]:
            c[n["status"]] += 1
        out[d["key"]] = c
    return out
