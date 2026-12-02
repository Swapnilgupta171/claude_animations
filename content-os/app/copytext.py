"""Text to paste, parsed from the engine's file each time it is asked for (logic.md section 5)."""
from __future__ import annotations

import os
import re

YT_TITLE_MAX = 100


def _read(item: dict) -> str | None:
    src = item.get("source") or {}
    if not (src.get("dir") and src.get("copy_file")):
        return None
    path = os.path.join(src["dir"], src["copy_file"])
    try:
        with open(path, encoding="utf-8-sig") as f:
            return f.read()
    except (OSError, ValueError):
        return None


def cut_title(text: str, limit: int = YT_TITLE_MAX) -> str:
    """Cut to `limit` characters at a word boundary."""
    if len(text) <= limit:
        return text
    head = text[:limit]
    if text[limit] != " " and " " in head:
        head = head[:head.rfind(" ")]
    return head.rstrip()


def parse_caption(text: str) -> dict:
    """caption.txt -> {title, body, sources}. Sources starts at a line that is exactly 'Sources:'."""
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    i = 0
    while i < len(lines) and not lines[i].strip():
        i += 1
    title = lines[i].strip() if i < len(lines) else ""
    rest = lines[i + 1:]
    cut = next((n for n, l in enumerate(rest) if l.strip().lower() == "sources:"), None)
    sources = None
    if cut is not None:
        sources = "\n".join(rest[cut:]).strip() or None
        rest = rest[:cut]
    body = "\n".join(rest).strip("\n")
    body = "\n".join(l.rstrip() for l in body.split("\n")).strip()
    return {"title": title, "body": body, "sources": sources}


def _felt_sense(text: str, platform: str) -> dict:
    p = parse_caption(text)
    if platform.startswith("instagram"):  # instagram (main) and instagram_trial
        fields = [{"key": "title", "label": "Title", "text": p["title"]},
                  {"key": "caption", "label": "Caption", "text": p["body"]}]
    else:
        fields = [{"key": "title", "label": "Title", "text": cut_title(p["title"])},
                  {"key": "description", "label": "Description", "text": p["body"]}]
    return {"fields": fields, "reference": p["sources"], "problem": None}


def _labelled(lines: list[str], label: str) -> tuple[int, str] | None:
    """A `- **Label:** text` line (the bullet is optional). Returns its index and the text after the label."""
    prefix = f"**{label}:**"
    for i, line in enumerate(lines):
        s = line.strip()
        if s.startswith("- "):
            s = s[2:].lstrip()
        if s.startswith(prefix):
            return i, s[len(prefix):].strip()
    return None


def parse_upload(text: str) -> dict:
    """upload.md -> {title, description, pinned_comment, related_video}; a missing label gives ''."""
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    out = {"title": "", "description": "", "pinned_comment": "", "related_video": ""}
    hit = _labelled(lines, "Title")
    if hit:
        out["title"] = re.split(r"\s{3,}\(", hit[1])[0].strip()
    for key, label in (("pinned_comment", "Pinned comment"), ("related_video", "Related video")):
        hit = _labelled(lines, label)
        if hit:
            out[key] = hit[1]
    if out["related_video"].strip().lower() == "none":
        out["related_video"] = ""
    hit = _labelled(lines, "Description")
    if hit:
        start, inline = hit
        block = [inline] if inline else []
        body = []
        for line in lines[start + 1:]:
            if line.lstrip().startswith("- **") or line.startswith("**"):
                break
            body.append(line)
        indents = [len(l) - len(l.lstrip()) for l in body if l.strip()]
        cut = min(indents) if indents else 0
        block += [l[cut:].rstrip() if l.strip() else "" for l in body]
        out["description"] = "\n".join(block).strip()
    return out


def _next_word(text: str) -> dict:
    p = parse_upload(text)
    return {"fields": [{"key": "title", "label": "Title", "text": p["title"]},
                       {"key": "description", "label": "Description", "text": p["description"]},
                       {"key": "pinned_comment", "label": "Pinned comment", "text": p["pinned_comment"]},
                       {"key": "related_video", "label": "Related video", "text": p["related_video"]}],
            "reference": None, "problem": None}


def get_fields(item: dict, platform: str) -> dict:
    """Return {fields: [{key, label, text}], reference: str|None, problem: str|None}."""
    nextword = item.get("channel") == "next-word" or (item.get("source") or {}).get("copy_file") == "upload.md"
    text = _read(item)
    if text is None:
        problem = "No upload.md in this folder" if nextword else "No caption file in this folder"
        return {"fields": [], "reference": None, "problem": problem}
    return _next_word(text) if nextword else _felt_sense(text, platform)
