"""Poster frames: the cover when there is one, else a frame grabbed from the video with ffmpeg, else a designed
placeholder per channel.

Frames are cached as JPEG files under <data>/cache/posters/, keyed by the video's real path + mtime + size, so a
changed video gets a fresh frame. Nothing is ever written next to the video (the engine folders stay untouched).
ffmpeg runs as an argument list (never a shell string) with a timeout, at most two at a time, and one per video.
`run` and `which` are injectable so tests never start a real process.
"""
from __future__ import annotations

import hashlib
import html
import os
import shutil
import subprocess
import threading
from pathlib import Path

TIMEOUT = 25          # seconds one ffmpeg run may take
WAIT = 40             # seconds a request waits for a free ffmpeg slot before it gets the placeholder
WIDTH = 540           # poster width in pixels (9:16 reels and Shorts); long videos get 960


def cache_key(path: str) -> str:
    """sha1 of the real path + mtime + size. Raises OSError when the file is gone."""
    real = os.path.realpath(path)
    st = os.stat(real)
    raw = f"{os.path.normcase(real)}|{st.st_mtime_ns}|{st.st_size}"
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()


class Posters:
    def __init__(self, cache_dir, run=None, which=None):
        self.dir = Path(cache_dir)
        self.run = run or subprocess.run
        self.which = which or shutil.which
        self._slots = threading.BoundedSemaphore(2)
        self._locks: dict[str, threading.Lock] = {}
        self._mlock = threading.Lock()
        self._failed: set[str] = set()   # keys that failed once this session (do not retry on every request)

    def _key_lock(self, key: str) -> threading.Lock:
        with self._mlock:
            return self._locks.setdefault(key, threading.Lock())

    def cached(self, video_path: str) -> Path | None:
        try:
            p = self.dir / f"{cache_key(video_path)}.jpg"
        except OSError:
            return None
        return p if p.is_file() and p.stat().st_size > 0 else None

    def frame(self, video_path: str, duration_s: float | None = None, wide: bool = False) -> Path | None:
        """The cached JPEG for this video, made now if needed. None when it cannot be made (the caller then
        sends the placeholder)."""
        return self._make(video_path, "", lambda exe, src, out: self._grab(exe, src, out, duration_s, wide))

    def small_cover(self, cover_path: str, wide: bool = False) -> Path | None:
        """The cover scaled down to poster size (covers are ~450 KB; a poster is ~40 KB). None on failure (the caller
        then sends the cover itself)."""
        return self._make(cover_path, "c-", lambda exe, src, out: self._scale(exe, src, out, wide))

    def _make(self, path: str, prefix: str, maker) -> Path | None:
        try:
            key = prefix + cache_key(path)
        except OSError:
            return None
        out = self.dir / f"{key}.jpg"
        if out.is_file() and out.stat().st_size > 0:
            return out
        if key in self._failed:
            return None
        exe = self.which("ffmpeg")
        if not exe:
            return None
        lock = self._key_lock(key)
        if not lock.acquire(timeout=WAIT):
            return None
        try:
            if out.is_file() and out.stat().st_size > 0:   # made by another request while this one waited
                return out
            if not self._slots.acquire(timeout=WAIT):
                return None
            try:
                ok = maker(exe, os.path.realpath(path), out)
            finally:
                self._slots.release()
            if not ok:
                self._failed.add(key)
                return None
            return out
        finally:
            lock.release()

    def _scale(self, exe: str, src: str, out: Path, wide: bool) -> bool:
        width = 960 if wide else WIDTH
        return self._try(out, [[exe, "-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-i", src,
                                "-vf", f"scale='min({width},iw)':-2", "-frames:v", "1", "-q:v", "4"]])

    def _grab(self, exe: str, src: str, out: Path, duration_s, wide: bool) -> bool:
        d = float(duration_s) if isinstance(duration_s, (int, float)) and duration_s > 0 else 0.0
        starts = [min(max(d * 0.2, 0.5), 4.0) if d else 1.0, 0.0]   # a frame a little in; the very start if that fails
        width = 960 if wide else WIDTH
        return self._try(out, [[exe, "-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-ss", f"{ss:.2f}", "-i", src,
                                "-vf", f"thumbnail=36,scale={width}:-2", "-frames:v", "1", "-q:v", "4"] for ss in starts])

    def _try(self, out: Path, attempts: list[list[str]]) -> bool:
        """Run each argument list (the output path is added last) until one leaves a non-empty file."""
        self.dir.mkdir(parents=True, exist_ok=True)
        tmp = out.with_name(out.stem + ".tmp.jpg")
        for base in attempts:
            args = base + [str(tmp)]
            try:
                self.run(args, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                         timeout=TIMEOUT, check=False)
            except (subprocess.TimeoutExpired, OSError):
                pass
            try:
                if tmp.is_file() and tmp.stat().st_size > 0:
                    os.replace(tmp, out)
                    return True
            except OSError:
                pass
        try:
            tmp.unlink()
        except OSError:
            pass
        return False


