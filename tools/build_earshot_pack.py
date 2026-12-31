"""Render the Earshot SFX pack in the Wyzowl kit format (sounds.json with id, file, duration, sync.at).

Usage: <earshot venv python> -I build_earshot_pack.py <out_dir>
sync.at = the peak time Earshot reports (the moment the sound 'hits'); mix.py subtracts it so the hit lands on the cue time.
"""
import json, subprocess, sys
from pathlib import Path

EARSHOT = str(Path(sys.executable).parent / "earshot.exe")
# cue type -> list of (earshot sound id, seed, extra args); 3 variations each so repeats don't sound identical
PACK = {
    "swish":     [("paper/card", 1, []), ("swipe/cloth", 1, []), ("paper/page", 1, [])],
    "whoosh":    [("whoosh/soft", 1, []), ("whoosh/sweep", 1, []), ("swoosh/in", 1, [])],
    "tap":       [("tap/fingertip", 1, ["--events", "1"]), ("knock/soft", 1, []), ("tap/soft", 1, [])],
    "rustle":    [("cloth/rustle", 1, []), ("paper/page", 2, []), ("swipe/glide", 1, [])],
    "thud":      [("thump/soft", 1, []), ("hurt/thud", 1, []), ("book/close", 1, [])],
    "snip":      [("scissors/cut", 1, []), ("scissors/cut", 2, []), ("scissors/cut", 3, [])],
    "snap":      [("snap/finger", 1, []), ("knock/snap", 1, []), ("paper/card", 2, [])],
    "woodblock": [("knock/desk", 1, []), ("tock/wood", 1, []), ("knock/soft", 2, [])],
    "gong":      [("gong/hit", 1, []), ("gong/hit", 2, []), ("gong/hit", 3, [])],
    "heartbeat": [("heart/beat", 1, []), ("heart/beat", 2, []), ("heart/beat", 3, [])],
    # Felt Sense: gentle swell into the reveal line (2026-12-05; mix.py places it so it peaks into the silence drop)
    "softriser": [("rise/breath", 1, []), ("riser/tone", 1, []), ("rise/reverse", 1, [])],
    # tech-horror / Next Word
    "riser":     [("riser/air", 1, []), ("riser/build", 1, []), ("rise/tension", 1, [])],
    "subdrop":   [("sub_drop/long", 1, []), ("sub_drop/pro", 1, []), ("fall/sub", 1, [])],
    "glitch":    [("glitch/short", 1, []), ("glitch/hit", 1, []), ("glitch/data", 1, [])],
}

ONSET_SYNC = {"heartbeat", "snip"}
TRIM = {"heartbeat": 0.8}  # seconds kept from the first beat


def main():
    out = Path(sys.argv[1]); (out / "sounds").mkdir(parents=True, exist_ok=True)
    entries = []
    for cue, variants in PACK.items():
        for k, (sid, seed, extra) in enumerate(variants, 1):
            rid = f"es-{cue}-{k}"
            f = out / "sounds" / f"{rid}.wav"
            r = subprocess.run([EARSHOT, "make", "--sound", sid, "--seed", str(seed), *extra, "--json", "-o", str(f)],
                               capture_output=True, text=True, encoding="utf-8")
            if r.returncode != 0 or not f.exists():
                print("FAILED", rid, sid, (r.stderr or r.stdout)[-300:]); continue
            take = json.loads(r.stdout[r.stdout.index("{"):])["takes"][0]
            peak, dur = take.get("peak_s"), take.get("dur_s")
            if cue in ONSET_SYNC: peak = take.get("onset_s", 0.0)  # multi-hit sounds: land the FIRST hit on the cue
            if cue in TRIM:  # keep one beat: the reels' heartbeat cue is a single lub-dub, not 3 s of beating
                keep = TRIM[cue]; tmp = f.with_suffix(".tmp.wav")
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(peak), "-i", str(f), "-t", str(keep),
                                "-af", f"afade=t=out:st={keep - 0.15}:d=0.15", str(tmp)], check=True)
                tmp.replace(f); peak, dur = 0.0, keep
            entries.append({"id": rid, "name": f"{cue} {k} ({sid}, seed {seed})", "category": cue, "file": f"sounds/{rid}.wav",
                            "earshot": {"sound": sid, "seed": seed, "args": extra}, "duration": dur, "channels": 2,
                            "sync": {"at": float(peak) if peak is not None else 0.0, "meets": "onset" if cue in ONSET_SYNC else "peak", "how": "Earshot-reported onset/peak time"}})
            print(f"{rid:16} {sid:16} dur {dur}  peak {peak}")
    (out / "sounds.json").write_text(json.dumps({"name": "Earshot pack", "licence": "Earshot renders: MIT tool, sounds usable commercially without credit (project's claim)",
                                                 "sounds": entries}, indent=1), encoding="utf-8")
    print(len(entries), "sounds ->", out / "sounds.json")


if __name__ == "__main__":
    main()
