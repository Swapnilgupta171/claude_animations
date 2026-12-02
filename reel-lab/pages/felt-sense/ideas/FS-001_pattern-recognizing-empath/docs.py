"""Write the concept docs for FS-001: CONCEPT.md (overview) and one ANGLE.md per angle subfolder.

Sources: build.py (scripts, hooks, shots), the studio projects' data/lines.json (real spoken timings),
and the Reel Lab ledger (schedule, scores, winners). Re-run any time:  python docs.py
"""
import importlib.util
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("build", HERE / "build.py")
B = importlib.util.module_from_spec(spec)
spec.loader.exec_module(B)

LEDGER = HERE.parents[1] / "ledger.json"
STUDIO = B.STUDIO
ID = "FS-001"
TITLE = "The Pattern-Recognizing Empath"

ANGLES = {
    "a": {"folder": "A_pattern_where-it-comes-from", "lens": "pattern", "title": "Learned in the house that scared you",
          "series": "why_you",
          "claim": "Her noticing isn't a quirk. It's an old survival alarm, built in a home where moods changed without warning, and it still scans rooms that are safe now.",
          "for": "Women who grew up reading a parent's mood to stay safe, and now can't switch it off."},
    "b": {"folder": "B_cost_she-doubts-herself", "lens": "cost", "title": "You see it first, then talk yourself out of it",
          "series": "boundaries",
          "claim": "The real cost isn't other people doubting her. It's that she learned to doubt her own body, which does the math before her mind can explain it.",
          "for": "The empath who saw the red flag in week one and stayed quiet because she had no proof."},
    "c": {"folder": "C_other-side_nobody-reads-her", "lens": "other_side", "title": "Reads everyone, nobody reads her back",
          "series": "two_hearts",
          "claim": "The one who catches everyone's quiet is the easiest one to miss. She's allowed to say it first, and to find people who learn her patterns.",
          "for": "The friend who checks on everyone and is lonely inside it."},
}

# Why each hook might win or lose (written by hand; the numbers come from the real voice files).
WHY = {
    "a1": ("Names her (identity, like the 109K Self-Sabotaging hook) and hides the origin in a twist: she read people before she could read words.",
           "Long word \"pattern-recognizing\" makes it about 4 s spoken, over the 3 s target. It's also the same label opener the page has used before."),
    "a2": ("Speaks straight to \"you\" and tucks the cause into five words (\"because once, you had to\"). It suggests the childhood without saying it.",
           "There's no identity name and no visible picture word, so it relies on the sting alone."),
    "a3": ("The strongest contrast of the three: gift vs. the house that scared you. The trauma origin is up front.",
           "It's heavy for viewers without that history, and they may swipe because it isn't them."),
    "b1": ("Names the whole cycle in one line, seeing it and then doubting it, and implies the pain without saying it.",
           "\"Some empaths\" is softer than \"you\". The pain word only comes at the very end."),
    "b2": ("Concrete and shareable: red flag + apologizing for seeing it. A moment she has lived.",
           "\"Red flag\" is an overused phrase, and the line is 12 words."),
    "b3": ("A clean paradox (first to see, last to believe) that begs for an explanation.",
           "It's abstract, with no picture or \"you\" in the line. The lineup opening carries the visual."),
    "c1": ("Loneliness in a mirror: reads everyone, nobody reads her back. Built for shares (\"this is you\").",
           "It switches from \"her\" in the hook to \"you\" in the body."),
    "c2": ("Turns the question back on the viewer. It assumes yes, so she can't answer it with a \"no\".",
           "A question hook is softer than a statement, and \"do\" is a weak final word."),
    "c3": ("A paradox (notices everything, easiest to miss) said like a quiet truth.",
           "It's abstract, and works only if the opening picture lands fast."),
}


def load(path, default):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def timing(vid):
    d = load(STUDIO / "projects" / f"{B.DATE}_{vid}" / "data" / "lines.json", {})
    return d.get("duration"), {l["i"]: (l["start"], l["end"]) for l in d.get("lines", [])}


def scene_of(shots, i):
    for s in shots:
        if i in s["lines"]:
            return s["scene"]
    return "?"


def lab_variant(led, L, h):
    return (((led.get("ideas", {}).get(ID) or {}).get("angles", {}).get(L.upper()) or {}).get("variants", {}).get(h)) or {}


