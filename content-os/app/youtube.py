"""YouTube Data API v3 upload with OAuth (installed-app flow with PKCE). Standard library only.

Secrets (client secret, refresh and access tokens) stay in data/youtube/ on this machine. Nothing here
returns them to a caller that talks to the browser, and nothing prints them.
All network traffic goes through the module-level `http_request`, so tests replace it.
"""
from __future__ import annotations

import base64
import hashlib
import html
import json
import mimetypes
import os
import secrets
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from . import copytext, timeutil

AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"
API = "https://www.googleapis.com/youtube/v3"
UPLOAD_URL = "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status"
THUMB_URL = "https://www.googleapis.com/upload/youtube/v3/thumbnails/set"
SCOPE_UPLOAD = "https://www.googleapis.com/auth/youtube.upload"
SCOPE_READ = "https://www.googleapis.com/auth/youtube.readonly"
SCOPE_UPDATE = "https://www.googleapis.com/auth/youtube.force-ssl"  # needed by videos.update (move or unschedule)
SCOPES = (SCOPE_UPLOAD, SCOPE_READ, SCOPE_UPDATE)
REQUIRED_SCOPES = (SCOPE_UPLOAD, SCOPE_READ)  # uploads must keep working without the update scope
RECONNECT_MSG = "Reconnect once to allow moving videos on YouTube."

CHUNK = 8 * 1024 * 1024        # a multiple of 256 KiB, as the resumable protocol wants
MAX_TRIES = 5
STATE_TTL = 600                # seconds an OAuth sign-in link stays valid
SKEW = 60                      # refresh an access token this many seconds early
THUMB_MAX = 2 * 1024 * 1024
PLATFORM = "youtube"


class YouTubeError(Exception):
    """Something went wrong talking to YouTube; the message is a plain sentence for the owner."""


class NeedsReconnect(YouTubeError):
    pass


class Busy(YouTubeError):
    pass


# ---------- the HTTP layer (replace in tests) ----------

class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):  # a 308 on a resumable upload is an answer, not a redirect
        return None


_OPENER = urllib.request.build_opener(_NoRedirect)


def http_request(method: str, url: str, headers: dict | None = None, data: bytes | None = None,
                 timeout: float = 120) -> tuple[int, dict, bytes]:
    """Return (status, lower-cased headers, body). HTTP error statuses are returned, not raised.
    Connection problems raise OSError."""
    req = urllib.request.Request(url, data=data, method=method, headers=headers or {})
    try:
        with _OPENER.open(req, timeout=timeout) as r:
            return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read()
    except urllib.error.HTTPError as e:
        try:
            body = e.read()
        except OSError:
            body = b""
        return e.code, {k.lower(): v for k, v in (e.headers or {}).items()}, body


def _json(body: bytes) -> dict:
    try:
        data = json.loads(body.decode("utf-8") or "{}")
        return data if isinstance(data, dict) else {}
    except (ValueError, UnicodeDecodeError):
        return {}


def _api_message(status: int, body: bytes) -> str:
    """A short reason from a Google error body (never anything that could hold a token)."""
    j = _json(body)
    err = j.get("error")
    if isinstance(err, dict):
        msg = err.get("message") or ""
    else:
        msg = j.get("error_description") or (err if isinstance(err, str) else "")
    msg = str(msg).strip()[:200]
    return f"{msg} (code {status})" if msg else f"code {status}"


# ---------- pure helpers ----------

def pkce_pair() -> tuple[str, str]:
    verifier = secrets.token_urlsafe(64)  # 86 characters
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    return verifier, base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")


def to_utc_z(iso: str) -> str:
    """Any offset-carrying ISO time -> 2026-11-16T22:30:00Z."""
    return timeutil.parse_dt(iso).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def upload_cfg(config: dict, channel: str) -> dict | None:
    """The youtube_upload block with defaults filled in, or None when the feature is off for the channel."""
    pf = ((config["channels"].get(channel) or {}).get("platforms") or {}).get(PLATFORM) or {}
    block = pf.get("youtube_upload")
    if not isinstance(block, dict) or block.get("enabled") is not True:
        return None
    return {"enabled": True, "category_id": str(block.get("category_id", "22")),
            "made_for_kids": bool(block.get("made_for_kids", False)),
            "synthetic_media": bool(block.get("synthetic_media", False)),
            "set_thumbnail": bool(block.get("set_thumbnail", False))}


