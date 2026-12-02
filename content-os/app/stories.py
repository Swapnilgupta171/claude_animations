"""Stories: one idea told one way, made as one or more cuts (Phase 1, 2026-11-30).

A cut is a ledger item (one rendered video; its id never changes). Every item carries `story` (a story id) and
`story_by` ("inferred" or "owner"). ledger["stories"] holds {story id: {"title", "made"}}.

Inference (only for items the owner has not set), strongest first:
  1. lab script.json `reel_lab.variant` says "re-make of <project>"  -> that project's story
  2. a Reel Lab id (FS-004C3 in the variant, or a studio folder fs-004c3) -> the angle's story "s:fs-004c"
  3. a lab variant code (M2, M3) when the lab has project M          -> M's story
  4. a lab remake (R01_strong_one) whose name ends another lab project's name (N_strong_one) -> that story
  5. a studio folder ending -v2, -v3 when the base folder exists      -> the base folder's story
  6. otherwise the item is its own story
The owner's choice always wins and is never re-inferred.
"""
from __future__ import annotations

import os
import re

FS_ID = re.compile(r"\bfs-(\d{3})([a-z])\d\b", re.I)
REMAKE_OF = re.compile(r"re-?make of ([A-Za-z0-9_]+)", re.I)
LAB_CODE = re.compile(r"^([A-Z])(\d+)?_(.+)$")
REMAKE_CODE = re.compile(r"^R\d+_(.+)$")
DATED = re.compile(r"^\d{4}-\d{2}-\d{2}_(.+)$")
VERSION = re.compile(r"^(.+)-v\d+$")


def _folder(item: dict) -> str:
    d = (item.get("source") or {}).get("dir") or ""
    m = DATED.match(os.path.basename(d.rstrip("/\\")))
    return m.group(1) if m else ""


def own_story(item: dict) -> str:
    return "s:" + item["id"].split(":", 1)[-1].lower()


def infer(ledger: dict) -> dict[str, str]:
    """Pure: {item id: story id} for every item."""
    items = ledger.get("items", {})
    projects = ledger.get("projects", {})
    # lab project name -> item id, per channel
    lab = {}
    for iid, it in items.items():
        key = it.get("project")
        if key and key in projects:
            lab[(it.get("channel"), projects[key]["name"])] = iid
    studio_folders = {(it.get("channel"), _folder(it)): iid for iid, it in items.items() if _folder(it)}
    memo: dict[str, str] = {}

    def key_for(iid: str, depth: int = 0) -> str:
        if iid in memo:
            return memo[iid]
        it = items[iid]
        ch = it.get("channel")
        out = None
        if depth < 5:
            if it.get("story_by") == "owner" and it.get("story"):
                out = it["story"]
            variant = (it.get("tags") or {}).get("variant") or ""
            pname = projects.get(it.get("project") or "", {}).get("name")
            if out is None and variant:
                m = REMAKE_OF.search(variant)
                target = lab.get((ch, m.group(1))) if m else None
                if target and target != iid:
                    out = key_for(target, depth + 1)
            if out is None:
                m = FS_ID.search(variant.replace("FS-", "fs-")) or FS_ID.search(_folder(it))
                if m:
                    out = f"s:fs-{m.group(1)}{m.group(2).lower()}"
            if out is None and pname:
                m = LAB_CODE.match(pname)
                if m and m.group(2):
                    base = next((iid2 for (c, n), iid2 in lab.items() if c == ch and n.split("_", 1)[0] == m.group(1)), None)
                    if base and base != iid:
                        out = key_for(base, depth + 1)
                m = REMAKE_CODE.match(pname)
                if out is None and m:
                    slug = m.group(1)
                    for (c, n), iid2 in sorted(lab.items()):
                        if c != ch or iid2 == iid or REMAKE_CODE.match(n):
                            continue
                        rest = n.split("_", 1)[1] if "_" in n else n
                        if rest == slug or rest.endswith("_" + slug):
                            out = key_for(iid2, depth + 1)
                            break
            if out is None:
                m = VERSION.match(_folder(it))
                base = studio_folders.get((ch, m.group(1))) if m else None
                if base and base != iid:
                    out = key_for(base, depth + 1)
        memo[iid] = out or own_story(it)
        return memo[iid]

    return {iid: key_for(iid) for iid in items}


def apply(ledger: dict) -> None:
    """Set `story` on every item the owner has not set, then rebuild ledger["stories"] (titles from the first cut)."""
    items = ledger.get("items", {})
    for iid, sid in infer(ledger).items():
        it = items[iid]
        if it.get("story_by") == "owner" and it.get("story"):
            continue
        it["story"], it["story_by"] = sid, "inferred"
    old = ledger.get("stories") or {}
    stories: dict[str, dict] = {}
    for iid in sorted(items, key=lambda i: (items[i].get("made") or "", i)):
        it = items[iid]
        sid = it["story"]
        s = stories.setdefault(sid, {"title": (old.get(sid) or {}).get("title_owner") or it.get("title"),
                                     "made": it.get("made"), "channel": it.get("channel"), "cuts": []})
        s["cuts"].append(iid)
        if (old.get(sid) or {}).get("title_owner"):
            s["title_owner"] = old[sid]["title_owner"]
    ledger["stories"] = stories


class StoryError(ValueError):
    pass


def set_story(ledger: dict, item_id: str, target: str, title: str | None = None) -> str:
    """The owner moves a cut: target = another item's id (join its story), a story id, "new" or "auto"."""
    items = ledger.get("items", {})
    it = items.get(item_id)
    if not it:
        raise StoryError("That video is not in the ledger.")
    if target == "auto":
        it.pop("story_by", None)
        it.pop("story", None)
    elif target == "new":
        it["story"], it["story_by"] = own_story(it), "owner"
    else:
        if target in items:
            sid, ch = items[target].get("story") or own_story(items[target]), items[target].get("channel")
        elif target in (ledger.get("stories") or {}):
            sid, ch = target, ledger["stories"][target].get("channel")
        else:
            raise StoryError("Pick another video or a story that exists.")
        if ch != it.get("channel"):
            raise StoryError("A story stays inside one channel.")
        it["story"], it["story_by"] = sid, "owner"
    apply(ledger)
    if title is not None:
        s = ledger["stories"][it["story"]]
        s["title_owner"] = title.strip() or None
        s["title"] = s["title_owner"] or s["title"]
    return it["story"]