def hook_rows(k, A, led):
    rows = []
    for h, H in A["hooks"].items():
        vid = f"fs-001{k}{h}"
        dur, t = timing(vid)
        spoken = f"{t[0][1] - t[0][0]:.1f} s" if 0 in t else "?"
        pain = f"{t[1][1]:.1f} s" if 1 in t else "?"
        v = lab_variant(led, k, h)
        rows.append({"vid": vid.upper(), "h": h, "type": H["type"], "line": H["line"]["text"],
                     "words": len(H["line"]["text"].split()), "spoken": spoken, "line1_end": pain,
                     "length": f"{dur:.1f} s" if dur else "?", "card": H["card"].replace(" | ", " / ").replace("*", ""),
                     "cover": H["cover"].replace("*", ""), "scene": H["shot"]["scene"],
                     "beats": ", ".join(f"{b['do']} on \"{b['on']}\"" for b in H["shot"].get("beats", [])),
                     "slot": (v.get("trial_at") or "")[:16].replace("T", " "), "status": v.get("status", "-"),
                     "score": v.get("score"), "hit": v.get("hit"), "why": WHY[f"{k}{h}"]})
    return rows


def angle_md(k, A, meta, led):
    rows = hook_rows(k, A, led)
    _, t = timing(f"fs-001{k}1")
    ang = ((led.get("ideas", {}).get(ID) or {}).get("angles", {}).get(k.upper())) or {}
    out = [f"# {ID}{k.upper()} · {meta['title']}", "",
           f"Concept: [{TITLE}](../CONCEPT.md) · Lens: `{meta['lens']}` · Series: `{meta['series']}` · Palette: {A['palette']} → {A['warm']['to']}",
           f"Reel Lab status: **{ang.get('status', 'open')}**" + (f" · winner **{ang['winner']}**" if ang.get("winner") else ""), "",
           "## What this angle says", meta["claim"], "", f"**For:** {meta['for']}", "",
           "## Hooks (only the first line, first shot, hook card and cover change)", "",
           "| Variant | Type | Spoken hook | Words | Spoken | Trial slot | Status | Score |", "|---|---|---|---|---|---|---|---|"]
    for r in rows:
        out.append(f"| {r['vid']} | {r['type']} | {r['line']} | {r['words']} | {r['spoken']} | {r['slot']} | {r['status']} | "
                   f"{r['score'] if r['score'] is not None else '-'}{' HIT' if r['hit'] else ''} |")
    out += ["", "### Hook breakdown", ""]
    for r in rows:
        out += [f"**{r['vid']} · {r['type']}**: \"{r['line']}\"",
                f"- Hook card (frame 0): `{r['card']}` · Cover: \"{r['cover']}\"",
                f"- Opening image: `{r['scene']}` · {r['beats']}",
                f"- Spoken in {r['spoken']} · first cost/contrast line done by {r['line1_end']} · reel length {r['length']}",
                f"- Why it could win: {r['why'][0]}", f"- Risk: {r['why'][1]}", ""]
    out += ["## Body script (shared by all three hooks)", "", "| # | Line | Time (A1 render) | Picture |", "|---|---|---|---|"]
    for i, l in enumerate(A["body"], start=1):
        tt = f"{t[i][0]:.1f}-{t[i][1]:.1f} s" if i in t else ""
        out.append(f"| {i} | {l['text']} | {tt} | `{scene_of(A['shots'], i)}` |")
    out += ["", f"**Caption:** {A['caption']}", f"**Comment question:** {A['question']}",
            "**Hashtags:** " + " ".join("#" + h for h in A["hashtags"]), "", "## Sources"] + [f"- {s}" for s in A["sources"]]
    out += ["", "## Files", "", "| Variant | Studio project | Finished video |", "|---|---|---|"]
    for h in A["hooks"]:
        name = f"{B.DATE}_fs-001{k}{h}"
        out.append(f"| {ID}{k.upper()}{h} | `studio/projects/{name}/` | `studio/videos/new/{name}/{name}.mp4` |")
    out += ["", "_Generated by `../docs.py` from build.py, the voice timings and the Reel Lab ledger. Re-run it after judging._", ""]
    return "\n".join(out)


