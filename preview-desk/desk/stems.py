"""Rebuilds the separate sound layers (voice, music, effects) of one video, using that engine's OWN mixer.

  <scipy python> -B stems.py job.json      job = {how, dir, out, mixer|plan|folder|sid, voice, mix}

The mixer's code is read as text, stopped just before it writes its file, and its layers are taken from memory.
Nothing is written into the production folders: only FLAC files and stems.json in `out`.
stems.json also says how closely the layers, added back together, match the real mix ("match", 1.0 = identical).
"""
import contextlib, io, json, os, re, subprocess, sys
from pathlib import Path

sys.dont_write_bytecode = True
import numpy as np

SR = 48000


class Stop(Exception):
    pass


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def stereo(x, n):
    x = np.asarray(x, float)
    x = np.stack([x, x], 1) if x.ndim == 1 else x
    return np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]


def run_source(path, edits, argv, call=None):
    """Execute a mixer from its source text with small in-memory edits. Every edit must match, or we refuse."""
    src = Path(path).read_text(encoding="utf-8-sig")
    for pat, rep in edits:
        src, k = re.subn(pat, rep, src, count=1, flags=re.M)
        if not k:
            raise RuntimeError(f"the mixer {Path(path).name} has changed: could not find /{pat}/")
    g = {"__name__": "desk_stems", "__file__": str(path), "DESK_STOP": Stop, "DESK_OUT": {}}
    sys.path.insert(0, str(Path(path).parent))
    old, sys.argv = sys.argv, [str(path)] + argv
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            exec(compile(src, str(path), "exec"), g)
            if call:
                call(g)
    except Stop:
        pass
    finally:
        sys.argv = old
    return g


def fs(job):
    edits = [(r"^(\s*)mix \+= voice\s*$", r"\1mix += voice; DESK_OUT['voice'] = voice.copy()"),
             (r"^(\s*)mix \+= m\s*$", r"\1mix += m; DESK_OUT['music'] = m.copy()"),
             (r"^mix = np\.tanh\(", r"DESK_OUT['sum'] = mix.copy(); DESK_OUT['kept'] = kept; raise DESK_STOP()\nmix = np.tanh(")]
    g = run_source(job["mixer"], edits, [job["dir"]])
    o = g["DESK_OUT"]
    total, voice, music = o["sum"], o.get("voice"), o.get("music")
    zero = np.zeros_like(total)
    voice, music = (zero if voice is None else voice), (zero if music is None else music)
    limited = np.tanh(total * 1.15) / 1.15
    gain = 10 ** (-1 / 20) / (np.abs(limited).max() + 1e-9)
    return {"voice": voice * gain, "music": music * gain, "sfx": (total - voice - music) * gain}, {"kept": [[c["type"], round(c["t"], 2)] for c in o["kept"]]}


def nw(job):
    text = Path(job["mixer"]).read_text(encoding="utf-8")
    cam = "bab * (1 - .4 * env)" in text
    parts = "dict(voice=v, sfx=sfx + bab * (1 - .4 * env), music=beds)" if cam else "dict(voice=v, sfx=sfx, music=bed * g)"
    edits = [(r"^(\s*)mix = v \+ sfx", r"\1DESK_OUT.update(" + parts + r"); raise DESK_STOP()\n\1mix = v + sfx")]
    g = run_source(job["mixer"], edits, [job["sid"]], call=lambda g: g["main"](job["sid"]))
    return g["DESK_OUT"], {}


def plan(job):
    mixer = "D:/ytvideos/engine-casefile/tools/mix.py"
    edits = [(r"^(\s*)mix = dlg\.copy\(\)", r"\1DESK_OUT['voice'] = dlg.copy(); mix = dlg.copy()"),
             (r"^(\s*)mix \+= mu \* gain\[:, None\]", r"\1DESK_OUT['music'] = mu * gain[:, None]; mix += DESK_OUT['music']"),
             (r"^(\s*)tmp = P\(cfg\['out'\]\)", r"\1DESK_OUT['sum'] = mix; raise DESK_STOP()\n\1tmp = P(cfg['out'])")]
    o = run_source(mixer, edits, [job["plan"]], call=lambda g: g["main"]())["DESK_OUT"]
    music = o.get("music", np.zeros_like(o["voice"]))
    return {"voice": o["voice"], "music": music, "sfx": o["sum"] - o["voice"] - music}, {}


