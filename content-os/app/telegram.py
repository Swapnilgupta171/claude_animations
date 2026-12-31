"""Send a day's Instagram reels to the owner's phone through their own Telegram bot (added 2026-12-01).

Why: Instagram's API has no "publish later", so the auto-post needs the laptop on at the slot time. When the
laptop will be off, the owner presses "Send to my phone": every filled Felt Sense slot of that day (main + trials)
arrives in Telegram as the video file, its time, Main/Trial and the caption to copy, and the owner posts from the
phone. Nothing is sent by itself.

- The bot is the owner's own (made with @BotFather). The token is typed into Content OS by the owner and kept in
  data/telegram/bot.json. It is never printed, logged or sent anywhere but api.telegram.org.
- Linking: the owner opens the bot and presses Start; `link()` reads getUpdates and keeps that private chat's id.
  Messages only ever go to that one chat.
- A bot may send files up to 50 MB. Bigger videos are re-encoded with ffmpeg into data/cache/telegram/ (H.264,
  same size and frame rate, a little more compression; Instagram re-encodes anyway). The originals are never touched.
- One send at a time, in a background thread; the page polls `job()`.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import threading
import uuid
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

API = "https://api.telegram.org"
LIMIT = 49 * 1024 * 1024          # a little under the bot limit of 50 MB
CAPTION_MAX = 1024                # Telegram's limit for a video caption
TEXT_MAX = 4096
TOKEN_RE = re.compile(r"^\d{5,15}:[A-Za-z0-9_-]{30,60}$")
FFMPEG_TIMEOUT = 900


class TelegramError(Exception):
    pass


def _http(url: str, data: bytes | None, headers: dict, timeout: int) -> dict:
    req = urllib.request.Request(url, data=data, headers=headers, method="POST" if data is not None else "GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            body = json.loads(e.read() or b"{}")
        except ValueError:
            body = {}
        return body or {"ok": False, "description": f"HTTP {e.code}"}
    except urllib.error.URLError as e:
        raise TelegramError(f"Telegram could not be reached ({e.reason}). Is the internet on?") from None


class Telegram:
    def __init__(self, data_dir: Path, http=None, which=None, run=None):
        self.file = Path(data_dir) / "telegram" / "bot.json"
        self.sent_file = Path(data_dir) / "telegram" / "sent.json"
        self.cache = Path(data_dir) / "cache" / "telegram"
        self.http = http or _http
        self.which = which or shutil.which
        self.run = run or subprocess.run
        self.lock = threading.Lock()
        self._job: dict | None = None

    # ---------- the saved connection ----------
    def _load(self) -> dict:
        try:
            d = json.loads(self.file.read_text(encoding="utf-8"))
            return d if isinstance(d, dict) else {}
        except (OSError, ValueError):
            return {}

    def _save(self, d: dict) -> None:
        self.file.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.file.with_suffix(".tmp")
        tmp.write_text(json.dumps(d, indent=1), encoding="utf-8")
        tmp.replace(self.file)

    def status(self) -> dict:
        d = self._load()
        return {"has_token": bool(d.get("token")), "bot": d.get("bot"), "linked": bool(d.get("chat_id")),
                "chat_name": d.get("chat_name"), "connected": bool(d.get("token") and d.get("chat_id")),
                "sent": self.sent()}

    def sent(self) -> dict:
        try:
            d = json.loads(self.sent_file.read_text(encoding="utf-8"))
            return d if isinstance(d, dict) else {}
        except (OSError, ValueError):
            return {}

    def _mark_sent(self, day: str, at: str, ids: list[str]) -> None:
        d = self.sent()
        d[day] = {"at": at, "items": ids}
        for k in sorted(d)[:-60]:  # keep two months
            d.pop(k, None)
        self.sent_file.parent.mkdir(parents=True, exist_ok=True)
        self.sent_file.write_text(json.dumps(d, indent=1), encoding="utf-8")

    # ---------- Bot API ----------
    def _call(self, method: str, fields: dict | None = None, token: str | None = None, timeout: int = 60) -> dict:
        token = token or self._load().get("token")
        if not token:
            raise TelegramError("Telegram is not connected yet.")
        data = urllib.parse.urlencode(fields).encode() if fields is not None else None
        r = self.http(f"{API}/bot{token}/{method}", data, {"Content-Type": "application/x-www-form-urlencoded"}
                      if data is not None else {}, timeout)
        if not r.get("ok"):
            desc = str(r.get("description") or "unknown error")
            if "Unauthorized" in desc:
                raise TelegramError("Telegram refused the bot token. Make a new one with @BotFather and connect again.")
            if "chat not found" in desc or "blocked" in desc:
                raise TelegramError("Telegram can't reach your chat. Open the bot, press Start, and link again.")
            raise TelegramError(f"Telegram said: {desc}")
        return r.get("result")

    def _send_file(self, method: str, field: str, path: Path, fields: dict, timeout: int = 600) -> dict:
        d = self._load()
        boundary = uuid.uuid4().hex
        content_type = "video/mp4" if field == "video" else "application/octet-stream"
        parts = []
        for k, v in fields.items():
            parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"; filename="{path.name}"\r\n'
                     f'Content-Type: {content_type}\r\n\r\n'.encode())
        parts.append(path.read_bytes())
        parts.append(f"\r\n--{boundary}--\r\n".encode())
        r = self.http(f"{API}/bot{d.get('token')}/{method}", b"".join(parts),
                      {"Content-Type": f"multipart/form-data; boundary={boundary}"}, timeout)
        if not r.get("ok"):
            raise TelegramError(f"Telegram did not take {path.name}: {r.get('description') or 'unknown error'}")
        return r.get("result")

    # ---------- connect ----------
    def set_token(self, token: str) -> dict:
        token = (token or "").strip()
        if not TOKEN_RE.match(token):
            raise TelegramError("That doesn't look like a bot token. It looks like 123456789:AAH... (copy it from @BotFather).")
        me = self._call("getMe", token=token)
        self._save({"token": token, "bot": me.get("username"), "chat_id": None, "chat_name": None})
        return self.status()

    def link(self) -> dict:
        d = self._load()
        if not d.get("token"):
            raise TelegramError("Paste the bot token first.")
        updates = self._call("getUpdates", {"limit": 100, "allowed_updates": json.dumps(["message"])}) or []
        chat = None
        for u in reversed(updates):
            m = u.get("message") or {}
            c = m.get("chat") or {}
            if c.get("type") == "private":
                chat = c
                break
        if not chat:
            raise TelegramError(f"No message from you yet. Open @{d.get('bot')} in Telegram, press Start, then try again.")
        d["chat_id"], d["chat_name"] = chat["id"], chat.get("first_name") or chat.get("username") or "you"
        self._save(d)
        self._call("sendMessage", {"chat_id": d["chat_id"],
                                   "text": "Linked to Content OS. Reels you send from the app will arrive here."})
        return self.status()

    def disconnect(self) -> None:
        try:
            self.file.unlink()
        except OSError:
            pass

    # ---------- videos under 50 MB ----------
    def prepare(self, path: Path) -> Path:
        st = path.stat()
        if st.st_size <= LIMIT:
            return path
        exe = self.which("ffmpeg")
        if not exe:
            raise TelegramError(f"{path.name} is {st.st_size / 2**20:.0f} MB (the limit is 50) and ffmpeg was not found to shrink it.")
        self.cache.mkdir(parents=True, exist_ok=True)
        key = re.sub(r"[^\w.-]", "_", f"{path.parent.name}_{path.stem}_{int(st.st_mtime)}_{st.st_size}")
        for crf in (23, 27, 31):
            out = self.cache / f"{key}_crf{crf}.mp4"
            if not out.exists() or out.stat().st_size == 0:
                tmp = out.with_suffix(".part.mp4")
                r = self.run([exe, "-y", "-v", "error", "-i", str(path), "-c:v", "libx264", "-preset", "medium",
                              "-crf", str(crf), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
                              "-movflags", "+faststart", str(tmp)], capture_output=True, timeout=FFMPEG_TIMEOUT)
                if r.returncode != 0 or not tmp.exists():
                    raise TelegramError(f"ffmpeg could not shrink {path.name}.")
                tmp.replace(out)
            if out.stat().st_size <= LIMIT:
                return out
        raise TelegramError(f"{path.name} is still over 50 MB after shrinking.")

    # ---------- sending a day ----------
    def job(self) -> dict | None:
        with self.lock:
            return dict(self._job) if self._job else None

    def start(self, day: str, title: str, entries: list[dict], now: datetime) -> dict:
        """entries: [{item_id, label, time, title, caption, video (Path|None), note}] in time order."""
        if not self._load().get("chat_id"):
            raise TelegramError("Telegram is not linked yet.")
        with self.lock:
            if self._job and self._job.get("state") == "sending":
                raise TelegramError("A send is already running. Wait for it to finish.")
            self._job = {"state": "sending", "day": day, "total": len(entries), "done": 0, "step": "Starting",
                         "error": None, "started": now.isoformat(timespec="seconds")}
        threading.Thread(target=self._run, args=(day, title, entries, now), daemon=True).start()
        return self.job()

    def _set(self, **kw) -> None:
        with self.lock:
            self._job.update(kw)

    def _run(self, day: str, title: str, entries: list[dict], now: datetime) -> None:
        chat = self._load().get("chat_id")
        try:
            lines = [f"📅 {title}: {len(entries)} {'reel' if len(entries) == 1 else 'reels'} for Instagram"]
            lines += [f"{e['time']} · {e['label']} · {e['title']}" for e in entries]
            lines.append("Each reel follows with its caption. Post the ones marked Trial as Trial reels, and the main reel as a normal reel.")
            self._call("sendMessage", {"chat_id": chat, "text": "\n".join(lines)[:TEXT_MAX]})
            for i, e in enumerate(entries, 1):
                head = f"{e['time']} · {e['label']}\n{e['title']}" + (f"\n\n{e['note']}" if e.get("note") else "")
                if e.get("video"):
                    self._set(step=f"Preparing {e['label']} ({i} of {len(entries)})")
                    path = self.prepare(Path(e["video"]))
                    self._set(step=f"Sending {e['label']} ({i} of {len(entries)})")
                    self._send_file("sendVideo", "video", path,
                                    {"chat_id": chat, "caption": head[:CAPTION_MAX], "supports_streaming": "true"})
                else:
                    self._call("sendMessage", {"chat_id": chat, "text": head[:TEXT_MAX]})
                if e.get("caption"):
                    self._call("sendMessage", {"chat_id": chat, "text": e["caption"][:TEXT_MAX]})
                self._set(done=i)
            self._mark_sent(day, now.isoformat(timespec="seconds"), [e["item_id"] for e in entries])
            self._set(state="done", step="Sent")
        except TelegramError as e:
            self._set(state="failed", error=str(e))
        except Exception as e:  # noqa: BLE001  (a thread must never die silently)
            self._set(state="failed", error=f"Sending stopped ({type(e).__name__}).")