def build_metadata(item: dict, ycfg: dict, at_iso: str) -> dict:
    """The videos.insert body. Title and description come from the copy file; Sources are never included."""
    fields = {f["key"]: f["text"] for f in copytext.get_fields(item, PLATFORM).get("fields", [])}
    title = copytext.cut_title((fields.get("title") or "").strip(), copytext.YT_TITLE_MAX)
    if not title:
        raise YouTubeError("This video has no YouTube title yet. Add it to the caption or upload.md file, then try again.")
    return {
        "snippet": {"title": title, "description": fields.get("description") or "",
                    "categoryId": ycfg["category_id"]},
        "status": {"privacyStatus": "private", "publishAt": to_utc_z(at_iso),
                   "selfDeclaredMadeForKids": ycfg["made_for_kids"],
                   "containsSyntheticMedia": ycfg["synthetic_media"]},
    }


def _atomic_write(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
        f.write("\n")
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)


def page(message: str, ok: bool = True) -> str:
    """A small self-contained HTML page for the OAuth tab. `message` is escaped here."""
    color = "#34d399" if ok else "#f87171"
    return ("<!doctype html><html lang='en'><head><meta charset='utf-8'><title>Content OS</title>"
            "<meta name='viewport' content='width=device-width,initial-scale=1'></head>"
            "<body style='font-family:system-ui,Segoe UI,sans-serif;background:#0c0e12;color:#eceef3;"
            "display:grid;place-items:center;min-height:100vh;margin:0'>"
            f"<p style='max-width:34em;padding:24px;border-left:4px solid {color};background:#14171d;"
            f"font-size:18px;line-height:1.5'>{html.escape(message)}</p></body></html>")


# ---------- the client ----------