def wall(job):
    """Archive Wall: the mixer is one ffmpeg filter, so the same steps are run once per layer."""
    F = Path(job["folder"])
    sys.path.insert(0, str(F))
    from acting import CUES, DUR
    kit = Path("D:/cluade-animations/studio/sfx/wyzowl")
    meta = {s["id"]: s for s in json.loads((kit / "sounds.json").read_text(encoding="utf8"))["sounds"]}
    n = int(SR * DUR)
    st = "aformat=sample_rates=48000:channel_layouts=stereo"
    flt = (f"[1:a]{st},apad=whole_dur={DUR}[k];[0:a]volume=-8dB,{st}[b0];[b0][k]sidechaincompress=threshold=0.04:ratio=4:attack=10:release=220[b]")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(F / "tmp/bed.wav"), "-i", str(F / "voice.wav"), "-filter_complex", flt, "-map", "[b]", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    sfx = np.zeros((n, 2))
    for t, name, db in CUES:
        s = meta[name]
        x = load(kit / s["file"]) * 10 ** ((db + 4) / 20)
        if name == "time-clock":
            x = x[: int(2.4 * SR)].copy()
            f = int(0.4 * SR)
            x[-f:] *= np.linspace(1, 0, f)[:, None]
        i = int(max(0, t - s["sync"]["at"]) * SR)
        m = min(len(x), n - i)
        if m > 0:
            sfx[i:i + m] += x[:m]
    late = 95   # the mixer's limiter looks 2 ms ahead, so its output sits 95 samples later (measured 2026-12-27)
    push = lambda x: np.pad(x, ((late, 0), (0, 0)))[:n]
    return {"voice": push(stereo(load(F / "voice.wav"), n)), "music": push(stereo(np.frombuffer(raw, np.float32).reshape(-1, 2), n)), "sfx": push(sfx)}, {}


def main():
    job = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = Path(job["out"])
    stems, extra = {"fs": fs, "nw": nw, "plan": plan, "wall": wall}[job["how"]](job)
    n = max(len(np.asarray(x)) for x in stems.values())
    stems = {k: stereo(v, n) for k, v in stems.items()}
    match = None
    if job.get("mix") and os.path.exists(job["mix"]):
        real = stereo(load(job["mix"]), n)
        total = sum(stems.values())
        a, b = total.mean(1), real.mean(1)
        gain = float(a @ b / (a @ a + 1e-12))            # the mixer's final loudness step, as one number
        match = float(a @ b / (np.sqrt((a @ a) * (b @ b)) + 1e-12))
        if gain > 0:
            stems = {k: v * gain for k, v in stems.items()}
    files, peaks, rate = {}, {}, 40                      # 40 waveform bars a second, 0-255
    for k, v in stems.items():
        if np.abs(v).max() < 1e-5:
            continue
        p = out / f"{k}.flac"
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "flac", "-sample_fmt", "s16", str(p)],
                           input=np.clip(v, -1, 1).astype(np.float32).tobytes(), capture_output=True)
        if r.returncode:
            raise RuntimeError(r.stderr.decode(errors="replace")[-300:])
        files[k] = p.name
        step = SR // rate
        m = np.abs(v).max(1)[: len(v) // step * step].reshape(-1, step).max(1)
        peaks[k] = [int(x) for x in np.clip(np.sqrt(m) * 255, 0, 255)]   # square root: quiet sounds stay visible
    (out / "stems.json").write_text(json.dumps({"files": files, "peaks": peaks, "peak_rate": rate, "match": match, "duration": n / SR, "stamp": job["stamp"], **extra}), encoding="utf-8")
    print("match", match, files)


if __name__ == "__main__":
    main()