# ---------- the designed placeholder ----------

def _lines(title: str, per_line: int, max_lines: int) -> list[str]:
    words = (title or "").replace("#shorts", "").split()
    lines: list[str] = []
    cur = ""
    for w in words:
        if len(cur) + len(w) + (1 if cur else 0) > per_line and cur:
            lines.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}" if cur else w
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        lines[-1] = lines[-1].rstrip(".,") + "…"
    return lines


def placeholder_svg(channel: str, title: str, wide: bool = False) -> str:
    """A poster-shaped SVG in the channel's mood. Every bit of text is escaped."""
    w, h = (960, 540) if wide else (540, 960)
    lines = _lines(title, 22 if wide else 15, 3 if wide else 5)
    fs = 50 if wide else 54
    y0 = h - 70 - (len(lines) - 1) * (fs + 10)
    if channel == "next-word":
        bg = ("<defs><radialGradient id='g' cx='50%' cy='38%' r='70%'><stop offset='0' stop-color='#4a0a0e'/>"
              "<stop offset='.55' stop-color='#160607'/><stop offset='1' stop-color='#070405'/></radialGradient>"
              "<pattern id='s' width='4' height='4' patternUnits='userSpaceOnUse'><rect width='4' height='1' fill='#ffffff' opacity='.035'/></pattern></defs>"
              f"<rect width='{w}' height='{h}' fill='url(#g)'/><rect width='{w}' height='{h}' fill='url(#s)'/>"
              f"<circle cx='{w / 2}' cy='{h * 0.36}' r='{min(w, h) * 0.16}' fill='none' stroke='#e5383b' stroke-width='6' opacity='.85'/>"
              f"<circle cx='{w / 2}' cy='{h * 0.36}' r='{min(w, h) * 0.05}' fill='#e5383b'/>")
        ink, tag = "#f5e9e9", "#e5383b"
        label = "NEXT WORD"
    elif channel == "felt-sense":
        bg = ("<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#ffe3d3'/>"
              "<stop offset='1' stop-color='#ffb0c8'/></linearGradient></defs>"
              f"<rect width='{w}' height='{h}' fill='url(#g)'/>"
              f"<circle cx='{w * 0.78}' cy='{h * 0.2}' r='{min(w, h) * 0.32}' fill='#fff4ec' opacity='.65'/>"
              f"<circle cx='{w * 0.2}' cy='{h * 0.46}' r='{min(w, h) * 0.22}' fill='#ff8fb1' opacity='.35'/>")
        ink, tag = "#4a1f33", "#c2456f"
        label = "FELT SENSE"
    else:
        bg = f"<rect width='{w}' height='{h}' fill='#1d1b20'/>"
        ink, tag = "#f1eef2", "#ff7a45"
        label = "CONTENT OS"
    text = "".join(
        f"<text x='44' y='{y0 + i * (fs + 10)}' font-family='Segoe UI Variable Display,Segoe UI,system-ui,sans-serif' "
        f"font-size='{fs}' font-weight='700' fill='{ink}'>{html.escape(line)}</text>" for i, line in enumerate(lines))
    return (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}' width='{w}' height='{h}'>{bg}"
            f"<text x='44' y='80' font-family='Bahnschrift,Segoe UI,system-ui,sans-serif' font-size='30' "
            f"letter-spacing='6' font-weight='600' fill='{tag}'>{label}</text>{text}</svg>")
