"""Instagram posting for Felt Sense (Job IG-B): publish a reel through Meta's official Graph API, now or at its slot.

How it works (built 2026-11-21; see instagram-plan.md section 4):
- Same never-expiring system-user token as igstats (data/instagram/<channel>.json, read through `token_fn`), on
  https://graph.facebook.com. Permission needed: `instagram_content_publish` (the Facebook-login name of
  `instagram_business_content_publish`). The token is never logged, returned, or written to the ledger.
- Publishing = 1) POST /{ig-user}/media with media_type=REELS, upload_type=resumable (trial posts add
  trial_params {"graduation_strategy": "MANUAL"}), 2) send the local *_voice-only.mp4 to rupload.facebook.com,
  3) poll the container until status_code FINISHED, 4) POST /{ig-user}/media_publish, 5) read the permalink.
- The API has no "publish later". A post armed with "Schedule for Instagram" (status scheduled,
  post.instagram.auto = true) is published by the loop in this process: the upload starts LEAD before the slot and
  the publish happens at the slot. If the slot passed more than `publish_grace_min` minutes ago (PC off, server
  down, processing too slow), it is NOT posted: the post goes back to planned with post.instagram.missed set, and
  rules.py shows the `ig_missed_slot` warning.
- Never twice: one job at a time, a post with post.instagram.media_id is refused, and post.instagram.publishing is
  written before media_publish. If that call dies without an answer, the post is flagged `needs_check` and nothing
  is retried until the owner looks on Instagram.
- Upload (fixed 2026-12-01, the first live runs failed): the file goes to rupload in CHUNK pieces (offset header;
  Instagram answers 206 "partial" until the last piece, then 200). One request for a 35-57 MB file on a slow line
  (~85 KB/s measured) ran for minutes and Instagram dropped it with "ProcessingFailedError". Files over SHRINK_OVER
  are first re-encoded with ffmpeg into data/cache/igupload/ (H.264 crf 23, capped at 3.5 Mbit/s, about what
  Instagram keeps anyway); the original is never touched. LEAD is 30 minutes for the same reason.
- After a trial goes out: `lab.py posted <page> <variant> --at "<time>"` logs it in Reel Lab.
- All network traffic goes through the module-level `http_request`, so tests replace it.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from pathlib import Path

from . import copytext, model, timeutil

API_VERSION = "v24.0"
API = f"https://graph.facebook.com/{API_VERSION}"
RUPLOAD = f"https://rupload.facebook.com/ig-api-upload/{API_VERSION}"
MAIN, TRIAL = "instagram", "instagram_trial"
PLATFORMS = (MAIN, TRIAL)
LEAD = timedelta(minutes=30)          # start uploading this long before the slot (slow lines: see the docstring)
DEFAULT_GRACE_MIN = 10                # later than this after the slot = missed, never posted late
POLL_EVERY = 10                       # seconds between container status checks
POLL_FOR = 600                        # give up after this many seconds of processing
UPLOAD_TRIES = 3
CHUNK = 2 * 1024 * 1024               # bytes per rupload request
CHUNK_TRIES = 10                      # a dropped piece is sent again this often (phone hotspots drop)
SHRINK_OVER = 16 * 1024 * 1024         # re-encode bigger files before uploading
FFMPEG_TIMEOUT = 900
CAPTION_MAX = 2200
HASHTAG_MAX = 30
LAB = Path.home() / ".claude" / "skills" / "reel-lab" / "lab.py"
RUNNING = ("queued", "uploading", "processing", "waiting", "publishing")


def http_request(method: str, url: str, headers: dict | None = None, data: bytes | None = None,
                 timeout: float = 60) -> tuple[int, dict, bytes]:
    """The HTTP layer (replaced in tests). HTTP error statuses are returned; connection problems raise OSError."""
    req = urllib.request.Request(url, method=method, data=data, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read()
    except urllib.error.HTTPError as e:
        try:
            body = e.read()
        except OSError:
            body = b""
        return e.code, {k.lower(): v for k, v in (e.headers or {}).items()}, body


class IGPublishError(Exception):
    """A plain sentence for the owner (never contains the token)."""


class Unclear(IGPublishError):
    """media_publish got no answer: the reel may or may not be live."""


# ---------- pure helpers ----------

def variant_id(item: dict) -> str | None:
    """Reel Lab variant id from the video folder name: 2026-11-21_fs-002b1 -> FS-002B1."""
    name = Path((item.get("source") or {}).get("dir") or "").name
    m = re.search(r"([a-z]{2,4})-(\d{3})([a-z])(\d)$", name.lower())
    return f"{m.group(1).upper()}-{m.group(2)}{m.group(3).upper()}{m.group(4)}" if m else None


def find_video(item: dict) -> Path:
    d = (item.get("source") or {}).get("dir")
    if not d or not Path(d).is_dir():
        raise IGPublishError("This video's folder was not found.")
    files = sorted(Path(d).glob("*_voice-only.mp4"))
    if not files:
        raise IGPublishError("There is no *_voice-only.mp4 file in this video's folder.")
    if len(files) > 1:
        raise IGPublishError("There is more than one *_voice-only.mp4 file in this video's folder. Keep one.")
    if files[0].stat().st_size <= 0:
        raise IGPublishError("The *_voice-only.mp4 file is empty.")
    return files[0]


def build_caption(item: dict) -> str:
    """caption.txt without the Sources block: the title line, a blank line, then the body."""
    d = (item.get("source") or {}).get("dir")
    name = (item.get("source") or {}).get("copy_file") or "caption.txt"
    try:
        text = Path(d or "", name).read_text(encoding="utf-8-sig")
    except (OSError, ValueError):
        raise IGPublishError(f"There is no {name} in this video's folder.") from None
    p = copytext.parse_caption(text)
    cap = "\n\n".join(x for x in (p["title"].strip(), p["body"].strip()) if x)
    if not cap:
        raise IGPublishError(f"{name} is empty.")
    if len(cap) > CAPTION_MAX:
        raise IGPublishError(f"The caption is {len(cap)} characters; Instagram allows {CAPTION_MAX}.")
    if len(re.findall(r"#\w", cap)) > HASHTAG_MAX:
        raise IGPublishError(f"The caption has more than {HASHTAG_MAX} hashtags; Instagram refuses that.")
    return cap


def thumb_offset_ms(item: dict) -> int | None:
    d = (item.get("source") or {}).get("dir")
    try:
        t = json.loads(Path(d or "", "script.json").read_text(encoding="utf-8")).get("cover_t")
    except (OSError, ValueError, AttributeError):
        return None
    return int(round(float(t) * 1000)) if isinstance(t, (int, float)) and t >= 0 else None


def container_params(platform: str, caption: str, thumb_ms: int | None) -> dict:
    params = {"media_type": "REELS", "upload_type": "resumable", "caption": caption}
    if platform == TRIAL:
        params["trial_params"] = json.dumps({"graduation_strategy": "MANUAL"})
    else:
        params["share_to_feed"] = "true"
    if thumb_ms is not None:
        params["thumb_offset"] = str(thumb_ms)
    return params


def winner_block(item: dict, platform: str) -> str | None:
    """A main post of a trial that already went out is the same media: share it in the app, never re-upload."""
    trial = (item.get("posts") or {}).get(TRIAL)
    if platform == MAIN and trial and trial.get("status") == "posted":
        return ("This video already went out as a trial reel. If it won, open the trial in the Instagram app and use "
                "Share to profile, then tick Posted here. Uploading it again would make a second reel.")
    return None


# ---------- the publisher ----------

class Publisher:
    def __init__(self, config: dict, store, now_fn, token_fn, sleep=None, spawn=None, lab_run=None, shrink=None):
        self.config = config
        self.shrink = shrink or self._shrink
        self.store = store
        self.now_fn = now_fn
        self.token_fn = token_fn
        self.tz = config["display_tz"]
        self.sleep = sleep or time.sleep
        self.spawn = spawn or (lambda fn: threading.Thread(target=fn, daemon=True, name="instagram-publish").start())
        self.lab_run = lab_run or self._lab_subprocess
        self._job_lock = threading.Lock()
        self._glock = threading.Lock()
        self._progress: dict[tuple[str, str], dict] = {}
        self._user: dict[str, tuple[float, str]] = {}

    # -- config
    def cfg(self, channel: str) -> dict:
        return (self.config["channels"].get(channel) or {}).get("instagram_api") or {}

    def enabled(self, channel: str) -> bool:
        return self.cfg(channel).get("publish") is True

    def channels(self) -> list[str]:
        return [c for c in self.config["channels"] if self.enabled(c)]

    def grace(self, channel: str) -> timedelta:
        return timedelta(minutes=int(self.cfg(channel).get("publish_grace_min", DEFAULT_GRACE_MIN)))

    def now(self) -> datetime:
        return timeutil.convert(self.now_fn(), self.tz)

    # -- HTTP
    def _call(self, channel: str, method: str, path: str, params: dict | None = None, timeout: float = 60) -> dict:
        tok = self.token_fn(channel)
        if not tok:
            raise IGPublishError("Instagram is not connected (see instagram-setup.md).")
        q = dict(params or {}, access_token=tok)
        if method == "GET":
            url, data, headers = f"{API}/{path}?{urllib.parse.urlencode(q)}", None, None
        else:
            url, data = f"{API}/{path}", urllib.parse.urlencode(q).encode("utf-8")
            headers = {"Content-Type": "application/x-www-form-urlencoded"}
        try:
            status, _, body = http_request(method, url, headers, data, timeout)
        except OSError:
            raise IGPublishError("Could not reach Instagram. Check the internet connection.") from None
        return self._reply(status, body, tok)

    @staticmethod
    def _mask(text: str, tok: str) -> str:
        return text.replace(tok, "***") if tok else text

    def _reply(self, status: int, body: bytes, tok: str) -> dict:
        try:
            data = json.loads(body.decode("utf-8") or "{}")
        except (ValueError, UnicodeDecodeError):
            data = {}
        if not isinstance(data, dict):
            data = {}
        if status != 200:
            err = data.get("error") or {}
            msg = (err.get("error_user_msg") or err.get("message")) if isinstance(err, dict) else None
            dbg = data.get("debug_info") if isinstance(data.get("debug_info"), dict) else {}
            if not msg and dbg:  # rupload's error shape: {"debug_info": {"type": ..., "message": ...}}
                msg = f"{dbg.get('type') or 'error'}: {dbg.get('message') or ''}".strip()
            if not msg and body:
                msg = f"HTTP {status}: {body[:200].decode('utf-8', 'replace')}"
            raise IGPublishError(self._mask(f"Instagram said: {str(msg or f'HTTP {status}')[:300]}", tok))
        return data

    def ig_user(self, channel: str) -> str:
        ig = self.cfg(channel).get("ig_user_id")
        if not ig:
            raise IGPublishError(f"config.json: channels.{channel}.instagram_api.ig_user_id is missing.")
        return str(ig)

    def username(self, channel: str) -> str:
        hit = self._user.get(channel)
        if hit and time.time() - hit[0] < 600:
            return hit[1]
        name = str(self._call(channel, "GET", self.ig_user(channel), {"fields": "username"}).get("username") or "")
        self._user[channel] = (time.time(), name)
        return name

    def quota(self, channel: str) -> tuple[int, int]:
        data = self._call(channel, "GET", f"{self.ig_user(channel)}/content_publishing_limit",
                          {"fields": "quota_usage,config"})
        row = (data.get("data") or [{}])[0]
        return int(row.get("quota_usage") or 0), int((row.get("config") or {}).get("quota_total") or 100)

    # -- progress
    def get_progress(self, item_id: str, platform: str) -> dict:
        with self._glock:
            return dict(self._progress.get((item_id, platform)) or {"state": "idle"})

    def _set(self, key, **kw) -> None:
        with self._glock:
            self._progress.setdefault(key, {}).update(kw)

    def is_busy(self) -> bool:
        if self._job_lock.acquire(blocking=False):
            self._job_lock.release()
            return False
        return True

    # -- checks
    def _rule_problem(self, ledger: dict, item: dict, platform: str, when: datetime) -> str | None:
        """max_per_day and min_gap_hours of the platform, counting posts already out or armed."""
        pf = self.config["channels"][item["channel"]]["platforms"][platform]
        tz = pf.get("tz", self.tz)
        day = timeutil.convert(when, tz).date()
        same_day, near = 0, None
        for it in ledger["items"].values():
            if it.get("channel") != item["channel"] or it["id"] == item["id"]:
                continue
            p = (it.get("posts") or {}).get(platform)
            if not p:
                continue
            armed = p.get("status") == "scheduled" and (p.get("instagram") or {}).get("auto")
            if p.get("status") != "posted" and not armed:
                continue
            t = model.post_time(p)
            if not t:
                continue
            t = timeutil.parse_dt(t)
            if timeutil.convert(t, tz).date() == day:
                same_day += 1
            gap = pf.get("min_gap_hours")
            if gap and abs(t - when) < timedelta(hours=gap):
                near = (it.get("title") or it["id"], gap)
        if pf.get("max_per_day") and same_day >= pf["max_per_day"]:
            return f"{pf.get('label', platform)} already has {same_day} of {pf['max_per_day']} posts that day."
        if near:
            return f"That is less than {near[1]} hours from \"{near[0]}\" on {pf.get('label', platform)}."
        return None

    def problems(self, item: dict, platform: str, when: datetime | None = None, ledger: dict | None = None) -> list[str]:
        """Every reason this post cannot go out (empty = fine). No network."""
        out = []
        ch = item.get("channel")
        if not self.enabled(ch):
            return ["Posting to Instagram is not turned on for this channel (config.json instagram_api.publish)."]
        if platform not in PLATFORMS:
            return ["Only Instagram posts can be sent to Instagram."]
        post = (item.get("posts") or {}).get(platform)
        if not post:
            return [f"This video has no {platform} post."]
        ig = post.get("instagram") or {}
        if ig.get("media_id"):
            out.append("This post is already on Instagram. It is never posted twice.")
        if ig.get("needs_check"):
            out.append("A publish of this post got no answer from Instagram. Check the app first: if the reel is "
                       "there, tick Posted; if not, press 'Not on Instagram' to clear this.")
        if post.get("status") in ("posted", "skipped"):
            out.append(f"This post is {post['status']}.")
        w = winner_block(item, platform)
        if w:
            out.append(w)
        if not self.token_fn(ch):
            out.append("Instagram is not connected (see instagram-setup.md).")
        try:
            find_video(item)
        except IGPublishError as e:
            out.append(str(e))
        try:
            build_caption(item)
        except IGPublishError as e:
            out.append(str(e))
        if when is not None:
            r = self._rule_problem(ledger or self.store.read(), item, platform, when)
            if r:
                out.append(r)
        return out

    # -- the job
    def start(self, item_id: str, platform: str, slot: datetime | None = None) -> dict:
        """Queue one publish. slot=None: publish as soon as it is processed. Returns the progress at once."""
        if not self._job_lock.acquire(blocking=False):
            raise IGPublishError("Another Instagram post is being uploaded. Wait for it to finish.")
        key = (item_id, platform)
        with self._glock:
            self._progress[key] = {"state": "queued", "message": "Waiting to start.", "sent": 0, "total": 0,
                                   "slot": timeutil.to_iso(slot) if slot else None}

        def work():
            try:
                self._run(key, slot)
            except IGPublishError as e:
                self._fail(key, str(e), unclear=isinstance(e, Unclear))
            except Exception as e:  # noqa: BLE001  never let the worker die silently
                self._fail(key, f"Posting stopped unexpectedly ({type(e).__name__}).")
            finally:
                self._job_lock.release()
        try:
            self.spawn(work)
        except Exception:
            self._job_lock.release()
            raise
        return self.get_progress(*key)

    def _post(self, ledger: dict, key) -> dict:
        it = ledger["items"].get(key[0])
        post = ((it or {}).get("posts") or {}).get(key[1])
        if not post:
            raise IGPublishError("That post is not in the ledger any more.")
        return post

    def _run(self, key, slot: datetime | None) -> None:
        item_id, platform = key
        ledger = self.store.read()
        item = ledger["items"].get(item_id)
        if not item:
            raise IGPublishError("That video is not in the ledger any more.")
        ch = item["channel"]
        probs = self.problems(item, platform)
        if probs:
            raise IGPublishError(probs[0])
        video = find_video(item)
        caption = build_caption(item)
        used, total = self.quota(ch)
        if used >= total:
            raise IGPublishError(f"Instagram's limit of {total} API posts a day is used up. Try again tomorrow.")
        ig = self.ig_user(ch)
        if video.stat().st_size > SHRINK_OVER:
            self._set(key, state="uploading", message="Making the file smaller for the upload.")
            video = self.shrink(video)
        size = video.stat().st_size
        self._set(key, state="uploading", total=size, message="Making the reel on Instagram.")
        made = self._call(ch, "POST", f"{ig}/media", container_params(platform, caption, thumb_offset_ms(item)))
        cid = str(made.get("id") or "")
        if not cid:
            raise IGPublishError("Instagram did not return a container id.")
        self._set(key, container_id=cid, message="Uploading the video.")
        self._upload(ch, key, made.get("uri") or f"{RUPLOAD}/{cid}", video, size)
        self._set(key, state="processing", sent=size, message="Uploaded. Instagram is processing it.")
        self._wait_finished(ch, cid)
        if slot is not None:
            self._set(key, state="waiting", message=f"Ready. Posts at {timeutil.fmt(slot, self.tz)}.")
            while self.now() < slot:
                self.sleep(min(30.0, max(1.0, (slot - self.now()).total_seconds())))
                if not self._still_armed(key):
                    raise IGPublishError("The auto-post was cancelled before its time. Nothing was posted.")
            if self.now() > slot + self.grace(ch):
                self._mark_missed(key, slot, "Processing on Instagram took too long")
                raise IGPublishError("Instagram took too long to process the video, so the slot was missed and "
                                     "nothing was posted.")
            if not self._still_armed(key):
                raise IGPublishError("The auto-post was cancelled before its time. Nothing was posted.")
        self._publish(ch, key, ig, cid, platform)

    def _shrink(self, video: Path) -> Path:
        """A smaller copy for the upload (cached by name, mtime and size); the original if ffmpeg is missing or fails."""
        exe = shutil.which("ffmpeg")
        if not exe:
            return video
        st = video.stat()
        cache = Path(self.store.dir) / "cache" / "igupload"
        cache.mkdir(parents=True, exist_ok=True)
        out = cache / re.sub(r"[^\w.-]", "_", f"{video.parent.name}_{video.stem}_{int(st.st_mtime)}_{st.st_size}.mp4")
        if out.exists() and out.stat().st_size > 0:
            return out
        tmp = out.with_suffix(".part.mp4")
        try:
            r = subprocess.run([exe, "-y", "-v", "error", "-i", str(video), "-c:v", "libx264", "-preset", "medium",
                                "-crf", "23", "-maxrate", "3500k", "-bufsize", "7000k", "-pix_fmt", "yuv420p",
                                "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", str(tmp)],
                               capture_output=True, timeout=FFMPEG_TIMEOUT)
        except (OSError, subprocess.SubprocessError):
            return video
        if r.returncode != 0 or not tmp.exists() or tmp.stat().st_size == 0:
            return video
        tmp.replace(out)
        return out if out.stat().st_size < st.st_size else video

    def _upload(self, ch: str, key, uri: str, video: Path, size: int) -> None:
        """Send the file in CHUNK pieces. 206 = Instagram wants the rest; 200 = it has the whole file."""
        tok = self.token_fn(ch) or ""
        data = video.read_bytes()
        off, tries, last = 0, 0, ""
        while True:
            piece = data[off:off + CHUNK]
            headers = {"Authorization": f"OAuth {tok}", "offset": str(off), "file_size": str(size),
                       "Content-Type": "application/octet-stream"}
            try:
                status, _, body = http_request("POST", uri, headers, piece, 600)
            except OSError as e:
                status, body, last = 0, b"", f"The connection dropped ({type(e).__name__})."
            if status in (200, 206):
                try:
                    reply = json.loads(body.decode("utf-8") or "{}")
                except (ValueError, UnicodeDecodeError):
                    reply = {}
                reply = reply if isinstance(reply, dict) else {}
                if status == 200 and reply.get("success", True) is not False:
                    self._set(key, sent=size)
                    return
                if status == 206 or (reply.get("debug_info") or {}).get("type") == "PartialRequestError":
                    if off + len(piece) >= size:
                        raise IGPublishError("Instagram still says the upload is incomplete after the last piece.")
                    off += len(piece)
                    tries = 0
                    self._set(key, sent=off, message=f"Uploading the video ({off * 100 // max(1, size)} %).")
                    continue
            try:
                self._reply(status or 599, body, tok)
            except IGPublishError as e:
                last = str(e)
            if status and 400 <= status < 500:
                raise IGPublishError(f"Instagram refused the video upload. {last}")
            if not status:
                last = last or "The connection dropped."
            tries += 1
            if tries >= CHUNK_TRIES:
                raise IGPublishError(f"The video upload kept failing. {last or 'Check the internet connection.'}")
            self._set(key, message=f"Connection dropped at {off * 100 // max(1, size)} %, trying again ({tries} of {CHUNK_TRIES}).")
            self.sleep(min(5 * tries, 30))

    def _wait_finished(self, ch: str, cid: str) -> None:
        waited = 0.0
        while True:
            d = self._call(ch, "GET", cid, {"fields": "status_code,status"})
            code = str(d.get("status_code") or "")
            if code in ("FINISHED", "PUBLISHED"):
                return
            if code in ("ERROR", "EXPIRED"):
                raise IGPublishError(f"Instagram could not process the video ({code}: {d.get('status') or 'no reason given'}).")
            if waited >= POLL_FOR:
                raise IGPublishError("Instagram was still processing the video after 10 minutes. Nothing was posted.")
            self.sleep(POLL_EVERY)
            waited += POLL_EVERY

    def _still_armed(self, key) -> bool:
        post = self._post(self.store.read(), key)
        ig = post.get("instagram") or {}
        return post.get("status") == "scheduled" and bool(ig.get("auto")) and not ig.get("media_id")

    def _publish(self, ch: str, key, ig: str, cid: str, platform: str) -> None:
        stamp = timeutil.to_iso(self.now())

        def mark(ledger):
            post = self._post(ledger, key)
            cur = post.get("instagram") or {}
            if cur.get("media_id") or cur.get("publishing"):
                raise IGPublishError("This post is already on Instagram (or being published). Not posted again.")
            post["instagram"] = dict(cur, publishing={"container_id": cid, "at": stamp})
        self.store.update(mark, by="instagram")
        self._set(key, state="publishing", message="Publishing.")
        tok = self.token_fn(ch) or ""
        try:
            status, _, body = http_request("POST", f"{API}/{ig}/media_publish",
                                           {"Content-Type": "application/x-www-form-urlencoded"},
                                           urllib.parse.urlencode({"creation_id": cid, "access_token": tok}).encode(),
                                           120)
        except OSError:
            raise Unclear("Instagram did not answer the publish call, so the reel may or may not be live. "
                          "Check the Instagram app before doing anything else.") from None
        try:
            mid = str(self._reply(status, body, tok).get("id") or "")
        except IGPublishError:
            self.store.update(lambda led: self._post(led, key).setdefault("instagram", {}).pop("publishing", None),
                              by="instagram")
            raise
        if not mid:
            raise Unclear("Instagram accepted the publish but sent no media id. Check the Instagram app.")
        info = {}
        try:
            info = self._call(ch, "GET", mid, {"fields": "permalink,timestamp"})
        except IGPublishError:
            pass
        published = self.now()
        if info.get("timestamp"):
            try:
                published = timeutil.convert(datetime.strptime(info["timestamp"], "%Y-%m-%dT%H:%M:%S%z"), self.tz)
            except ValueError:
                pass
        pub_iso = timeutil.to_iso(published)
        link = info.get("permalink")

        def done(ledger):
            post = self._post(ledger, key)
            cur = post.get("instagram") or {}
            slot = post.get("at")
            post["instagram"] = {"media_id": mid, "permalink": link, "container_id": cid,
                                 "published_by": "content-os", "published_at": pub_iso,
                                 "trial": platform == TRIAL, "matched_by": "published", "matched_at": pub_iso}
            if cur.get("auto") and slot:
                late = (published - timeutil.parse_dt(slot)).total_seconds() / 60
                post["instagram"]["slot"] = slot
                if late > 2:
                    post["instagram"]["late_min"] = round(late)
            post.update(status="posted", at=pub_iso, posted_at=pub_iso, confirmed=True)
            if link:
                post["url"] = link
        self.store.update(done, by="instagram")
        self._set(key, state="done", media_id=mid, permalink=link, message="Posted on Instagram.")
        if platform == TRIAL:
            self._log_reel_lab(key, published)

    def _fail(self, key, message: str, unclear: bool = False) -> None:
        self._set(key, state="failed", message=message)

        def fn(ledger):
            post = self._post(ledger, key)
            cur = post.get("instagram") or {}
            if cur.get("media_id"):
                return
            new = dict(cur, error=message, error_at=timeutil.to_iso(self.now()))
            if unclear:
                new["needs_check"] = True
            if new.get("auto") and post.get("status") == "scheduled" and not new.get("missed"):
                new["auto"] = False  # a failed auto-post is never retried by itself
                post["status"] = "planned"
            post["instagram"] = new
        try:
            self.store.update(fn, by="instagram")
        except Exception:  # noqa: BLE001  the in-memory progress still carries the message
            pass

    def _mark_missed(self, key, slot: datetime, why: str) -> None:
        def fn(ledger):
            post = self._post(ledger, key)
            cur = post.get("instagram") or {}
            if cur.get("media_id"):
                return
            post["instagram"] = dict(cur, auto=False, missed=timeutil.to_iso(slot), missed_why=why)
            if post.get("status") == "scheduled":
                post["status"] = "planned"
        self.store.update(fn, by="instagram")

    # -- Reel Lab
    def _lab_subprocess(self, args: list[str]) -> tuple[int, str]:
        r = subprocess.run([sys.executable, str(LAB), *args], capture_output=True, text=True, timeout=60)
        return r.returncode, (r.stdout or r.stderr or "").strip()

    def _log_reel_lab(self, key, published: datetime) -> None:
        ledger = self.store.read()
        item = ledger["items"].get(key[0]) or {}
        vid = variant_id(item)
        page = self.cfg(item.get("channel", "")).get("reel_lab_page", item.get("channel"))
        if not vid:
            note = "No Reel Lab variant id in the folder name, so nothing was logged in Reel Lab."
        else:
            at = timeutil.convert(published, self.tz).strftime("%Y-%m-%d %H:%M")
            try:
                code, out = self.lab_run(["posted", page, vid, "--at", at])
                note = out[:300] if code == 0 else f"Reel Lab did not log it: {out[:300]}"
            except Exception as e:  # noqa: BLE001
                note = f"Reel Lab did not log it ({type(e).__name__}). Run: lab.py posted {page} {vid} --at \"{at}\""
        self._set(key, reel_lab=note)

        def fn(led):
            post = self._post(led, key)
            post.setdefault("instagram", {})["reel_lab"] = note
        self.store.update(fn, by="instagram")

    # -- arming and the loop
    def arm(self, item_id: str, platform: str, at: str | None = None) -> None:
        def fn(ledger):
            item = ledger["items"].get(item_id)
            post = ((item or {}).get("posts") or {}).get(platform)
            if not post:
                raise IGPublishError("That post is not in the ledger.")
            tz = self.config["channels"][item["channel"]]["platforms"][platform]["tz"]
            when_iso = model._norm_time(at, tz, "at") if at else post.get("at")
            if not when_iso:
                raise IGPublishError("Pick a time for this post first.")
            when = timeutil.parse_dt(when_iso)
            if when < self.now() + timedelta(minutes=2):
                raise IGPublishError("That time is in the past or less than 2 minutes away. Use Post now, or pick a later time.")
            probs = self.problems(item, platform, when, ledger)
            if probs:
                raise IGPublishError(probs[0])
            cur = {k: v for k, v in (post.get("instagram") or {}).items()
                   if k not in ("missed", "missed_why", "error", "error_at")}
            post["instagram"] = dict(cur, auto=True, armed_at=timeutil.to_iso(self.now()))
            post.update(status="scheduled", at=when_iso, confirmed=True)
        self.store.update(fn, by="owner")

    def disarm(self, item_id: str, platform: str) -> None:
        if self.get_progress(item_id, platform).get("state") in ("uploading", "processing", "publishing"):
            raise IGPublishError("This post is being uploaded right now. Wait a minute, then cancel.")

        def fn(ledger):
            post = self._post(ledger, (item_id, platform))
            cur = post.get("instagram") or {}
            if cur.get("media_id"):
                raise IGPublishError("This post is already on Instagram.")
            post["instagram"] = dict(cur, auto=False)
            if post.get("status") == "scheduled":
                post["status"] = "planned" if post.get("at") else "ready"
        self.store.update(fn, by="owner")

    def clear_check(self, item_id: str, platform: str) -> None:
        """The owner looked: the unclear publish is not on Instagram."""
        def fn(ledger):
            post = self._post(ledger, (item_id, platform))
            cur = post.get("instagram") or {}
            if cur.get("media_id"):
                raise IGPublishError("This post is already on Instagram.")
            post["instagram"] = {k: v for k, v in cur.items() if k not in ("needs_check", "publishing", "error", "error_at")}
        self.store.update(fn, by="owner")

    def due(self, ledger: dict, n: datetime) -> tuple[list[tuple[str, str, datetime]], list[tuple[str, str, datetime]]]:
        """Pure-ish: (start now, missed) among armed posts."""
        start, missed = [], []
        for iid, it in ledger["items"].items():
            if not self.enabled(it.get("channel")):
                continue
            for pf in PLATFORMS:
                post = (it.get("posts") or {}).get(pf)
                ig = (post or {}).get("instagram") or {}
                if not post or post.get("status") != "scheduled" or not ig.get("auto") or ig.get("media_id") \
                        or ig.get("publishing") or not post.get("at"):
                    continue
                slot = timeutil.parse_dt(post["at"])
                if n > slot + self.grace(it["channel"]):
                    missed.append((iid, pf, slot))
                elif n >= slot - LEAD:
                    start.append((iid, pf, slot))
        return sorted(start, key=lambda x: x[2]), missed

    def tick(self) -> list[str]:
        """One pass of the loop. Returns sentences for the log."""
        out = []
        n = self.now()
        start, missed = self.due(self.store.read(), n)
        for iid, pf, slot in missed:
            if self.get_progress(iid, pf).get("state") in RUNNING:
                continue
            self._mark_missed((iid, pf), slot, "Content OS was not running at the slot")
            out.append(f"Instagram: missed the {timeutil.fmt(slot, self.tz)} slot for {iid} ({pf}); not posted.")
        for iid, pf, slot in start:
            if self.get_progress(iid, pf).get("state") in RUNNING or self.is_busy():
                continue
            try:
                self.start(iid, pf, slot)
                out.append(f"Instagram: started {iid} ({pf}) for {timeutil.fmt(slot, self.tz)}.")
            except IGPublishError as e:
                out.append(f"Instagram: could not start {iid}: {e}")
        return out

    def loop(self, stop: threading.Event | None = None, every: float = 60) -> None:
        stop = stop or threading.Event()
        while not stop.is_set():
            try:
                for line in self.tick():
                    print(line)
            except Exception as e:  # noqa: BLE001
                print(f"Instagram publisher: {type(e).__name__}: {e}")
            stop.wait(every)
