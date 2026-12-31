"""Preview Desk.

  python desk.py                                   start the desk at http://127.0.0.1:8777
  python desk.py open                              the same, and open it in the browser (start.bat does this)
  python desk.py list                              every video with change requests, and how many are waiting
  python desk.py show  "<video key>"               print the hand-over file (CHANGES.md) of one video
  python desk.py fixed "<video key>" <n> "<what>"  mark request n as fixed, with one line on what changed
  python desk.py ask   "<video key>" <n> "<text>"  send request n back to the owner with a question
"""
import sys

sys.dont_write_bytecode = True
for s in (sys.stdout, sys.stderr):
    s.reconfigure(encoding="utf-8", errors="replace")
from desk import notes


def main(a):
    if not a or a[0] == "serve":
        from desk import server
        return server.run(int(a[1]) if len(a) > 1 else server.PORT)
    if a[0] == "open":
        from desk import server
        return server.run(browser=True)
    if a[0] == "list":
        for key, c in notes.counts().items():
            print(f"{key:60} " + ", ".join(f"{v} {k}" for k, v in c.items() if v))
        return
    if a[0] == "show" and len(a) == 2:
        f = notes.DATA / "handover" / notes.slug(a[1]) / "CHANGES.md"
        return print(f.read_text(encoding="utf-8") if f.exists() else "Nothing has been sent for this video yet.")
    if a[0] in ("fixed", "ask") and len(a) == 4:
        n = notes.update(a[1], int(a[2]), {"status": "fixed" if a[0] == "fixed" else "open", "reply": a[3], "asked": a[0] == "ask"})
        return print(f"Request {n['n']} is now {n['status']}.")
    print(__doc__)
    sys.exit(2)


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except KeyError as e:
        sys.exit(str(e.args[0]))