class YouTube:
    def __init__(self, config: dict, data_dir, now_fn=None, spawn=None, sleep=None):
        self.config = config
        self.dir = Path(data_dir)
        self.now_fn = now_fn or (lambda: datetime.now().astimezone())
        self.spawn = spawn or (lambda fn: threading.Thread(target=fn, daemon=True, name="youtube-upload").start())
        self.sleep = sleep or time.sleep
        self._pending: dict[str, dict] = {}
        self._plock = threading.Lock()
        self._upload_lock = threading.Lock()
        self._progress: dict[tuple[str, str], dict] = {}
        self._glock = threading.Lock()
        self._token_lock = threading.RLock()

    # -- files
    @property
    def secret_path(self) -> Path:
        return self.dir / "client_secret.json"

    def token_path(self, channel: str) -> Path:
        return self.dir / f"{channel}.json"

    def _creds(self) -> tuple[str, str]:
        try:
            data = json.loads(self.secret_path.read_text(encoding="utf-8"))
            inst = data["installed"]
            cid, secret = inst["client_id"], inst["client_secret"]
            if not (isinstance(cid, str) and isinstance(secret, str) and cid and secret):
                raise ValueError
            return cid, secret
        except FileNotFoundError:
            raise YouTubeError("The Google client secret file is missing. Save it as data/youtube/client_secret.json.") from None
        except (OSError, ValueError, KeyError, TypeError):
            raise YouTubeError("The Google client secret file cannot be read. It must be the JSON for a Desktop app client.") from None

    def has_client_secret(self) -> bool:
        try:
            self._creds()
            return True
        except YouTubeError:
            return False

    def _load(self, channel: str) -> dict | None:
        try:
            data = json.loads(self.token_path(channel).read_text(encoding="utf-8"))
            return data if isinstance(data, dict) else None
        except (OSError, ValueError):
            return None

    def _save(self, channel: str, data: dict) -> None:
        _atomic_write(self.token_path(channel), data)

    def _check_channel(self, channel: str) -> dict:
        ycfg = upload_cfg(self.config, channel) if channel in self.config["channels"] else None
        if ycfg is None:
            raise YouTubeError("Sending to YouTube is not turned on for that channel.")
        return ycfg

    # -- status
    def status(self) -> dict:
        out = {}
        have = self.has_client_secret()
        for cid in self.config["channels"]:
            tok = self._load(cid)
            flagged = bool(tok and tok.get("needs_reconnect"))
            connected = bool(tok and tok.get("refresh_token") and not flagged)
            out[cid] = {"enabled": upload_cfg(self.config, cid) is not None, "has_client_secret": have,
                        "connected": connected,
                        "channel_title": (tok or {}).get("channel_title"),
                        "needs_reconnect": flagged,
                        "can_update": connected and SCOPE_UPDATE in ((tok or {}).get("scopes") or [])}
        return out

    def connected_title(self, channel: str) -> str | None:
        st = self.status().get(channel) or {}
        return st.get("channel_title") if st.get("connected") else None

    # -- OAuth
    def auth_url(self, channel: str, redirect_uri: str) -> str:
        self._check_channel(channel)
        cid, _ = self._creds()
        verifier, challenge = pkce_pair()
        state = secrets.token_urlsafe(32)
        now = time.time()
        with self._plock:
            for k in [k for k, v in self._pending.items() if v["expires"] < now]:
                del self._pending[k]
            self._pending[state] = {"channel": channel, "verifier": verifier, "redirect_uri": redirect_uri,
                                    "expires": now + STATE_TTL}
        params = {"client_id": cid, "redirect_uri": redirect_uri, "response_type": "code",
                  "scope": " ".join(SCOPES), "code_challenge": challenge, "code_challenge_method": "S256",
                  "state": state, "access_type": "offline", "prompt": "consent"}
        return AUTH_URL + "?" + urllib.parse.urlencode(params)

    def _post_token(self, form: dict) -> tuple[int, dict]:
        try:
            status, _, body = http_request("POST", TOKEN_URL, {"Content-Type": "application/x-www-form-urlencoded"},
                                           urllib.parse.urlencode(form).encode("ascii"), timeout=30)
        except OSError:
            raise YouTubeError("Could not reach Google. Check the internet connection and try again.") from None
        return status, _json(body)

    def complete_auth(self, state: str | None, code: str | None) -> tuple[str, str]:
        """Check the state, trade the code for tokens, read the channel title, save. Returns (channel, title)."""
        with self._plock:
            pend = self._pending.pop(state or "", None)
        if not pend:
            raise YouTubeError("That sign-in link is not valid any more. Press Connect YouTube in Content OS and try again.")
        if pend["expires"] < time.time():
            raise YouTubeError("That sign-in took too long and has expired. Press Connect YouTube in Content OS and try again.")
        if not code:
            raise YouTubeError("Google did not send a sign-in code. Press Connect YouTube in Content OS and try again.")
        channel = pend["channel"]
        self._check_channel(channel)
        cid, secret = self._creds()
        status, tok = self._post_token({"client_id": cid, "client_secret": secret, "code": code,
                                        "code_verifier": pend["verifier"], "redirect_uri": pend["redirect_uri"],
                                        "grant_type": "authorization_code"})
        if status != 200 or not tok.get("access_token"):
            raise YouTubeError("Google did not accept the sign-in. Press Connect YouTube in Content OS and try again.")
        if not tok.get("refresh_token"):
            raise YouTubeError("Google did not give a lasting sign-in. Remove Content OS under your Google account's third-party access, then connect again.")
        granted = str(tok.get("scope") or "")
        if granted and not all(s in granted.split() for s in REQUIRED_SCOPES):
            raise YouTubeError("Not every permission was allowed. Connect again and keep every box ticked.")
        scopes = granted.split() if granted else list(SCOPES)
        info = self._channel_info(tok["access_token"])
        self._save(channel, {"refresh_token": tok["refresh_token"], "access_token": tok["access_token"],
                             "expires_at": self.now_fn().timestamp() + float(tok.get("expires_in") or 3600),
                             "channel_id": info[0], "channel_title": info[1], "needs_reconnect": False,
                             "scopes": scopes, "connected_at": self.now_fn().isoformat(timespec="seconds")})
        return channel, info[1]

    def _channel_info(self, access_token: str) -> tuple[str, str]:
        try:
            status, _, body = http_request("GET", f"{API}/channels?part=snippet&mine=true",
                                           {"Authorization": f"Bearer {access_token}"}, timeout=30)
        except OSError:
            raise YouTubeError("Could not reach YouTube to read the channel name. Try again.") from None
        items = _json(body).get("items") if status == 200 else None
        if not items:
            raise YouTubeError("That Google account has no YouTube channel, or YouTube would not name it. Pick the account that owns the channel.")
        return str(items[0].get("id") or ""), str((items[0].get("snippet") or {}).get("title") or "")

    def disconnect(self, channel: str) -> None:
        if channel not in self.config["channels"]:
            raise YouTubeError("That channel is not in the config.")
        if self.is_busy():
            raise Busy("An upload is running. Disconnect after it finishes.")
        try:
            self.token_path(channel).unlink()
        except FileNotFoundError:
            pass

    # -- tokens
    def _refresh(self, channel: str, tok: dict) -> dict:
        cid, secret = self._creds()
        status, res = self._post_token({"client_id": cid, "client_secret": secret, "grant_type": "refresh_token",
                                        "refresh_token": tok.get("refresh_token", "")})
        if status == 200 and res.get("access_token"):
            tok = dict(tok, access_token=res["access_token"], needs_reconnect=False,
                       expires_at=self.now_fn().timestamp() + float(res.get("expires_in") or 3600))
            if res.get("scope"):
                tok["scopes"] = str(res["scope"]).split()
            self._save(channel, tok)
            return tok
        if res.get("error") == "invalid_grant":
            self._save(channel, {k: v for k, v in tok.items() if k not in ("access_token", "expires_at")} | {"needs_reconnect": True})
            raise NeedsReconnect(f"YouTube no longer accepts the saved sign-in for {tok.get('channel_title') or channel}. "
                                 "Press Connect YouTube to sign in again.")
        raise YouTubeError("Could not refresh the YouTube sign-in. Try again in a minute.")

    def access_token(self, channel: str, force: bool = False) -> str:
        with self._token_lock:
            tok = self._load(channel)
            if not tok or not tok.get("refresh_token"):
                raise NeedsReconnect("This channel is not connected to YouTube. Press Connect YouTube first.")
            if tok.get("needs_reconnect"):
                raise NeedsReconnect(f"YouTube no longer accepts the saved sign-in for {tok.get('channel_title') or channel}. "
                                     "Press Connect YouTube to sign in again.")
            fresh = tok.get("access_token") and float(tok.get("expires_at") or 0) - SKEW > self.now_fn().timestamp()
            if force or not fresh:
                tok = self._refresh(channel, tok)
            return tok["access_token"]

    def _authed(self, channel: str, method: str, url: str, headers: dict | None = None, data: bytes | None = None,
                timeout: float = 120) -> tuple[int, dict, bytes]:
        """One call with the bearer token; a 401 refreshes the token and tries once more."""
        status = 0
        for attempt in (0, 1):
            h = dict(headers or {}, Authorization=f"Bearer {self.access_token(channel, force=attempt == 1)}")
            status, hdrs, body = http_request(method, url, h, data, timeout)
            if status != 401:
                return status, hdrs, body
        return status, hdrs, body

    # -- progress
    def get_progress(self, item_id: str, platform: str = PLATFORM) -> dict:
        with self._glock:
            return dict(self._progress.get((item_id, platform)) or {"state": "idle"})

    def _set(self, key: tuple[str, str], **kw) -> None:
        with self._glock:
            self._progress.setdefault(key, {}).update(kw)

    def note(self, item_id: str, **kw) -> None:
        """Add facts to an item's progress (the server adds the write-back warning this way)."""
        self._set((item_id, PLATFORM), **kw)

    def is_busy(self) -> bool:
        if self._upload_lock.acquire(blocking=False):
            self._upload_lock.release()
            return False
        return True

    # -- reading and changing videos that are already on YouTube
    def can_update(self, channel: str) -> bool:
        tok = self._load(channel) or {}
        return bool(tok.get("refresh_token") and not tok.get("needs_reconnect") and SCOPE_UPDATE in (tok.get("scopes") or []))

    def _get(self, channel: str, url: str, what: str) -> dict:
        try:
            status, _, body = self._authed(channel, "GET", url, timeout=60)
        except OSError:
            raise YouTubeError("Could not reach YouTube. Check the internet connection and try again.") from None
        if status != 200:
            raise YouTubeError(f"YouTube would not give {what}: {_api_message(status, body)}.")
        return _json(body)

    def get_video_status(self, channel: str, video_id: str) -> dict:
        data = self._get(channel, f"{API}/videos?part=status&id={urllib.parse.quote(video_id)}", "the video's settings")
        items = data.get("items") or []
        if not items:
            raise YouTubeError("That video is not on the connected YouTube channel any more (deleted, or another channel).")
        st = items[0].get("status")
        return dict(st) if isinstance(st, dict) else {}

    def update_status(self, channel: str, video_id: str, publish_at: str | None) -> dict:
        """Set (a UTC Z string) or remove (None) the publish time of a video that is not public yet.
        videos.update with part=status replaces the whole status part, so every other field is read first
        and sent back unchanged. Returns the status that was sent."""
        if not self.can_update(channel):
            raise YouTubeError(RECONNECT_MSG)
        cur = self.get_video_status(channel, video_id)
        if cur.get("privacyStatus") == "public":
            raise YouTubeError("This video is already public (live) on YouTube, so its time cannot be changed here.")
        # Send back only the writable status fields; read-only ones (uploadStatus, rejectionReason, ...) may be refused.
        writable = ("license", "embeddable", "publicStatsViewable", "selfDeclaredMadeForKids", "containsSyntheticMedia")
        new = {k: cur[k] for k in writable if k in cur}
        new["privacyStatus"] = "private"
        if publish_at:
            new["publishAt"] = publish_at
        else:
            new.pop("publishAt", None)
        payload = json.dumps({"id": video_id, "status": new}).encode("utf-8")
        try:
            status, _, body = self._authed(channel, "PUT", f"{API}/videos?part=status",
                                           {"Content-Type": "application/json; charset=UTF-8"}, payload, 60)
        except OSError:
            raise YouTubeError("Could not reach YouTube. Check the internet connection and try again.") from None
        if status in (401, 403) and "insufficient" in body.decode("utf-8", "ignore").lower():
            raise YouTubeError(RECONNECT_MSG)
        if status != 200:
            raise YouTubeError(f"YouTube would not change the video: {_api_message(status, body)}.")
        return new

    def list_videos(self, channel: str, max_pages: int = 20) -> list[dict]:
        """Read-only: every video of the channel's uploads playlist, with its snippet and status."""
        data = self._get(channel, f"{API}/channels?part=contentDetails&mine=true", "the channel")
        chs = data.get("items") or []
        uploads = (((chs[0] if chs else {}).get("contentDetails") or {}).get("relatedPlaylists") or {}).get("uploads")
        if not uploads:
            raise YouTubeError("YouTube did not name the channel's uploads list.")
        ids: list[str] = []
        token = None
        for _ in range(max_pages):
            url = (f"{API}/playlistItems?part=contentDetails&maxResults=50&playlistId={urllib.parse.quote(uploads)}"
                   + (f"&pageToken={urllib.parse.quote(token)}" if token else ""))
            page_ = self._get(channel, url, "the uploads list")
            for it in page_.get("items") or []:
                vid = (it.get("contentDetails") or {}).get("videoId")
                if vid and vid not in ids:
                    ids.append(vid)
            token = page_.get("nextPageToken")
            if not token:
                break
        out = []
        for i in range(0, len(ids), 50):
            chunk = ids[i:i + 50]
            d = self._get(channel, f"{API}/videos?part=snippet,status&maxResults=50&id={','.join(chunk)}", "the videos")
            for v in d.get("items") or []:
                sn, st = v.get("snippet") or {}, v.get("status") or {}
                out.append({"id": str(v.get("id") or ""), "title": str(sn.get("title") or ""),
                            "privacy": str(st.get("privacyStatus") or ""), "publish_at": st.get("publishAt") or None,
                            "published_at": sn.get("publishedAt") or None})
        return [v for v in out if v["id"]]

    # -- upload
    def start_upload(self, *, channel: str, item_id: str, platform: str = PLATFORM, video_path: str,
                     cover_path: str | None, metadata: dict, on_done) -> dict:
        """Queue one upload and return at once. `on_done(result)` runs in the worker when the video is up;
        result = {video_id, publish_at, channel_title, warning}. It may raise; that turns into a failure."""
        if not self._upload_lock.acquire(blocking=False):
            raise Busy("Another upload is running. Wait for it to finish.")
        key = (item_id, platform)
        with self._glock:
            self._progress[key] = {"state": "queued", "sent": 0, "total": 0, "message": "Waiting to start.",
                                   "video_id": None, "warning": None}

        def work():
            try:
                self._run(channel, key, video_path, cover_path, metadata, on_done)
            except YouTubeError as e:
                self._set(key, state="failed", message=str(e))
            except Exception as e:  # noqa: BLE001  never let the worker die silently
                self._set(key, state="failed", message=f"The upload stopped unexpectedly ({type(e).__name__}).")
            finally:
                self._upload_lock.release()
        try:
            self.spawn(work)
        except Exception:
            self._upload_lock.release()
            raise
        return self.get_progress(*key)

    def _run(self, channel, key, video_path, cover_path, metadata, on_done) -> None:
        total = os.path.getsize(video_path)
        if total <= 0:
            raise YouTubeError("The video file is empty.")
        self._set(key, state="uploading", sent=0, total=total, message="Uploading to YouTube.")
        mime = mimetypes.guess_type(video_path)[0] or "video/mp4"
        status, hdrs, body = self._authed(
            channel, "POST", UPLOAD_URL,
            {"Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Length": str(total),
             "X-Upload-Content-Type": mime}, json.dumps(metadata).encode("utf-8"), timeout=60)
        if status != 200 or not hdrs.get("location"):
            raise YouTubeError(f"YouTube would not start the upload: {_api_message(status, body)}.")
        video_id = self._send_file(key, hdrs["location"], video_path, total, mime)
        self._set(key, state="processing", video_id=video_id, message="Uploaded. Finishing up.")
        warning = None
        if cover_path:
            warning = self._thumbnail(channel, video_id, cover_path)
            self._set(key, warning=warning)
        result = {"video_id": video_id, "publish_at": metadata["status"]["publishAt"],
                  "channel_title": self.connected_title(channel) or "", "warning": warning}
        try:
            on_done(result)
        except Exception as e:  # noqa: BLE001
            raise YouTubeError(f"The video is on YouTube (id {video_id}, private) but Content OS could not save that "
                               f"({e}). Do not upload it again; tick Scheduled by hand.") from None
        self._set(key, state="done", message="Uploaded and scheduled.")

    def _send_file(self, key, url: str, path: str, total: int, mime: str) -> str:
        sent = best = tries = 0
        probe = False
        while True:
            req = None
            if probe:
                req = ({"Content-Length": "0", "Content-Range": f"bytes */{total}"}, b"", 120)
            else:
                end = min(sent + CHUNK, total)
                try:
                    with open(path, "rb") as f:
                        f.seek(sent)
                        chunk = f.read(end - sent)
                except OSError:
                    raise YouTubeError("The video file could not be read.") from None
                req = ({"Content-Length": str(len(chunk)), "Content-Type": mime,
                        "Content-Range": f"bytes {sent}-{end - 1}/{total}"}, chunk, 300)
            try:
                status, hdrs, body = http_request("PUT", url, *req)
            except OSError:
                status, hdrs, body = 0, {}, b""
            if status in (200, 201):
                vid = _json(body).get("id")
                if not vid:
                    raise YouTubeError("YouTube finished the upload but did not return a video id.")
                self._set(key, sent=total)
                return str(vid)
            if status == 308:
                rng = hdrs.get("range", "")
                sent = int(rng.rsplit("-", 1)[1]) + 1 if rng.startswith("bytes=") and "-" in rng else 0
                probe = False
                if sent > best:
                    best, tries = sent, 0
                self._set(key, sent=sent)
                continue
            if status == 0 or status >= 500:
                tries += 1
                if tries > MAX_TRIES:
                    raise YouTubeError("The upload kept failing after several tries (connection or YouTube trouble). "
                                       "Check the internet and try again.")
                self._set(key, message=f"Connection problem. Retrying ({tries} of {MAX_TRIES}).")
                self.sleep(min(2 ** tries, 30))
                probe = True
                continue
            raise YouTubeError(f"YouTube refused the upload: {_api_message(status, body)}.")

    def _thumbnail(self, channel: str, video_id: str, cover_path: str) -> str | None:
        """Set the cover as the thumbnail. A failure is a warning sentence, never an error."""
        try:
            data = Path(cover_path).read_bytes()
        except OSError:
            return "The video is up, but the cover file could not be read, so no custom thumbnail was set."
        if len(data) > THUMB_MAX:
            return "The video is up, but the cover is bigger than 2 MB, so no custom thumbnail was set."
        mime = "image/png" if cover_path.lower().endswith(".png") else "image/jpeg"
        try:
            status, _, body = self._authed(channel, "POST", f"{THUMB_URL}?videoId={urllib.parse.quote(video_id)}",
                                           {"Content-Type": mime, "Content-Length": str(len(data))}, data, 120)
        except YouTubeError as e:
            return f"The video is up, but the thumbnail was not set: {e}"
        except OSError:
            return "The video is up, but the connection dropped before the thumbnail was set."
        if status == 200:
            return None
        return f"The video is up, but YouTube did not accept the thumbnail ({_api_message(status, body)}). Custom thumbnails need a verified channel."
