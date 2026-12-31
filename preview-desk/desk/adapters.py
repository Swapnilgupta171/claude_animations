"""Turns every engine's own files into one shape the desk can show. READ-ONLY on the production folders.

A project is {key, channel, title, dir, videos, duration, size, tracks, live, stems, rebuild}.
A track is   {id, name, kind: "picture" | "sound", items: [{id, t0, t1, label, detail, src, fields}]}.
  src     where the thing is written, e.g. "scenes.json > shots[3]"  (this is what makes a change request exact)
  fields  values the owner can ask to change, [{name, value}], shown as "now -> change to"
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from pathlib import Path

WS = Path("D:/cluade-animations")
YT = Path("D:/ytvideos")
FS_ROOT = WS / "insta-animation"
FS_PROJECTS = FS_ROOT / "projects"
NW_SHORTS = YT / "videos/shorts"
NW_LONG = YT / "videos/long"
NR_SHORTS = WS / "nudge-reports/redesign/shorts"
NR_WALLS = ("archive-wall", "proof-reel")

CHANNELS = {"fs": "Felt Sense", "nw": "Next Word", "nr": "Nudge Reports"}


# ------------------------------------------------------------------ helpers
def read_json(p, default=None):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8-sig"))
    except (OSError, ValueError):
        return default


def short(value, n=90):
    s = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    s = re.sub(r"\s+", " ", s).strip()
    return s if len(s) <= n else s[: n - 1] + "…"


def field(name, value):
    return {"name": name, "value": value if isinstance(value, (int, float, str)) else json.dumps(value, ensure_ascii=False)}


def item(id_, t0, t1, label, detail="", src="", fields=None, **extra):
    return {"id": id_, "t0": round(float(t0), 3), "t1": round(max(float(t1), float(t0) + 0.04), 3), "label": str(label),
            "detail": detail, "src": src, "fields": fields or [], **extra}


def track(id_, name, kind, items, **extra):
    return {"id": id_, "name": name, "kind": kind, "items": sorted(items, key=lambda i: i["t0"]), **extra}


def mp4s(*folders):
    out = []
    for f in folders:
        f = Path(f)
        if f.is_dir():
            out += [p for p in f.iterdir() if p.suffix.lower() == ".mp4" and p.stat().st_size > 10_000]
    return sorted(set(out), key=lambda p: -p.stat().st_mtime)


def media_url(p):
    """The desk URL of a production file (server.py only serves the folders listed there)."""
    p = Path(p).resolve()
    for name, root in (("yt", YT.resolve()), ("ws", WS.resolve())):
        if p.is_relative_to(root):
            from urllib.parse import quote
            return f"/media/{name}/" + quote(p.relative_to(root).as_posix()) + f"?v={int(p.stat().st_mtime)}"
    return None


def video_entry(p, label=None):
    st = p.stat()
    return {"id": p.name, "label": label or p.name, "path": str(p), "url": media_url(p), "mtime": st.st_mtime, "bytes": st.st_size}


def newest(*paths):
    t = [Path(p).stat().st_mtime for p in paths if p and Path(p).exists()]
    return max(t) if t else 0


def voice_track(lines, src):
    return track("voice", "Voice", "sound", [
        item(f"line-{l['i']}", l["start"], l["end"], l["text"], f"line {l['i'] + 1}", src.format(i=l["i"]), [field("spoken line", l["text"])])
        for l in lines], stem="voice")


# ------------------------------------------------------------------ Felt Sense
def fs_engine(folder):
    script, scenes = read_json(folder / "script.json", {}), read_json(folder / "scenes.json", {})
    canvas = script.get("engine") == "canvas" or scenes.get("style") == "canvas"
    if not canvas:
        return FS_ROOT / "engine-lab"
    # there can be private copies of the canvas engine with extra scenes: take the first that knows them all
    used = {s.get("scene") for s in scenes.get("shots", []) if s.get("scene")}
    for e in sorted(FS_ROOT.glob("engine-canvas*")):
        if used <= set(read_json(e / "canvas-catalog.json", {}).get("shots", {})):
            return e
    return FS_ROOT / "engine-canvas"


def fs_captions(script, words):
    """The caption chunks with the same timing rule as engine/core/captions.js."""
    nm = lambda w: re.sub(r"[^a-z0-9']+", "", str(w).lower())
    caps = []
    for i, ln in enumerate(script.get("lines", [])):
        ws = [w for w in words if w.get("line") == i]
        if not ws or not ln.get("caps"):
            continue
        chunks = [c.strip() for c in ln["caps"].split("|") if c.strip()]
        counts = [len(c.split()) for c in chunks]
        total, acc, frm = sum(counts), 0, 0
        for j, c in enumerate(chunks):
            first = nm(c.split()[0])
            idx = 0 if j == 0 else next((k for k, w in enumerate(ws) if k > frm and first and
                                         (nm(w["w"]) == first or (len(first) > 2 and nm(w["w"]).startswith(first)))), -1)
            if idx < 0:
                idx = max(frm + (1 if j else 0), min(len(ws) - 1, round(acc * len(ws) / total)))
            idx = min(idx, len(ws) - 1)
            acc += counts[j]
            frm = idx
            caps.append({"line": i, "part": j, "s": ws[idx]["s"] - 0.05 if caps else 0.0, "text": c})
    return caps


def fs_project(name, folder, full):
    script = read_json(folder / "script.json", {})
    lines_doc = read_json(folder / "data/lines.json")
    lines = (lines_doc or {}).get("lines", [])
    dur = (lines_doc or {}).get("duration") or 0
    videos = [video_entry(p) for p in mp4s(folder / "renders")]
    title = script.get("title") if isinstance(script.get("title"), str) else None
    p = {"key": f"fs:{name}", "channel": "fs", "name": name, "title": title or name, "dir": str(folder), "videos": videos,
         "duration": dur, "size": [1080, 1920], "mtime": newest(folder / "script.json", folder / "scenes.json", folder / "data/mix.wav", *[v["path"] for v in videos]),
         "stage": "rendered" if videos else ("voiced" if lines else "script only")}
    if not full:
        return p
    engine = fs_engine(folder)
    scenes = read_json(folder / "scenes.json", {})
    words = read_json(folder / "data/words.json", [])
    shots, tracks = scenes.get("shots", []), []
    start = {l["i"]: l["start"] for l in lines}
    if shots and lines:
        at = [0.0 if j == 0 else start.get((s.get("lines") or [0])[0], 0) - s.get("lead", 0.3) for j, s in enumerate(shots)]
        pic, cam, trans = [], [], []
        names = {k: v["label"] for k, v in read_json(engine / "canvas-catalog.json", {}).get("shots", {}).items() if isinstance(v, dict) and v.get("label")}
        for j, s in enumerate(shots):
            end = at[j + 1] if j + 1 < len(shots) else dur
            opt = s.get("options") or {}
            extra = {k: v for k, v in opt.items() if k not in ("cameraStart", "cameraEnd")}
            detail = " · ".join(f"{k} {short(v, 40)}" for k, v in {**{"palette": s.get("palette")}, **extra}.items() if v is not None)
            src = f"scenes.json > shots[{j}]"
            pic.append(item(f"shot-{j}", at[j], end, f"{names[s['scene']]} ({s['scene']})" if s.get("scene") in names else s.get("scene", "?"), detail or s.get("note", ""), src,
                            [field("scene", s.get("scene", ""))] + ([field("palette", s["palette"])] if s.get("palette") else []) +
                            [field(k, v) for k, v in extra.items() if k != "palette"][:6]))
            if opt.get("cameraStart") or opt.get("cameraEnd"):
                a, b = opt.get("cameraStart"), opt.get("cameraEnd")
                cam.append(item(f"cam-{j}", at[j], end, f"zoom {(a or b)[0]} to {(b or a)[0]}", f"start {a}, end {b}", src + ".options",
                                [field("cameraStart", a), field("cameraEnd", b)]))
            elif s.get("camera"):
                cam.append(item(f"cam-{j}", at[j], end, short(s["camera"], 40), "", src + ".camera", [field("camera", s["camera"])]))
            if j and s.get("transition") and s["transition"] != "cut":
                trans.append(item(f"tr-{j}", at[j], at[j] + 0.7, short(s["transition"], 24), "how this shot comes in", src + ".transition",
                                  [field("transition", s["transition"])]))
        tracks.append(track("scene", "Scenes", "picture", pic))
        if cam:
            tracks.append(track("camera", "Camera", "picture", cam))
        if trans:
            tracks.append(track("transition", "Transitions", "picture", trans))
    if script.get("hook_card"):
        tracks.append(track("hook", "Hook card", "picture", [item("hook", 0, script.get("hook_card_t", 2.2),
                      script["hook_card"].replace("*", "").replace(" | ", " "), "big card in the first seconds", "script.json > hook_card",
                      [field("hook card", script["hook_card"]), field("seconds on screen", script.get("hook_card_t", 2.2))])]))
    caps = fs_captions(script, words)
    if caps:
        line_end = {l["i"]: l["end"] for l in lines}
        its = []
        for k, c in enumerate(caps):
            nxt = caps[k + 1] if k + 1 < len(caps) else None
            le = line_end.get(c["line"], dur)
            end = (le + 0.35 if nxt["s"] - le > 0.7 and nxt["line"] != c["line"] else nxt["s"]) if nxt else dur
            its.append(item(f"cap-{k}", c["s"], end, c["text"].replace("*", ""), f"line {c['line'] + 1}, part {c['part'] + 1}",
                            f"script.json > lines[{c['line']}].caps (part {c['part'] + 1})", [field("caption", c["text"])]))
        tracks.append(track("caption", "Captions", "picture", its))
    if lines:
        tracks.append(voice_track(lines, "script.json > lines[{i}].text"))
        if script.get("music", "ethereal") not in (None, "none"):
            tracks.append(fs_music(script, lines, dur))
    cues = (read_json(folder / "data/cues.json") or {}).get("cues", [])
    if cues:
        tracks.append(track("sfx", "Sound effects", "sound", [
            item(f"sfx-{k}", c["t"], c["t"] + 0.5, c["type"], f"level {c.get('gain', '-')}", f"data/cues.json > cues[{k}] (written by the engine's cues step from scenes.json)",
                 [field("sound", c["type"]), field("time", round(c["t"], 2)), field("level", c.get("gain", 0.45))], ref=[c["type"], round(c["t"], 2)])
            for k, c in enumerate(cues)], stem="sfx"))
    rel = engine.relative_to(WS).as_posix()
    p.update(tracks=tracks, wav=media_url(folder / "data/mix.wav") if (folder / "data/mix.wav").exists() else None,
             voice_wav=str(folder / "data/narration.wav"), mix_wav=str(folder / "data/mix.wav"),
             stems={"how": "fs", "mixer": str(engine / "tools/mix.py")} if lines and (folder / "data/narration.wav").exists() else None,
             live={"url": f"/live/fs/{name}/engine/index.html?capture=1"} if shots and lines and words else None,
             rebuild=[f"Engine: {rel}. The words, captions, hook card and music settings are in script.json; the pictures are in scenes.json.",
                      f"Picture or caption change: python {rel}/tools/make.py \"{folder}\" --from lint2 --draft, then --from render once the owner has seen it.",
                      f"Spoken words change: add --revoice and start from the voice step.",
                      f"Sound only: python {rel}/tools/make.py \"{folder}\" --from cues --draft."])
    return p


def fs_music(script, lines, dur):
    name = str(script.get("music", "ethereal"))
    level = script.get("music_db", -23)
    base = [field("music", name), field("music_db", level), field("music_duck", script.get("music_duck", 0.65))]
    if not script.get("music_arc", True) or len(lines) < 4:
        return track("music", "Music", "sound", [item("music", 0, dur, name, f"{level} dB", "script.json > music, music_db", base)], stem="music")
    ri = script.get("reveal", script.get("reveal_line"))
    if ri is None:
        ri = min(range(1, len(lines)), key=lambda i: abs(lines[i]["start"] - 0.68 * dur))
    rv, drop, hook = lines[int(ri)]["start"], float(script.get("reveal_drop", 0.8)), lines[0]["end"]
    src = "script.json > music, music_db"
    return track("music", "Music", "sound", [
        item("music-hook", 0, hook, f"{name}, quiet under the hook", f"{level} dB, 3 dB lower here", src, base),
        item("music-lift", hook, rv - drop, f"{name}, slow lift", f"{level} dB, rising to the reveal", src, base),
        item("music-drop", rv - drop, rv, "silence", f"before the reveal (line {int(ri) + 1})", "script.json > reveal, reveal_drop",
             [field("reveal line", int(ri)), field("silence seconds", drop)]),
        item("music-end", rv + 0.6, dur, f"{name}, calm return", f"{level} dB, 3 dB lower here", src, base)], stem="music")


# ------------------------------------------------------------------ Next Word
KIND_TRACK = {  # short.json item kind -> (track, name)
    "vid": ("footage", "Footage"), "doc": ("document", "Documents"), "pin": ("graphic", "Graphics"), "plan": ("graphic", "Graphics"),
    "boxes": ("graphic", "Graphics"), "counter": ("graphic", "Graphics"), "det": ("graphic", "Graphics"), "vu": ("graphic", "Graphics"),
    "strobe": ("light", "Light and shade"), "shade": ("light", "Light and shade"), "hud": ("hud", "Camera overlay"),
    "tty": ("text", "On-screen text"), "cap": ("caption", "Captions")}
KIND_NAME = {"vu": "sound meter", "det": "detection box", "pin": "map pin", "plan": "floor plan", "shade": "dark shade", "strobe": "flashing light", "rec": "REC mark",
             "ov": "film overlay", "inkc": "ink circle", "mapplan": "map plan", "shadow": "shadow", "dots": "dots", "cursor": "mouse pointer"}
ORDER = ["scene", "footage", "document", "graphic", "light", "hud", "text", "caption"]


def nw_label(o):
    k = o.get("k") or o.get("type")
    if k == "cap":
        return " ".join(w["w"] for w in o.get("words", []))
    if k == "tty":
        return " / ".join(l.get("s", "") for l in o.get("lines", []))
    if k == "vid":
        return os.path.basename(o.get("src", ""))
    if k == "hud":
        return " ".join(x for x in (o.get("cam"), o.get("sub")) if x) or "camera overlay"
    if k == "counter":
        return f"{o.get('from')} to {o.get('to')} {o.get('label') or ''}".strip()
    if isinstance(o.get("lines"), list):
        return " / ".join(short(l.get("text", l.get("t", "")) if isinstance(l, dict) else l, 40) for l in o["lines"])
    return short(o.get("text") or o.get("full") or o.get("label") or (os.path.basename(o["src"]) if o.get("src") else KIND_NAME.get(k, k)), 60)


def nw_fields(o):
    k = o.get("k") or o.get("type")
    out = []
    if k == "cap":
        out.append(field("caption", nw_label(o)))
    elif k == "tty":
        out.append(field("text", nw_label(o)))
    for name in ("text", "src", "filter", "size", "x", "y", "zoom", "a"):
        if o.get(name) is not None and len(out) < 6:
            out.append(field(name, o[name]))
    return out


def nw_short_tracks(folder, doc):
    groups = {}
    scenes = []
    for i, s in enumerate(doc["scenes"]):
        kinds = [it["k"] for it in s.get("items", [])]
        scenes.append(item(f"scene-{i}", s["t0"], s["t1"], f"Scene {i + 1}", ", ".join(dict.fromkeys(KIND_TRACK.get(k, (k, k))[1].lower() for k in kinds)),
                           f"short.json > scenes[{i}]", [field("start", s["t0"]), field("end", s["t1"]), field("zoom", s.get("cam", [1, 1]))]))
        for j, o in enumerate(s.get("items", [])):
            tid, tname = KIND_TRACK.get(o["k"], ("graphic", "Graphics"))
            a, b = s["t0"], s["t1"]
            if o["k"] == "cap" and o.get("words"):
                a = max(a, o["words"][0]["t"])
            elif o["k"] in ("counter",) and o.get("t"):
                a = max(a, o["t"])
            groups.setdefault(tid, (tname, []))[1].append(item(f"i{i}-{j}", a, b, nw_label(o), o["k"], f"short.json > scenes[{i}].items[{j}]", nw_fields(o)))
    out = [track("scene", "Scenes", "picture", scenes)]
    out += [track(t, groups[t][0], "picture", groups[t][1]) for t in ORDER if t in groups]
    moments = [item(f"{n}-{i}", t, t + 0.3, lab, "", f"short.json > {n}[{i}]", [field("time", t)])
               for n, lab in (("hits", "red hit + shake"), ("flashes", "white flash"), ("glitch", "glitch")) for i, t in enumerate(doc.get(n) or [])]
    if moments:
        out.append(track("impact", "Hits and flashes", "picture", moments))
    return out


def nw_cues(cues, src):
    return track("sfx", "Sound effects", "sound", [
        item(f"sfx-{k}", c["t"], c["t"] + float(c.get("dur") or 0.5), c["name"].replace("_", " "), f"{c.get('db', 0)} dB", f"{src}[{k}]",
             [field("sound", c["name"]), field("time", c["t"]), field("level dB", c.get("db", 0))]) for k, c in enumerate(cues)], stem="sfx")


def words_captions(words, src="data/words.json"):
    """Spoken words in groups of about four, for videos whose captions are drawn by a script we cannot read as data."""
    out, cur = [], []
    for w in words + [None]:
        if cur and (w is None or w["line"] != cur[-1]["line"] or len(cur) >= 4):
            out.append(item(f"w-{len(out)}", cur[0]["s"], cur[-1]["e"], " ".join(x["w"] for x in cur), f"line {cur[0]['line'] + 1}",
                            f"{src} (words {cur[0]['w']} to {cur[-1]['w']})", [field("words", " ".join(x["w"] for x in cur))]))
            cur = []
        if w:
            cur.append(w)
    return out


def nw_short(name, folder, full):
    script, status = read_json(folder / "script.json", {}), read_json(folder / "status.json", {})
    lines_doc = read_json(folder / "data/lines.json") or {}
    code = name.split("-")[0]
    vids = mp4s(folder / "final", folder / "renders")
    if (folder / "final").is_dir() and len({(v.stat().st_size) for v in vids}) < len(vids):   # final/ and renders/ hold the same file
        seen, keep = set(), []
        for v in sorted(vids, key=lambda v: v.parent.name != "final"):
            if v.stat().st_size not in seen:
                seen.add(v.stat().st_size)
                keep.append(v)
        vids = keep
    vids.sort(key=lambda v: v.stem.startswith("picture"))   # picture.mp4 is the silent half of a render: offer it last
    videos = [video_entry(v) for v in vids]
    doc = read_json(folder / "short.json")
    p = {"key": f"nw:short/{name}", "channel": "nw", "name": name, "title": f"{code} {str(script.get('title') or name).title() if str(script.get('title') or '').isupper() else script.get('title') or name}",
         "dir": str(folder), "videos": videos, "duration": lines_doc.get("duration") or 0, "size": [1080, 1920],
         "mtime": newest(folder / "script.json", folder / "short.json", folder / "mix.wav", *vids), "stage": status.get("stage") or ("rendered" if videos else "script only")}
    if not full:
        return p
    tracks, live, stems, cues, src = [], None, None, None, "cues.json > "
    style = NW_SHORTS / "_styles/full"
    mix = folder / "mix.wav"
    if doc:
        tracks += nw_short_tracks(folder, doc)
        p["duration"] = doc.get("dur") or p["duration"]
        live = {"url": f"/engine-casefile/short.html?desk=short&d=/videos/shorts/{name}/"}
        cues = read_json(folder / "cues.json")
        gen = "gen_cam.py" if name[:3] in ("S38", "S39", "S40") else "gen_shorts.py"
        rebuild = [f"short.json and cues.json are WRITTEN BY D:/ytvideos/videos/shorts/{gen}. Make the change there and run it again, or it will be overwritten.",
                   f"Sound: {'mix_cam.py' if gen == 'gen_cam.py' else 'mix_short.py'} {name}. Check frames with stills.sh, then render_short.sh {name}."]
        stems = {"how": "nw", "mixer": str(NW_SHORTS / ("mix_cam.py" if gen == "gen_cam.py" else "mix_short.py")), "sid": name}
    else:
        words = read_json(folder / "data/words.json", [])
        if words:
            tracks.append(track("caption", "Words on screen", "picture", words_captions(words)))
        c = read_json(style / f"{code}_cues.json")
        if c:
            cues, src = c.get("cues"), f"_styles/full/{code}_cues.json > cues"
        if not mix.exists() and (style / f"{code}_mix.wav").exists():
            mix = style / f"{code}_mix.wav"
        rebuild = ["Pictures and timing are drawn by a Python script, not a data file: " +
                   (f"D:/ytvideos/videos/shorts/{name}/build.py and sound.py." if (folder / "build.py").exists() else "D:/ytvideos/videos/shorts/_styles/tools/anim_full.py (S44: engine3d/engine/src/videos/S44). Read _styles/EXPERIMENT.md first.")]
    lines = lines_doc.get("lines", [])
    if lines:
        tracks.append(voice_track(lines, "script.json > lines[{i}].text"))
    if doc and lines:
        tracks.append(track("music", "Bed and ambience", "sound", [item("bed", 0, p["duration"], "dark bed", "ducked under the voice", f"{Path(stems['mixer']).name} (beds)", [field("bed level", "as mixed")])], stem="music"))
    if cues:
        tracks.append(nw_cues(cues, src if src.endswith("cues") else "cues.json > cues"))
    p.update(tracks=tracks, live=live, stems=stems, voice_wav=str(folder / "data/narration.wav"), mix_wav=str(mix) if mix.exists() else None,
             rebuild=["Rules: D:/ytvideos/AGENTS.md and docs/rules.md. Never publish. Preview frames before any render."] + rebuild)
    return p


LONG_KIND = {"ov": "Film overlays", "doc": "Documents", "img": "Documents", "board": "Documents", "loupe": "Documents", "clock": "Graphics", "route": "Graphics", "string": "Graphics",
             "inkc": "Graphics", "mapplan": "Graphics", "radar": "Graphics", "dots": "Graphics", "optical": "Graphics", "cursor": "Graphics", "rec": "Graphics", "code": "Graphics",
             "shade": "Light and shade", "shadow": "Light and shade"}


def nw_long(name, folder, full):
    script, status = read_json(folder / "script.json", {}), read_json(folder / "status.json", {})
    builds = sorted([b for b in folder.glob("build*") if (b / "scenes.json").exists()], key=lambda b: -(b / "scenes.json").stat().st_mtime)
    vids = mp4s(folder / "final", folder / "renders", folder / "preview", folder)
    p = {"key": f"nw:long/{name}", "channel": "nw", "name": name, "title": script.get("title") or name, "dir": str(folder), "videos": [video_entry(v) for v in vids],
         "duration": 0, "size": [1920, 1080], "mtime": newest(folder / "script.json", *vids), "stage": status.get("stage") or ("rendered" if vids else "in work")}
    if not builds:
        return p if vids else None
    b = builds[0]
    if not full:
        return p
    doc = read_json(b / "scenes.json")
    plan = read_json(b / "mix_plan.json")
    rel = b.name
    groups, scenes = {}, []
    for i, s in enumerate(doc["scenes"]):
        plate = s.get("pvideo") or s.get("plate")
        src = f"{rel}/scenes.json > scenes[{i}]"
        scenes.append(item(f"scene-{i}", s["t0"], s["t1"], short(s.get("note") or f"Scene {i + 1}", 70), f"{os.path.basename(plate) if plate else 'no plate'} · comes in: {s.get('enter')}", src,
                           [field("picture", plate or ""), field("comes in", s.get("enter") or ""), field("camera", s.get("cam") or ""), field("colour", s.get("pgrade") or "")]))
        for j, o in enumerate(s.get("layers", [])):
            g = LONG_KIND.get(o["type"], "On-screen text")
            a = s["t0"] if o.get("t") is None else o["t"]
            groups.setdefault(g, []).append(item(f"l{i}-{j}", a, o.get("until") or s["t1"], nw_label(o), o["type"], f"{src}.layers[{j}]", nw_fields(o)))
    tracks = [track("scene", "Scenes", "picture", scenes)]
    ids = {"Film overlays": "film", "Documents": "document", "Graphics": "graphic", "Light and shade": "light", "On-screen text": "text"}
    tracks += [track(ids[g], g, "picture", groups[g]) for g in ids if g in groups]
    if doc.get("captions"):
        def cap_text(c):
            w = c.get("words") or c.get("w") or c.get("text") or ""
            return w if isinstance(w, str) else " ".join(str(x.get("text", x.get("w", "")) if isinstance(x, dict) else (x[0] if isinstance(x, list) else x)) for x in w)
        tracks.append(track("caption", "Captions", "picture", [item(f"cap-{k}", c["t0"], c["t1"], cap_text(c), "", f"{rel}/scenes.json > captions[{k}]", [field("caption", cap_text(c))])
                                                               for k, c in enumerate(doc["captions"])]))
    lines = (read_json(folder / "data/lines.json") or {}).get("lines", [])
    if lines:
        tracks.append(voice_track(lines, "script.json > lines[{i}].text"))
    if plan:
        music = [item("music", 0, plan["duration"], "music bed", f"{plan.get('music_db')} dB, ducks {plan.get('duck_db')} dB", f"{rel}/mix_plan.json > music_db", [field("music_db", plan.get("music_db")), field("duck_db", plan.get("duck_db"))])]
        music += [item(f"mg-{k}", a, c, "music drop", f"{db} dB", f"{rel}/mix_plan.json > music_gain[{k}]", [field("level dB", db)]) for k, (a, c, db) in enumerate(plan.get("music_gain", []))]
        tracks.append(track("music", "Music", "sound", music, stem="music"))
        tracks.append(track("sfx", "Sound effects", "sound", [
            item(f"sfx-{k}", c["t"], c["t"] + float(c.get("len") or 0.5), (c.get("id") or Path(c["file"]).stem), f"{c.get('db', 0)} dB" + (f" · {c['why']}" if c.get("why") else ""),
                 f"{rel}/mix_plan.json > sfx[{k}]", [field("sound", c.get("id") or c["file"]), field("time", c["t"]), field("level dB", c.get("db", 0))]) for k, c in enumerate(plan.get("sfx") or [])], stem="sfx"))
    page = "case.html"
    p.update(duration=doc["total"], tracks=tracks, live={"url": f"/engine-casefile/{page}?desk=long&embed=1&d=/videos/long/{name}/{rel}/"},
             voice_wav=(plan or {}).get("dialogue") or str(folder / "data/narration.wav"), mix_wav=str(b / "mix.wav") if (b / "mix.wav").exists() else None,
             stems={"how": "plan", "plan": str(b / "mix_plan.json")} if plan else None,
             rebuild=["Rules: D:/ytvideos/AGENTS.md and docs/rules.md. Never publish. Preview before any render.",
                      f"{rel}/scenes.json and {rel}/mix_plan.json are written by the Python scripts in {rel}/ (scenes.py / merge.py / sound.py). Make the change there and run them again."])
    return p


# ------------------------------------------------------------------ Nudge Reports
def wall_name(kind, reel):
    m = re.search(rf"'{reel}':'([^']+)'", (NR_SHORTS / kind / "final.py").read_text(encoding="utf-8")) if (NR_SHORTS / kind / "final.py").exists() else None
    return m.group(1) if m else None


DUMP = """import sys,json;sys.dont_write_bytecode=True;sys.path.insert(0,sys.argv[1]);import acting as a
print(json.dumps({k:getattr(a,k,[]) for k in('DUR','CUES','GROOVE','CHORDS','A','STOPS')}))"""
_acting = {}


def acting(folder):
    f = folder / "acting.py"
    k = (str(f), f.stat().st_mtime, (folder / "voice.json").stat().st_mtime)
    if k not in _acting:
        r = subprocess.run([sys.executable, "-B", "-c", DUMP, str(folder)], capture_output=True, text=True, timeout=20)
        _acting[k] = json.loads(r.stdout) if r.returncode == 0 else {}
    return _acting[k]


def wall_pictures(js, vl, dur):
    """The board stops (where the camera rests) and the paper labels, read from reel.js."""
    def when(x):
        m = re.fullmatch(r"wt\((\d+),(\d+)\)([+-][\d.]+)?", x)
        try:
            return vl[int(m[1])]["words"][int(m[2])][1] + float(m[3] or 0) if m else float(cut if x == "CUT" else x)
        except (IndexError, KeyError, ValueError, TypeError):
            return None
    m = re.search(r"CUT=(-?[\d.]+)", js)
    cut = float(m[1]) if m else 0
    stops = [(0.0, "KA[0]" if cut > 0 else "KB[0]")]
    m = re.search(r"\bKB=\[(.*?)\];", js, re.S)
    if m:
        n = 0
        for k in re.finditer(r"\[(CUT|[\d.]+),((?:[^\[\]]|\[[^\]]*\])*)\]", m[1]):
            t, ease = when(k[1]), k[2].rsplit(",", 1)[-1]
            if t is not None and t > 0 and (k[1] == "CUT" or ease in ("eS", "eM")):
                stops.append((t, f"KB[{n}]"))
            n += 1
    stops = [s for k, s in enumerate(stops) if not k or s[0] - stops[k - 1][0] > 0.3]
    board = []
    for k, (t, src) in enumerate(stops):
        end = stops[k + 1][0] if k + 1 < len(stops) else dur
        said = next((l["text"] for l in vl if l["t1"] > t + 0.2), "")
        board.append(item(f"stop-{k}", t, end, f"Stop {k + 1}: {short(said, 44)}", "what the camera rests on", f"reel.js > {src} (camera), beats() (pictures)"))
    texts = {m[1]: m[3] for m in re.finditer(r"\b(?:label|ink)\('(\w+)',(['\"])(.*?)\2", js)}
    labels = []
    for m in re.finditer(r"\brev\('(\w+)',[^,()]+,[^,()]+,t,(wt\(\d+,\d+\)(?:[+-][\d.]+)?|-?[\d.]+)", js):
        t = when(m[2])
        if t is None or m[1] not in texts:
            continue
        t = max(0.0, t)
        words = re.sub(r"\\u([0-9a-fA-F]{4})", lambda u: chr(int(u[1], 16)), texts[m[1]])
        end = next((b["t1"] for b in board if b["t0"] - 0.5 <= t < b["t1"] - 0.3), dur)
        labels.append(item(f"lab-{m[1]}", t, max(end, t + 0.6), words, "paper label", f"reel.js > label('{m[1]}') and rev('{m[1]}')", [field("text", words), field("appears at", round(t, 2))]))
    return board, sorted(labels, key=lambda i: i["t0"])


def nr_wall(kind, reel, folder, full):
    voice = read_json(folder / "voice.json", {})
    fin = wall_name(kind, reel)
    vids = [v for v in mp4s(NR_SHORTS / kind / "final") if fin and v.name.startswith(fin) and "MASTER" not in v.name] + \
           [v for v in mp4s(folder / "tmp") if v.name == "draft.mp4"]
    title = re.sub(r"^\w+-", "", fin).replace("-", " ").capitalize() if fin else reel
    p = {"key": f"nr:{kind}/{reel}", "channel": "nr", "name": f"{kind}/{reel}", "title": title, "dir": str(folder), "duration": voice.get("dur", 0), "size": [1080, 1920],
         "videos": [video_entry(v, "draft (small)" if v.name == "draft.mp4" else v.name) for v in vids], "mtime": newest(folder / "reel.js", folder / "voice.json", *vids),
         "stage": "rendered" if vids else "in work"}
    if not full:
        return p
    a = acting(folder)
    dur = a.get("DUR") or p["duration"]
    vl = voice.get("lines", [])
    lines = [{"i": i, "text": l["text"], "start": l["t0"], "end": l["t1"]} for i, l in enumerate(vl)]
    js = (folder / "reel.js").read_text(encoding="utf-8", errors="replace")
    tracks = []
    poses = a.get("A") or []
    if poses:
        its = []
        for k, (t, d) in enumerate(poses):
            end = poses[k + 1][0] if k + 1 < len(poses) else dur
            its.append(item(f"pose-{k}", t, end, d.get("pose") or ("looks " + short(d.get("look", ""), 20)), " · ".join(f"{x} {short(v, 24)}" for x, v in d.items() if x != "pose"),
                            f"acting.py > A[{k}]", [field(x, v) for x, v in d.items()]))
        tracks.append(track("nudge", "Nudge acting", "picture", its))
    if a.get("STOPS"):
        tracks.append(track("moves", "Nudge moves", "picture", [item(f"move-{k}", s[0], s[1], f"moves to {round(s[2])}, {round(s[3])}", f"size {round(s[4])}", f"acting.py > STOPS[{k}]",
                      [field("x", s[2]), field("y", s[3]), field("size", s[4])]) for k, s in enumerate(a["STOPS"])]))
    board, labels = wall_pictures(js, vl, dur)
    if board:
        tracks.insert(0, track("scene", "Board", "picture", board))
    if labels:
        tracks.insert(1 if board else 0, track("text", "Labels", "picture", labels))
    m = re.search(r"CR\s*=\s*\[(\[.*?\])\]\s*[;,\n]", js, re.S)
    if m:
        cr = re.findall(r"\[\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*(['\"])(.*?)\3\s*\]", m.group(1))
        if cr:
            tracks.append(track("credit", "Source credits", "picture", [item(f"cr-{k}", c[0], c[1], c[3], "source line", f"reel.js > CR[{k}]", [field("credit", c[3])]) for k, c in enumerate(cr)]))
    if lines:
        tracks.append(voice_track(lines, "SCRIPT.md line {i} (voice.json > lines[{i}])"))
    if a.get("GROOVE"):
        tracks.append(track("music", "Music", "sound", [item(f"g-{k}", g[0], g[1], "groove, full" if g[2] else "groove, light", "made in mix.py", f"acting.py > GROOVE[{k}]", [field("start", round(g[0], 2)), field("end", round(g[1], 2)), field("full", str(g[2]))])
                            for k, g in enumerate(a["GROOVE"])] + [item(f"ch-{k}", c[0], c[0] + 2.4, "closing chord", "", f"acting.py > CHORDS[{k}]") for k, c in enumerate(a.get("CHORDS") or [])], stem="music"))
    if a.get("CUES"):
        tracks.append(track("sfx", "Sound effects", "sound", [item(f"sfx-{k}", c[0], c[0] + 0.5, c[1], f"{c[2]} dB", f"acting.py > CUES[{k}]",
                            [field("sound", c[1]), field("time", round(c[0], 2)), field("level dB", c[2])]) for k, c in enumerate(a["CUES"])], stem="sfx"))
    mix = folder / "tmp/mix.wav"
    has_live = (folder / "stage.html").exists() and (folder / "tmp/n").is_dir() and (folder / "tmp/voice.js").exists()
    p.update(duration=dur, tracks=tracks, voice_wav=str(folder / "voice.wav"), mix_wav=str(mix) if mix.exists() else None,
             live={"url": f"/media/ws/nudge-reports/redesign/shorts/{kind}/{reel}/stage.html?desk=wall&q=.5"} if has_live else None,
             stems={"how": "wall", "folder": str(folder)} if a.get("CUES") and (folder / "tmp/bed.wav").exists() else None,
             rebuild=["Rules: nudge-reports/AGENTS.md. Discuss script changes first; the owner's own voice is in voice.wav, so new words need a new recording.",
                      f"Pictures: {kind}/{reel}/reel.js. Nudge, sound cues and music: {kind}/{reel}/acting.py. Shared look: {kind}/wall.js.",
                      f"Sound: python mix.py {reel} (in shorts/{kind}). Show a draft before the full render."])
    return p


def nr_collage(name, folder, full):
    vids = mp4s(folder)
    if not vids:
        return None
    p = {"key": f"nr:collage/{name}", "channel": "nr", "name": f"collage/{name}", "title": f"Collage {name}", "dir": str(folder), "duration": 0, "size": [1080, 1920],
         "videos": [video_entry(v) for v in vids], "mtime": newest(*vids), "stage": "rendered"}
    if full:
        v = read_json(NR_SHORTS / f"format/{name}/voice/voice.json", {})
        ls = v.get("lines") if isinstance(v, dict) else None
        tracks = []
        try:
            tracks.append(voice_track([{"i": i, "text": l["text"], "start": l["t0"], "end": l["t1"]} for i, l in enumerate(ls)], "voice line {i}"))
        except (KeyError, TypeError):
            pass
        mix = folder / "mix.wav"
        p.update(tracks=tracks, live=None, stems=None, voice_wav=None, mix_wav=str(mix) if mix.exists() else None,
                 rebuild=["Rules: nudge-reports/AGENTS.md. Pictures are in reel.js in this folder; scripts in shorts/format/."])
    return p


# ------------------------------------------------------------------ public
def sources():
    """Every (key, builder) without reading more than folder names."""
    if FS_PROJECTS.is_dir():
        for d in FS_PROJECTS.iterdir():
            if d.is_dir() and (d / "script.json").exists():
                yield f"fs:{d.name}", (lambda full, d=d: fs_project(d.name, d, full))
    if NW_SHORTS.is_dir():
        for d in NW_SHORTS.iterdir():
            if d.is_dir() and re.match(r"S\d+-", d.name):
                yield f"nw:short/{d.name}", (lambda full, d=d: nw_short(d.name, d, full))
    if NW_LONG.is_dir():
        for d in NW_LONG.iterdir():
            if d.is_dir() and not d.name.startswith("_"):
                yield f"nw:long/{d.name}", (lambda full, d=d: nw_long(d.name, d, full))
    for kind in NR_WALLS:
        base = NR_SHORTS / kind
        if base.is_dir():
            for d in base.iterdir():
                if (d / "reel.js").exists() and (d / "voice.json").exists():
                    yield f"nr:{kind}/{d.name}", (lambda full, d=d, kind=kind: nr_wall(kind, d.name, d, full))
    base = NR_SHORTS / "collage/reels"
    if base.is_dir():
        for d in base.iterdir():
            if d.is_dir():
                yield f"nr:collage/{d.name}", (lambda full, d=d: nr_collage(d.name, d, full))


def library():
    out = []
    for key, build in sources():
        try:
            p = build(False)
        except Exception as e:  # one broken folder must not empty the library
            p = {"key": key, "channel": key[:2], "title": key, "name": key, "videos": [], "mtime": 0, "stage": "unreadable", "error": str(e), "duration": 0}
        if p:
            out.append({**{k: v for k, v in p.items() if k not in ("videos", "dir")}, "video_count": len(p["videos"])})
    return sorted(out, key=lambda p: -p["mtime"])


def project(key):
    for k, build in sources():
        if k == key:
            return build(True)
    return None
