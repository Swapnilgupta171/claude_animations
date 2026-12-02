"""Video length from ffprobe, cached by path + modified time + size (logic.md 4.1 rule 5)."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import threading
from pathlib import Path

CACHE_PATH = Path(__file__).resolve().parent.parent / "data" / "cache" / "probe.json"
_lock = threading.Lock()


def _load() -> dict:
    try:
        data = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def _save(cache: dict) -> None:
    try:
        CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
        tmp = CACHE_PATH.with_name(CACHE_PATH.name + ".tmp")
        tmp.write_text(json.dumps(cache, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        os.replace(tmp, CACHE_PATH)
    except OSError:
        pass  # a cache that cannot be saved is not an error


def duration(path: str) -> float | None:
    """Video length in seconds from ffprobe, cached; None on any failure (or no ffprobe)."""
    try:
        st = os.stat(path)
    except OSError:
        return None
    if st.st_size == 0:
        return None  # an empty file has no length; do not start a process for it
    key = os.path.normcase(os.path.abspath(path))
    with _lock:
        cache = _load()
        hit = cache.get(key)
        if hit and hit.get("mtime") == st.st_mtime_ns and hit.get("size") == st.st_size:
            return hit.get("duration")
        exe = shutil.which("ffprobe")
        if not exe:
            return None
        try:
            out = subprocess.run([exe, "-v", "error", "-show_entries", "format=duration",
                                  "-of", "default=noprint_wrappers=1:nokey=1", path],
                                 capture_output=True, text=True, timeout=30, check=False,
                                 creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
            value = round(float(out.stdout.strip().splitlines()[0]), 1)
        except (OSError, ValueError, IndexError, subprocess.SubprocessError):
            cache[key] = {"mtime": st.st_mtime_ns, "size": st.st_size, "duration": None}  # unchanged file fails the same way
            _save(cache)
            return None
        cache[key] = {"mtime": st.st_mtime_ns, "size": st.st_size, "duration": value}
        _save(cache)
        return value
