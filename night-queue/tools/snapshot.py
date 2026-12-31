"""Record or compare a file listing of D:\\cluade-animations (read-only; never changes project files).

  python -I snapshot.py take   <out.json>
  python -I snapshot.py compare <before.json> <out_report.md>

Skips folders the night run is allowed to write to, plus heavy/irrelevant ones.
"""
import json, os, sys, time

ROOT = r"D:\cluade-animations"
SKIP_DIRS = {".git", ".venv", "venv", "node_modules", "__pycache__", "models", ".cache"}
SKIP_PREFIXES = [
    os.path.join(ROOT, "night-queue", "results"),
    os.path.join(ROOT, "chatgpt-bridge", "jobs"),
    os.path.join(ROOT, "chatgpt-bridge", "logs"),
]


def take():
    files = {}
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS
                       and not any(os.path.join(dirpath, d).startswith(p) for p in SKIP_PREFIXES)]
        for f in filenames:
            p = os.path.join(dirpath, f)
            try:
                st = os.stat(p)
            except OSError:
                continue
            files[os.path.relpath(p, ROOT)] = [st.st_size, int(st.st_mtime)]
    return {"taken_at": time.strftime("%Y-%m-%d %H:%M:%S"), "files": files}


def main():
    if len(sys.argv) >= 3 and sys.argv[1] == "take":
        with open(sys.argv[2], "w", encoding="utf-8") as fh:
            json.dump(take(), fh)
        print("snapshot saved:", sys.argv[2])
    elif len(sys.argv) >= 4 and sys.argv[1] == "compare":
        before = json.load(open(sys.argv[2], encoding="utf-8"))
        now = take()
        b, n = before["files"], now["files"]
        deleted = sorted(set(b) - set(n))
        added = sorted(set(n) - set(b))
        changed = sorted(k for k in set(b) & set(n) if b[k] != n[k])
        allowed = {os.path.join("night-queue", "tonight.md"), os.path.join("night-queue", "done.md")}
        changed_bad = [c for c in changed if c not in allowed]
        lines = [f"# File safety check", f"Baseline: {before['taken_at']}  |  Now: {now['taken_at']}", "",
                 f"- Deleted: {len(deleted)}", f"- Changed (excluding tonight.md/done.md): {len(changed_bad)}",
                 f"- New files outside results/bridge: {len(added)}", ""]
        for title, items in (("Deleted", deleted), ("Changed", changed_bad), ("New", added)):
            if items:
                lines.append(f"## {title}")
                lines += [f"- {i}" for i in items[:300]]
                lines.append("")
        verdict = "OK" if not deleted and not changed_bad else "CHECK"
        lines.insert(1, f"**Verdict: {verdict}** (other automations such as content-os/ig-sheet may also write files; judge each)")
        with open(sys.argv[3], "w", encoding="utf-8") as fh:
            fh.write("\n".join(lines))
        print(verdict, len(deleted), len(changed_bad), len(added))
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