def concept_md(led, pack_extra):
    idea = led.get("ideas", {}).get(ID) or {}
    out = [f"# {ID} · {TITLE}", "",
           f"Page: felt-sense · Created: 2026-11-20 · 3 angles × 3 hooks = 9 trial reels · Trials: Fri 27 - Sun 29 Nov 2026 · Runner-up: {idea.get('runner_up') or '-'}", "",
           "## The concept",
           "The empath who reads micro-shifts in people: a flat voice, a story that bends, a laugh a second late. Two earlier reels told this as a "
           "flattering trait (\"you were early\"), and retention showed that a trait alone doesn't hold people past 5 s. So this concept is retold from "
           "scratch through three **costs**: where the skill came from, what it does to her self-trust, and who notices her. Each angle opens on pain or "
           "contrast by about 5 s and follows SCRIPT-PLAYBOOK §3b: seen → cost → snapback → three tells → fact → re-hook → payoff → warm ending + share line.", "",
           "## The three angles", "", "| Angle | Lens | What it says | Series | Folder |", "|---|---|---|---|---|"]
    for k, m in ANGLES.items():
        out.append(f"| **{k.upper()}** · {m['title']} | `{m['lens']}` | {m['claim']} | `{m['series']}` | [{m['folder']}]({m['folder']}/ANGLE.md) |")
    out += ["", "## All nine hooks", "",
            "| Variant | Angle | Type | Spoken hook | Hook card | Opening image | Spoken | Trial slot |", "|---|---|---|---|---|---|---|---|"]
    for k in ANGLES:
        for r in hook_rows(k, B.ANGLES[k], led):
            out.append(f"| {r['vid']} | {k.upper()} | {r['type']} | {r['line']} | `{r['card']}` | `{r['scene']}` | {r['spoken']} | {r['slot']} |")
    out += ["", "**Hook types** (one of each per angle, so the test teaches which type works):",
            "- `label`: names who she is (\"The pattern-recognizing empath…\"). This is the type behind the page's 109K hit.",
            "- `sting`: a direct \"you\" line that lands a little too close.",
            "- `contra`: a contradiction or paradox that needs an answer.", "",
            "### Hook breakdown", ""]
    for k in ANGLES:
        for r in hook_rows(k, B.ANGLES[k], led):
            out += [f"- **{r['vid']}** ({r['type']}, {r['words']} words, {r['spoken']}): {r['why'][0]} *Risk:* {r['why'][1]}"]
    out += ["", "## Scripts", ""]
    for k, m in ANGLES.items():
        A = B.ANGLES[k]
        out += [f"### Angle {k.upper()}: {m['title']}", "", "Hooks (line 0, one per variant):"]
        out += [f"- {k.upper()}{h} `{H['type']}`: {H['line']['text']}" for h, H in A["hooks"].items()]
        out += ["", "Body (lines 1-11, shared):", ""] + [f"{i}. {l['text']}" for i, l in enumerate(A["body"], start=1)]
        out += ["", f"Caption: {A['caption']}  ", f"Question: {A['question']}", ""]
    out += pack_extra
    out += ["## Results and decision", "_Filled after `lab.py judge felt-sense FS-001`: winners per angle, runner-up, and what goes into the playbook._", "",
            "## Folder map", "", "```",
            f"{HERE.name}/", "  CONCEPT.md        this file", "  build.py          writes the 9 studio projects (scripts + scenes)",
            "  docs.py           rewrites CONCEPT.md and the ANGLE.md files"]
    out += [f"  {m['folder']}/\n    ANGLE.md        claim, hooks + breakdown, body script with timings, files" for m in ANGLES.values()]
    out += ["```", "", "_Generated by `docs.py`. Edit build.py (scripts) or docs.py (concept text, hook notes), then re-run `python docs.py`._", ""]
    return "\n".join(out)


def research_block():
    """Keep the research notes from the original pack.md (written by hand on 2026-11-20)."""
    old = HERE / "pack.md"
    src = old.read_text(encoding="utf-8") if old.exists() else (HERE / "CONCEPT.md").read_text(encoding="utf-8")
    start = src.find("## Research notes")
    end = src.find("\n## ", start + 5)
    return [src[start:end].strip(), ""] if start >= 0 else []


if __name__ == "__main__":
    led = load(LEDGER, {})
    extra = research_block()
    for k, m in ANGLES.items():
        d = HERE / m["folder"]
        d.mkdir(exist_ok=True)
        (d / "ANGLE.md").write_text(angle_md(k, B.ANGLES[k], m, led), encoding="utf-8")
    (HERE / "CONCEPT.md").write_text(concept_md(led, extra), encoding="utf-8")
    old = HERE / "pack.md"
    if old.exists():
        old.unlink()
    print("wrote CONCEPT.md and", ", ".join(m["folder"] for m in ANGLES.values()))
