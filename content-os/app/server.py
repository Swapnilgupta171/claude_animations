"""Flask app and routes. Thin: the logic lives in the other modules."""
from __future__ import annotations

import os
import re
import subprocess
import sys
import threading
from datetime import date, datetime, timedelta
from pathlib import Path

from flask import Flask, Response, jsonify, redirect, request, send_file, send_from_directory

from . import adapters as _adapters  # noqa: F401  (keeps the package importable)
from . import challenge, copytext, export, model, reconcile, rules, sync, timeutil, writeback
from . import posters as posters_mod
from . import projects as projects_mod
from . import stories as stories_mod
from . import tonight as tonight_mod
from . import insights as insights_mod
from . import telegram as tg_mod
from . import youtube as yt_mod
from . import ytstats
from . import igstats
from . import igpublish
from .store import ConfigError, LedgerError, Store, load_config

WEB_DIR = Path(__file__).resolve().parent.parent / "web"
HOST = "127.0.0.1"


class ApiError(Exception):
    def __init__(self, message: str, status: int = 400, **extra):
        super().__init__(message)
        self.message, self.status, self.extra = message, status, extra


def launch(args: list[str]) -> None:
    """Start Explorer. An argument list, never a shell string. Its exit code is ignored."""
    subprocess.Popen(args)


def create_app(config: dict | None = None, store: Store | None = None, now_fn=None, opener=None,
               youtube_client=None, poster_maker=None, ig_publisher=None, telegram_client=None) -> Flask:
    config = config or load_config()
    store = store or Store()
    now_fn = now_fn or (lambda: datetime.now().astimezone())
    opener = opener or launch

    app = Flask(__name__, static_folder=str(WEB_DIR), static_url_path="")
    app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0
    yt = youtube_client or yt_mod.YouTube(config, store.dir / "youtube", now_fn=now_fn)
    posters = poster_maker or posters_mod.Posters(store.dir / "cache" / "posters")
    stats_runner = ytstats.StatsRunner(config, store, yt, now_fn)
    ig_runner = igstats.InstagramStats(config, store, now_fn)
    ig_pub = ig_publisher or igpublish.Publisher(config, store, now_fn, ig_runner.token)
    tg = telegram_client or tg_mod.Telegram(store.dir)
    app.config["CONTENT_OS"] = {"config": config, "store": store, "youtube": yt, "posters": posters,
                                "stats": stats_runner}
    display_tz = config["display_tz"]

    def now() -> datetime:
        return timeutil.convert(now_fn(), display_tz)

    # ---------- helpers ----------
    rec_warnings: dict[str, list] = {}   # channel -> warnings from the last Check YouTube

    def all_warnings(ledger: dict, n: datetime) -> list[dict]:
        warns = rules.compute(config, ledger, n)
        extra = [w for ws in rec_warnings.values() for w in ws]
        if extra:
            warns = sorted(warns + extra, key=lambda w: rules.LEVEL_ORDER[w["level"]])
        return warns

    def visible(item: dict) -> dict | None:
        """The item as the page sees it: None for a channel that is switched off, and without the posts of
        platforms that are switched off. The ledger itself keeps everything."""
        ch = config["channels"].get(item.get("channel"))
        if ch is None:
            return None
        posts = item.get("posts") or {}
        if all(p in ch["platforms"] for p in posts):
            return item
        return {**item, "posts": {p: v for p, v in posts.items() if p in ch["platforms"]}}

    def build_state(ledger: dict) -> dict:
        n = now()
        warns = all_warnings(ledger, n)
        items = [visible(ledger["items"][k]) for k in sorted(ledger["items"])]
        items = [i for i in items if i is not None]
        on = config["channels"]
        return {"config": config, "items": items, "warnings": warns,
                "challenge": challenge.build(config, ledger, n),
                "tonight": tonight_mod.build(config, ledger, n),
                "projects": {k: p for k, p in (ledger.get("projects") or {}).items() if p.get("channel") in on},
                "stories": {k: {"title": s.get("title"), "channel": s.get("channel")}
                            for k, s in (ledger.get("stories") or {}).items() if s.get("channel") in on},
                "now": timeutil.to_iso(n), "last_sync": ledger.get("last_sync")}

    def find(ledger: dict, item_id: str) -> dict:
        item = ledger["items"].get(item_id)
        if not item:
            raise ApiError("That video is not in the ledger.", 404)
        return item

    def find_post(item: dict, platform: str) -> dict:
        post = (item.get("posts") or {}).get(platform)
        if not post:
            raise ApiError(f"That video has no {platform} post.", 404)
        return post

    def platform_cfg(item: dict, platform: str) -> dict:
        pf = (config["channels"].get(item.get("channel")) or {}).get("platforms", {}).get(platform)
        if pf is None:
            raise ApiError("That channel or platform is switched off in config.json.", 404)
        return pf

    def body() -> dict:
        data = request.get_json(silent=True)
        if data is None and request.data:
            raise ApiError("The request body must be JSON.")
        if data is not None and not isinstance(data, dict):
            raise ApiError("The request body must be a JSON object.")
        return data or {}

    def refresh_outputs(ledger: dict) -> None:
        """Rewrite CALENDAR.md. A failure here never fails the request."""
        try:
            n = now()
            export.write_calendar(config, ledger, challenge.build(config, ledger, n), all_warnings(ledger, n))
        except Exception as e:  # noqa: BLE001
            print(f"CALENDAR.md could not be written: {e}", file=sys.stderr)

    def after_post_change(ledger: dict, item: dict, platform: str, before: dict) -> str | None:
        """Write-back when the channel asks for it and the post's status or times changed."""
        post = item["posts"][platform]
        ig = post.get("instagram")
        if isinstance(ig, dict) and ig.get("auto") and post.get("status") != "scheduled":
            ig["auto"] = False  # leaving Scheduled by hand also cancels the Instagram auto-post
        changed = any(before.get(k) != post.get(k) for k in ("status", "at", "posted_at"))
        if not (changed and config["channels"][item["channel"]].get("write_back")):
            return None
        try:
            return writeback.apply(item, platform, config)
        except Exception as e:  # noqa: BLE001
            return f"The status.json file could not be updated ({e}). The change is saved in the app."

    def post_reply(item_id: str, platform: str, warning: str | None) -> dict:
        ledger = store.read()
        n = now()
        refresh_outputs(ledger)
        return {"item": ledger["items"][item_id], "warnings": all_warnings(ledger, n),
                "challenge": challenge.build(config, ledger, n), "write_back_warning": warning}

    # ---------- safety ----------
    @app.before_request
    def guard():
        host = (request.host or "").rsplit(":", 1)[0].strip("[]").lower()
        if host not in ("127.0.0.1", "localhost", "::1"):
            return jsonify({"error": "This app only answers on 127.0.0.1."}), 400
        if request.method not in ("GET", "HEAD", "OPTIONS"):
            origin = request.headers.get("Origin")
            if origin and request.host not in origin:
                return jsonify({"error": "Requests from other sites are not accepted."}), 400
        return None

    @app.errorhandler(ApiError)
    def api_error(e: ApiError):
        return jsonify({"error": e.message, **e.extra}), e.status

    @app.errorhandler(model.ModelError)
    def model_error(e):
        return jsonify({"error": str(e)}), 400

    @app.errorhandler(LedgerError)
    def ledger_error(e):
        return jsonify({"error": str(e)}), 500

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "That address does not exist."}), 404

    @app.errorhandler(405)
    def bad_method(e):
        return jsonify({"error": "That request type is not allowed here."}), 405

    def roots() -> list[str]:
        out = []
        for c in config["channels"].values():
            out.append(os.path.normcase(os.path.realpath(c["root"])))
            out += [os.path.normcase(os.path.realpath(x["dir"])) for x in c.get("extra_shelves") or []]
        return out

    def safe_path(item: dict, what: str) -> str:
        """Build a path from the ledger item and check it sits inside a configured root."""
        src = item.get("source") or {}
        base = src.get("dir")
        if not base:
            raise ApiError("That video has no folder recorded.", 404)
        rel = {"folder": None, "video": src.get("video"), "cover": src.get("cover"), "copy": src.get("copy_file")}.get(what, "?")
        if rel == "?":
            raise ApiError("'what' must be folder, video, cover or copy.")
        if what != "folder" and not rel:
            raise ApiError(f"That video has no {'upload.md or caption' if what == 'copy' else what} file.", 404)
        full = os.path.realpath(os.path.join(base, rel) if rel else base)
        norm = os.path.normcase(full)
        inside = False
        for root in roots():
            try:
                if os.path.commonpath([norm, root]) == root:
                    inside = True
            except ValueError:  # different drives
                continue
        if not inside:
            raise ApiError("That path is outside the folders this app is allowed to open.")
        if not os.path.exists(full):
            raise ApiError("That file or folder is not on disk any more.", 404)
        return full

    # ---------- routes ----------
    @app.get("/")
    def index():
        if (WEB_DIR / "index.html").exists():
            return send_from_directory(WEB_DIR, "index.html")
        return "Content OS is running. The web page has not been built yet.", 200

    @app.get("/api/state")
    def api_state():
        return jsonify(build_state(store.read()))

    def do_sync() -> dict:
        def fn(ledger):
            report = sync.run(config, ledger)
            ledger["last_sync"] = timeutil.to_iso(now())
            return report
        report = store.update(fn, by="sync")
        ledger = store.read()
        refresh_outputs(ledger)
        return {**report, "state": build_state(ledger)}

    @app.post("/api/sync")
    def api_sync():
        return jsonify(do_sync())

    def on_youtube(post: dict) -> bool:
        return bool((post.get("youtube") or {}).get("video_id"))

    def guard_schedule(item: dict, platform: str, post: dict, manual) -> None:
        """On a channel with Send to YouTube switched on, "Scheduled" means scheduled on YouTube. A plain tick is
        only allowed when the owner says they scheduled it in YouTube Studio (manual: true)."""
        if manual is not None and not isinstance(manual, bool):
            raise ApiError("'manual' must be true or false.")
        if platform != "youtube" or yt_mod.upload_cfg(config, item["channel"]) is None or manual:
            return
        if post["status"] in ("scheduled", "posted"):
            return
        has_video = on_youtube(post)
        if has_video and (post.get("youtube") or {}).get("publish_at"):
            return  # already on YouTube with a time: ticking only records it here
        st = yt.status()[item["channel"]]
        name = config["channels"][item["channel"]]["name"]
        raise ApiError(f"{name} schedules on YouTube from here, so Scheduled needs an upload. "
                       "Use Schedule on YouTube, or say you already scheduled it in YouTube Studio.", 400,
                       needs_upload=True, reschedule=has_video, connected=st["connected"],
                       channel_title=st["channel_title"])

    @app.patch("/api/items/<path:item_id>/posts/<platform>")
    def api_patch_post(item_id, platform):
        data = dict(body())
        manual = data.pop("manual", None)

        def fn(ledger):
            item = find(ledger, item_id)
            post = find_post(item, platform)
            before = dict(post)
            if data.get("status") == "scheduled":
                guard_schedule(item, platform, post, manual)
            model.apply_patch(post, data, platform_cfg(item, platform)["tz"], now())
            return after_post_change(ledger, item, platform, before)
        warning = store.update(fn, by="owner")
        return jsonify(post_reply(item_id, platform, warning))

    @app.post("/api/items/<path:item_id>/posts/<platform>/tick")
    def api_tick(item_id, platform):
        data = body()

        def fn(ledger):
            item = find(ledger, item_id)
            post = find_post(item, platform)
            before = dict(post)
            if not isinstance(data.get("on"), bool):
                raise ApiError("'on' must be true or false.")
            if data.get("box") == "scheduled" and data["on"]:
                guard_schedule(item, platform, post, data.get("manual"))
            try:
                model.tick(post, data.get("box"), data["on"], platform_cfg(item, platform)["tz"], now(), data.get("at"))
            except model.NeedsTime:
                free = timeutil.free_slots(config, ledger, item["channel"], platform, item["kind"], now(), 1)
                raise ApiError("Pick a time for this post first.", 400, needs_time=True,
                               suggested_at=free[0] if free else None) from None
            return after_post_change(ledger, item, platform, before)
        warning = store.update(fn, by="owner")
        return jsonify(post_reply(item_id, platform, warning))

    @app.post("/api/items/<path:item_id>/posts/<platform>/stats")
    def api_stats(item_id, platform):
        data = body()

        def fn(ledger):
            item = find(ledger, item_id)
            model.add_stats(find_post(item, platform), data, now())
            return item
        item = store.update(fn, by="owner")
        return jsonify({"item": item})

    @app.get("/api/items/<path:item_id>/copy")
    def api_copy(item_id):
        item = find(store.read(), item_id)
        platform = request.args.get("platform", "")
        find_post(item, platform)
        return jsonify(copytext.get_fields(item, platform))

    @app.post("/api/items/<path:item_id>/open")
    def api_open(item_id):
        what = body().get("what")
        item = find(store.read(), item_id)
        path = safe_path(item, what)
        target = os.path.normpath(path)
        opener(["explorer.exe", target] if what == "folder" else ["explorer.exe", "/select," + target])
        return jsonify({"ok": True})

    @app.patch("/api/items/<path:item_id>")
    def api_patch_item(item_id):
        data = body()
        if set(data) - {"notes"} or not isinstance(data.get("notes", ""), str):
            raise ApiError("Only 'notes' (text) can be changed on a video.")

        def fn(ledger):
            item = find(ledger, item_id)
            if "notes" in data:
                item["notes"] = data["notes"]
            return item
        return jsonify({"item": store.update(fn, by="owner")})

    # ---------- Phase 1: stories, tags, projects, numbers by age (read by the Phase 2/3 screens) ----------
    def ages_arg() -> list[float]:
        try:
            ages = [float(a) for a in (request.args.get("ages") or "24,72,168").split(",") if a.strip()]
        except ValueError:
            raise ApiError("'ages' must be hours, like 24,72,168.") from None
        if not ages or any(a <= 0 for a in ages):
            raise ApiError("'ages' must be hours above 0.")
        return ages

    def post_numbers(post: dict, ages: list[float]) -> dict:
        rows = post.get("stats") or []
        return {"status": post.get("status"), "posted_at": post.get("posted_at") or post.get("at"),
                "url": post.get("url"), "latest": rows[-1] if rows else None,
                "at": {f"{a:g}h": model.stats_at_age(post, a) for a in ages}}

    def cut_view(item: dict, ledger: dict, ages: list[float]) -> dict:
        ch = config["channels"][item["channel"]]
        proj = (ledger.get("projects") or {}).get(item.get("project") or "")
        return {"id": item["id"], "title": item.get("title"), "made": item.get("made"), "missing": item.get("missing"),
                "duration_s": item.get("duration_s"), "story_by": item.get("story_by"),
                "project": {"key": item["project"], "name": proj.get("name"), "stage": proj.get("stage")} if proj else None,
                "tags": projects_mod.tags_of(item),
                "posts": {p: post_numbers(v, ages) for p, v in (item.get("posts") or {}).items() if p in ch["platforms"]}}

    @app.get("/api/insights")
    def api_insights():
        """Insights for one channel: ?channel= (default: the first switched-on channel), ?age=24|72|168|latest
        (hours, default 72), ?platform= (one platform, default all), ?days= (posted in the last N days, default all)."""
        ch = request.args.get("channel") or next(iter(config["channels"]))
        if ch not in config["channels"]:
            raise ApiError(f"No switched-on channel called '{ch}'.", 404)
        raw = request.args.get("age") or "72"
        try:
            age = None if raw == "latest" else float(raw)
            days = int(request.args["days"]) if request.args.get("days") else None
        except ValueError:
            raise ApiError("'age' must be hours or 'latest', and 'days' a whole number.") from None
        if (age is not None and age <= 0) or (days is not None and days <= 0):
            raise ApiError("'age' and 'days' must be above 0.")
        pf = request.args.get("platform") or None
        if pf and pf not in config["channels"][ch]["platforms"]:
            raise ApiError(f"'{ch}' has no switched-on platform '{pf}'.", 404)
        return jsonify(insights_mod.build(config, store.read(), now(), ch, age, pf, days))

    # ---------- Telegram: send a day's reels to the owner's phone ----------
    IG_PFS = ("instagram", "instagram_trial")

    def tg_error(fn):
        try:
            return fn()
        except tg_mod.TelegramError as e:
            raise ApiError(str(e)) from None

    def phone_day(ledger: dict, day: str) -> dict:
        """Every filled Instagram slot of that day (main + trials), in time order, as Telegram entries."""
        c = challenge.build(config, ledger, now())
        d = next((x for x in c["days"] if x["date"] == day), None)
        if not d:
            raise ApiError("Pick a day inside the 100-day plan.")
        rows = []
        for t in d["targets"]:
            if t["platform"] not in IG_PFS:
                continue
            rows += [(s["at"], t, s.get("item_id"), True) for s in t["slots"]]
            rows += [(s["at"], t, s.get("item_id"), False) for s in t.get("extra") or []]
        rows.sort(key=lambda r: timeutil.parse_dt(r[0]))
        entries, problems, empty, trial_n = [], [], 0, 0
        for at, t, iid, is_slot in rows:
            p = t["platform"]
            if p == "instagram_trial":
                trial_n += 1
            label = f"Trial {trial_n}" if p == "instagram_trial" else "Main reel"
            item = ledger["items"].get(iid) if iid else None
            post = ((item or {}).get("posts") or {}).get(p)
            if not item or not post:
                empty += 1 if is_slot else 0
                continue
            if post.get("status") == "posted":
                continue
            tz = config["channels"][item["channel"]]["platforms"][p]["tz"]
            e = {"item_id": item["id"], "platform": p, "label": label, "title": item.get("title") or item["id"],
                 "time": timeutil.convert(timeutil.parse_dt(at), tz).strftime("%I:%M %p").lstrip("0"), "at": at,
                 "armed": post.get("status") == "scheduled" and bool((post.get("instagram") or {}).get("auto")),
                 "video": None, "caption": None, "note": None}
            trial_out = ((item["posts"].get("instagram_trial") or {}).get("status") == "posted")
            if p == "instagram" and trial_out:
                e["note"] = ("Main reel: this already went out as a trial. Open it in Instagram and use Share to "
                             "profile. Don't upload it again.")
            else:
                e["note"] = ("Post this one as a Trial reel." if p == "instagram_trial"
                             else "Post as a normal reel: this is today's main.")
                try:
                    e["video"] = igpublish.find_video(item)
                    e["caption"] = igpublish.build_caption(item)
                except igpublish.IGPublishError as err:
                    problems.append(f"{label} ({e['title']}): {err}")
            entries.append(e)
        title = datetime.strptime(day, "%Y-%m-%d").strftime("%a %d %b").replace(" 0", " ")
        return {"date": day, "title": title, "entries": entries, "problems": problems, "empty": empty}

    def phone_view(pd: dict) -> dict:
        out = dict(pd)
        out["entries"] = [dict({k: v for k, v in e.items() if k not in ("video", "caption")},
                               has_video=e["video"] is not None,
                               size_mb=round(e["video"].stat().st_size / 2**20, 1) if e["video"] else None)
                          for e in pd["entries"]]
        out["armed"] = sum(1 for e in pd["entries"] if e["armed"])
        return out

    @app.get("/api/telegram/status")
    def api_tg_status():
        return jsonify({**tg.status(), "job": tg.job()})

    @app.post("/api/telegram/token")
    def api_tg_token():
        token = body().get("token")
        if not isinstance(token, str):
            raise ApiError("Send the bot token as 'token'.")
        return jsonify(tg_error(lambda: tg.set_token(token)))

    @app.post("/api/telegram/link")
    def api_tg_link():
        return jsonify(tg_error(tg.link))

    @app.post("/api/telegram/disconnect")
    def api_tg_disconnect():
        tg.disconnect()
        return jsonify(tg.status())

    @app.get("/api/telegram/day")
    def api_tg_day():
        day = request.args.get("date") or ""
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", day):
            raise ApiError("'date' must look like 2026-12-01.")
        return jsonify({**phone_view(phone_day(store.read(), day)), "status": tg.status(), "job": tg.job()})

    @app.post("/api/telegram/send")
    def api_tg_send():
        data = body()
        day = data.get("date")
        if not isinstance(day, str) or not re.match(r"^\d{4}-\d{2}-\d{2}$", day):
            raise ApiError("'date' must look like 2026-12-01.")
        pd = phone_day(store.read(), day)
        if not pd["entries"]:
            raise ApiError("No reel is planned for that day yet.")
        if pd["problems"]:
            raise ApiError("Fix these first: " + " ".join(pd["problems"]))
        if data.get("cancel_auto"):
            for e in pd["entries"]:
                if e["armed"]:
                    try:
                        ig_pub.disarm(e["item_id"], e["platform"])
                    except igpublish.IGPublishError as err:
                        raise ApiError(f"{e['label']}: {err}") from None
        job = tg_error(lambda: tg.start(day, pd["title"], pd["entries"], now()))
        return jsonify({"job": job, "state": build_state(store.read())})

    @app.get("/api/telegram/job")
    def api_tg_job():
        return jsonify({"job": tg.job(), "sent": tg.sent()})

    @app.get("/api/stories")
    def api_stories():
        """Stories with their cuts, posts and numbers at the asked ages (default 24, 72, 168 h). ?channel= filters."""
        ledger, ages = store.read(), ages_arg()
        want = request.args.get("channel")
        out = []
        for sid, s in (ledger.get("stories") or {}).items():
            if s.get("channel") not in config["channels"] or (want and s.get("channel") != want):
                continue
            cuts = [ledger["items"][i] for i in s.get("cuts") or [] if i in ledger["items"]]
            out.append({"id": sid, "title": s.get("title"), "channel": s.get("channel"), "made": s.get("made"),
                        "cuts": [cut_view(c, ledger, ages) for c in cuts]})
        out.sort(key=lambda s: (s["made"] or "", s["id"]), reverse=True)
        return jsonify({"stories": out, "ages": [f"{a:g}h" for a in ages]})

    @app.post("/api/items/<path:item_id>/story")
    def api_set_story(item_id):
        data = body()
        to, title = data.get("to"), data.get("title")
        if not isinstance(to, str) or not to or (title is not None and not isinstance(title, str)):
            raise ApiError("Send 'to': another video's id, a story id, \"new\" or \"auto\" (and optionally a 'title').")

        def fn(ledger):
            try:
                sid = stories_mod.set_story(ledger, item_id, to, title)
            except stories_mod.StoryError as e:
                raise ApiError(str(e)) from None
            return {"story": sid, "cuts": ledger["stories"][sid]["cuts"], "title": ledger["stories"][sid]["title"]}
        return jsonify(store.update(fn, by="owner"))

    @app.post("/api/items/<path:item_id>/tags")
    def api_set_tags(item_id):
        """The owner's tag edits: {"hook_type": "verdict", "series": null, ...}; null removes the tag (or the edit)."""
        data = body()
        bad = [k for k in data if k not in projects_mod.TAG_KEYS]
        if bad or any(v is not None and not isinstance(v, str) for v in data.values()):
            raise ApiError(f"Tags are text (or null) and one of: {', '.join(projects_mod.TAG_KEYS)}.")

        def fn(ledger):
            item = find(ledger, item_id)
            edits = item.setdefault("tag_edits", {})
            for k, v in data.items():
                if v is None and k not in (item.get("tags") or {}):
                    edits.pop(k, None)  # nothing from the files to hide: just drop the edit
                else:
                    edits[k] = v.strip() if isinstance(v, str) else None
            return {"tags": projects_mod.tags_of(item), "tag_edits": edits}
        return jsonify(store.update(fn, by="owner"))

    @app.get("/api/items/<path:item_id>/numbers")
    def api_numbers(item_id):
        item = find(store.read(), item_id)
        platform = request.args.get("platform", "")
        return jsonify(post_numbers(find_post(item, platform), ages_arg()))

    @app.get("/api/projects")
    def api_projects():
        want = request.args.get("channel")
        rows = [dict(p, key=k) for k, p in (store.read().get("projects") or {}).items()
                if p.get("channel") in config["channels"] and (not want or p.get("channel") == want)]
        rows.sort(key=lambda p: p.get("mtime") or 0, reverse=True)
        return jsonify({"projects": rows, "stages": list(projects_mod.STAGES)})

    @app.post("/api/projects/<path:key>")
    def api_set_project(key):
        data = body()
        if set(data) != {"experiment"} or not isinstance(data["experiment"], bool):
            raise ApiError("Only 'experiment' (true or false) can be set on a project.")

        def fn(ledger):
            p = (ledger.get("projects") or {}).get(key)
            if not p:
                raise ApiError("That project is not known. Press Sync first.", 404)
            p["experiment"] = data["experiment"]
            return dict(p, key=key)
        return jsonify(store.update(fn, by="owner"))

    @app.get("/media/<path:item_id>/<which>")
    def media(item_id, which):
        if which == "poster":
            return poster(find(store.read(), item_id))
        if which not in ("cover", "video"):
            raise ApiError("That address does not exist.", 404)
        path = safe_path(find(store.read(), item_id), which)
        return send_file(path, conditional=True)

    def poster(item: dict):
        """The cover; else a frame from the video (cached under data/cache/posters); else the channel's placeholder.
        Paths go through safe_path, so nothing outside the configured roots is read or handed to ffmpeg."""
        src = item.get("source") or {}
        wide = item.get("kind") == "long"
        if not item.get("missing"):
            if src.get("cover"):
                try:
                    cover = safe_path(item, "cover")
                except ApiError:
                    cover = None
                if cover:
                    small = posters.small_cover(cover, wide=wide)
                    r = send_file(str(small), mimetype="image/jpeg", conditional=True) if small else send_file(cover, conditional=True)
                    r.headers["Cache-Control"] = "private, max-age=86400"
                    return r
            if src.get("video"):
                try:
                    video = safe_path(item, "video")
                except ApiError:
                    video = None
                if video:
                    frame = posters.frame(video, item.get("duration_s"), wide=wide)
                    if frame:
                        r = send_file(str(frame), mimetype="image/jpeg", conditional=True)
                        r.headers["Cache-Control"] = "private, max-age=86400"
                        return r
        svg = posters_mod.placeholder_svg(item.get("channel", ""), item.get("title", ""), wide=wide)
        return Response(svg, mimetype="image/svg+xml", headers={"Cache-Control": "no-store"})

    @app.get("/api/slots")
    def api_slots():
        try:
            start = date.fromisoformat(request.args.get("from", ""))
            days = int(request.args.get("days", 7))
        except ValueError:
            raise ApiError("Use ?from=YYYY-MM-DD&days=N.") from None
        if not 1 <= days <= 400:
            raise ApiError("'days' must be between 1 and 400.")
        return jsonify({"slots": timeutil.slots_in_range(config, store.read(), start, days)})

    @app.get("/api/free-slots")
    def api_free_slots():
        ledger = store.read()
        item = find(ledger, request.args.get("item", ""))
        platform = request.args.get("platform", "")
        find_post(item, platform)
        try:
            count = int(request.args.get("count", 12))
        except ValueError:
            raise ApiError("'count' must be a number.") from None
        count = max(1, min(count, 100))
        return jsonify({"slots": timeutil.free_slots(config, ledger, item["channel"], platform, item["kind"], now(), count)})

    @app.get("/api/challenge")
    def api_challenge():
        return jsonify(challenge.build(config, store.read(), now()))

    # ---------- YouTube (official Data API; secrets never leave the server) ----------
    MIN_LEAD = timedelta(minutes=15)

    def yt_error_page(message: str, status: int = 400):
        return Response(yt_mod.page(message, ok=False), status=status, mimetype="text/html")

    @app.get("/api/youtube/status")
    def api_youtube_status():
        return jsonify({"channels": yt.status()})

    @app.get("/api/youtube/connect")
    def api_youtube_connect():
        channel = request.args.get("channel", "")
        host_port = (request.host or "").rsplit(":", 1)
        port = host_port[1] if len(host_port) == 2 and host_port[1].isdigit() else str(config["port"])
        try:
            url = yt.auth_url(channel, f"http://{HOST}:{port}/api/youtube/callback")
        except yt_mod.YouTubeError as e:
            return yt_error_page(str(e))
        return redirect(url)

    @app.get("/api/youtube/callback")
    def api_youtube_callback():
        if request.args.get("error"):
            return yt_error_page("YouTube was not connected: access was not granted. Press Connect YouTube to try again.")
        try:
            channel, title = yt.complete_auth(request.args.get("state"), request.args.get("code"))
        except yt_mod.YouTubeError as e:
            return yt_error_page(str(e))
        name = config["channels"][channel]["name"]
        return Response(yt_mod.page(f"Connected {name} to YouTube channel '{title}'. You can close this tab."),
                        mimetype="text/html")

    @app.post("/api/youtube/disconnect")
    def api_youtube_disconnect():
        channel = body().get("channel")
        if not isinstance(channel, str) or channel not in config["channels"]:
            raise ApiError("'channel' must be one of the channels in the config.")
        try:
            yt.disconnect(channel)
        except yt_mod.YouTubeError as e:
            raise ApiError(str(e)) from None
        return jsonify({"channels": yt.status()})

    def finish_upload(item_id: str, at_iso: str, result: dict) -> None:
        """The video is on YouTube: record it, tick Scheduled, write back, refresh CALENDAR.md."""
        holder: dict = {}

        def fn(ledger):
            item = find(ledger, item_id)
            post = find_post(item, "youtube")
            before = dict(post)
            video_id = result["video_id"]
            post["youtube"] = {"video_id": video_id, "uploaded_at": timeutil.to_iso(now()),
                               "publish_at": result["publish_at"], "channel_title": result["channel_title"]}
            post["url"] = f"https://youtu.be/{video_id}"
            model.tick(post, "scheduled", True, platform_cfg(item, "youtube")["tz"], now(), at_iso)
            holder["warning"] = after_post_change(ledger, item, "youtube", before)
        store.update(fn, by="owner")
        yt.note(item_id, write_back_warning=holder.get("warning"))
        refresh_outputs(store.read())

    def send_checks(item: dict, post: dict, data: dict) -> dict:
        """Every refusal for a send. Returns what the upload needs."""
        channel = item["channel"]
        ycfg = yt_mod.upload_cfg(config, channel)
        name = config["channels"][channel]["name"]
        if ycfg is None:
            raise ApiError(f"Sending to YouTube is not turned on for {name}.")
        st = yt.status()[channel]
        if not st["has_client_secret"]:
            raise ApiError("The Google client secret file is missing. Save it as data/youtube/client_secret.json first.")
        if st["needs_reconnect"]:
            raise ApiError(f"The YouTube sign-in for {name} has expired. Press Connect YouTube to sign in again.")
        if not st["connected"]:
            raise ApiError(f"{name} is not connected to YouTube yet. Press Connect YouTube first.")
        confirm = data.get("confirm_channel_title")
        if not isinstance(confirm, str) or confirm.strip() != (st["channel_title"] or "").strip():
            raise ApiError(f"The channel name does not match. {name} is connected to '{st['channel_title']}'. Nothing was uploaded.")
        force = data.get("force", False)
        if not isinstance(force, bool):
            raise ApiError("'force' must be true or false.")
        if not post.get("at"):
            free = timeutil.free_slots(config, store.read(), channel, "youtube", item["kind"], now(), 1)
            raise ApiError("Pick a time for this post first.", 400, needs_time=True, suggested_at=free[0] if free else None)
        if timeutil.parse_dt(post["at"]) < now() + MIN_LEAD:
            raise ApiError("The planned time is less than 15 minutes away. YouTube needs a later time to schedule. Pick a later time first.")
        if post["status"] == "skipped":
            raise ApiError("This post is marked as skipped. Unskip it first.")
        if not force and (post["status"] in ("scheduled", "posted") or (post.get("youtube") or {}).get("video_id")):
            raise ApiError("This post is already scheduled, posted or uploaded to YouTube. Use Upload again if you really want a second copy.")
        if item.get("missing"):
            raise ApiError("This video's folder was not found, so it cannot be uploaded.")
        try:
            video = safe_path(item, "video")
        except ApiError as e:
            raise ApiError(e.message) from None  # a missing file is a 400 here, not a 404
        cover = None  # covers are never uploaded unless the channel's set_thumbnail flag is switched on
        if ycfg["set_thumbnail"] and item["kind"] == "long" and (item.get("source") or {}).get("cover"):
            try:
                cover = safe_path(item, "cover")
            except ApiError:
                cover = None  # no cover: no custom thumbnail, the upload goes on
        try:
            meta = yt_mod.build_metadata(item, ycfg, post["at"])
        except yt_mod.YouTubeError as e:
            raise ApiError(str(e)) from None
        if yt.is_busy():
            raise ApiError("Another upload is running. Wait for it to finish.")
        return {"channel": channel, "video": video, "cover": cover, "meta": meta, "at": post["at"]}

    @app.post("/api/items/<path:item_id>/posts/youtube/send")
    def api_youtube_send(item_id):
        data = body()
        item = find(store.read(), item_id)
        post = find_post(item, "youtube")
        job = send_checks(item, post, data)

        def on_done(result):
            finish_upload(item_id, job["at"], result)
        try:
            progress = yt.start_upload(channel=job["channel"], item_id=item_id, video_path=job["video"],
                                       cover_path=job["cover"], metadata=job["meta"], on_done=on_done)
        except yt_mod.YouTubeError as e:
            raise ApiError(str(e)) from None
        return jsonify({"progress": progress})

    @app.get("/api/items/<path:item_id>/posts/youtube/send")
    def api_youtube_progress(item_id):
        find(store.read(), item_id)
        return jsonify({"progress": yt.get_progress(item_id)})

    # ---------- preview, move, unschedule, check ----------
    def utc_or_none(at):
        return yt_mod.to_utc_z(at) if at else None

    @app.get("/api/items/<path:item_id>/posts/youtube/preview")
    def api_youtube_preview(item_id):
        """What the upload would send, built by the same function the upload uses. Never any secret."""
        item = find(store.read(), item_id)
        post = find_post(item, "youtube")
        ycfg = yt_mod.upload_cfg(config, item["channel"])
        if ycfg is None:
            raise ApiError(f"Sending to YouTube is not turned on for {config['channels'][item['channel']]['name']}.")
        st = yt.status()[item["channel"]]
        n = now()
        problems = []
        title = description = ""
        try:
            meta = yt_mod.build_metadata(item, ycfg, post.get("at") or timeutil.to_iso(n + timedelta(days=1)))
            title, description = meta["snippet"]["title"], meta["snippet"]["description"]
        except yt_mod.YouTubeError as e:
            problems.append({"code": "no_title", "message": str(e)})
        at = post.get("at")
        if not at:
            problems.append({"code": "no_time", "message": "This post has no time yet. Pick a time first."})
        elif timeutil.parse_dt(at) < n:
            problems.append({"code": "past", "message": "That time has already passed. Pick a later time."})
        elif timeutil.parse_dt(at) < n + MIN_LEAD:
            problems.append({"code": "too_soon", "message": "That time is less than 15 minutes away. YouTube needs a later time to schedule."})
        if post["status"] == "skipped":
            problems.append({"code": "skipped", "message": "This post is marked as skipped. Unskip it first."})
        if item.get("missing"):
            problems.append({"code": "no_video", "message": "This video's folder was not found, so it cannot be uploaded."})
        else:
            try:
                safe_path(item, "video")
            except ApiError:
                problems.append({"code": "no_video", "message": "This video's file is not on disk, so it cannot be uploaded."})
        return jsonify({"channel_title": st["channel_title"] if st["connected"] else None, "connected": st["connected"],
                        "can_update": st["can_update"], "title": title, "description": description, "at": at,
                        "publish_at": utc_or_none(at), "on_youtube": on_youtube(post),
                        "video_id": (post.get("youtube") or {}).get("video_id"),
                        "cover_uploaded": False, "problems": problems,
                        "can_send": bool(st["connected"] and not problems)})

    def move_checks(item: dict, post: dict):
        channel = item["channel"]
        if yt_mod.upload_cfg(config, channel) is None:
            raise ApiError(f"Sending to YouTube is not turned on for {config['channels'][channel]['name']}.")
        video_id = (post.get("youtube") or {}).get("video_id")
        if not video_id:
            raise ApiError("This post has no video on YouTube.")
        if post["status"] == "posted":
            raise ApiError("This video is already live on YouTube, so its time cannot be changed here.")
        st = yt.status()[channel]
        if not st["connected"]:
            raise ApiError(f"{config['channels'][channel]['name']} is not connected to YouTube. Press Connect YouTube first.")
        if not st["can_update"]:
            raise ApiError(yt_mod.RECONNECT_MSG, 400, needs_scope=True)
        return channel, video_id

    def youtube_call(fn):
        try:
            return fn()
        except yt_mod.YouTubeError as e:
            raise ApiError(str(e), 400, needs_scope=str(e) == yt_mod.RECONNECT_MSG) from None

    @app.post("/api/items/<path:item_id>/posts/youtube/move")
    def api_youtube_move(item_id):
        """Change the publish time of a video that is already on YouTube, then the time here.
        With schedule: true the post also becomes scheduled (used after the owner made the video plain Private)."""
        data = body()
        item = find(store.read(), item_id)
        post = find_post(item, "youtube")
        channel, video_id = move_checks(item, post)
        at = data.get("at")
        if not isinstance(at, str):
            raise ApiError("'at' must be a time like 2026-11-16T18:30:00+05:30.")
        try:
            at_dt = timeutil.parse_dt(at)
        except ValueError:
            raise ApiError("'at' must be a time with an offset, like 2026-11-16T18:30:00+05:30.") from None
        if at_dt < now() + MIN_LEAD:
            raise ApiError("That time is less than 15 minutes away (or in the past). YouTube needs a later time to schedule.")
        utc = yt_mod.to_utc_z(at)
        youtube_call(lambda: yt.update_status(channel, video_id, utc))
        holder: dict = {}

        def fn(ledger):
            it = find(ledger, item_id)
            p = find_post(it, "youtube")
            before = dict(p)
            tz = platform_cfg(it, "youtube")["tz"]
            if p["status"] == "scheduled" or data.get("schedule") is True:
                model.tick(p, "scheduled", True, tz, now(), at)
            else:
                model.apply_patch(p, {"at": at}, tz, now())
            p["youtube"] = dict(p.get("youtube") or {}, video_id=video_id, publish_at=utc)
            holder["warning"] = after_post_change(ledger, it, "youtube", before)
        store.update(fn, by="owner")
        return jsonify(post_reply(item_id, "youtube", holder.get("warning")))

    @app.post("/api/items/<path:item_id>/posts/youtube/unschedule")
    def api_youtube_unschedule(item_id):
        """Make the video plain Private on YouTube (no publish time), then remove the schedule here."""
        item = find(store.read(), item_id)
        post = find_post(item, "youtube")
        channel, video_id = move_checks(item, post)
        youtube_call(lambda: yt.update_status(channel, video_id, None))
        holder: dict = {}

        def fn(ledger):
            it = find(ledger, item_id)
            p = find_post(it, "youtube")
            before = dict(p)
            model.tick(p, "scheduled", False, platform_cfg(it, "youtube")["tz"], now())
            p["youtube"] = dict(p.get("youtube") or {}, video_id=video_id, publish_at=None)
            holder["warning"] = after_post_change(ledger, it, "youtube", before)
        store.update(fn, by="owner")
        return jsonify(post_reply(item_id, "youtube", holder.get("warning")))

    check_lock = threading.Lock()

    def do_check(only: str | None = None) -> dict:
        """Check YouTube: read every connected channel and make the ledger agree with it."""
        if not check_lock.acquire(blocking=False):
            raise ApiError("A YouTube check is already running.")
        try:
            st = yt.status()
            chans = [c for c, v in st.items() if v["enabled"] and v["connected"] and (only is None or c == only)]
            if not chans:
                raise ApiError("No YouTube channel is connected yet. Press Connect YouTube first.")
            total = {"matched": 0, "updated": 0, "warnings": 0}
            wb_warnings: list[str] = []
            for c in chans:
                videos = youtube_call(lambda c=c: yt.list_videos(c))

                def fn(ledger, c=c):
                    res = reconcile.apply(config, ledger, c, videos, now())
                    for iid, before in res["changes"]:
                        w = after_post_change(ledger, ledger["items"][iid], "youtube", before)
                        if w:
                            wb_warnings.append(w)
                    return res
                res = store.update(fn, by="youtube")
                rec_warnings[c] = res["warnings"]
                total["matched"] += res["matched"]
                total["updated"] += res["updated"]
                total["warnings"] += len(res["warnings"])
            ledger = store.read()
            refresh_outputs(ledger)
            return {"summary": total, "write_back_warnings": wb_warnings, "state": build_state(ledger)}
        finally:
            check_lock.release()

    def check_quietly() -> None:
        """At server start: a failure is only logged."""
        try:
            r = do_check()
            print(f"YouTube check: {r['summary']['matched']} matched, {r['summary']['updated']} updated, "
                  f"{r['summary']['warnings']} warnings.")
        except ApiError as e:
            print(f"YouTube check skipped: {e.message}", file=sys.stderr)
        except Exception as e:  # noqa: BLE001
            print(f"YouTube check failed: {e}", file=sys.stderr)

    @app.post("/api/youtube/check")
    def api_youtube_check():
        channel = body().get("channel")
        if channel is not None and (not isinstance(channel, str) or channel not in config["channels"]):
            raise ApiError("'channel' must be one of the channels in the config.")
        return jsonify(do_check(channel))

    # ---------- YouTube numbers (read-only, at most twice a day) ----------
    @app.get("/api/stats/status")
    def api_stats_status():
        return jsonify({**stats_runner.status(), "instagram": ig_runner.status()})

    @app.post("/api/stats/refresh")
    def api_stats_refresh():
        r = stats_runner.run()
        ig = ig_runner.run(manual=True) if ig_runner.channels() else None
        out = {**r, "status": {**stats_runner.status(), "instagram": ig_runner.status()}}
        if ig is not None:
            out["instagram"] = ig
        if r.get("ran") or (ig or {}).get("ran"):
            out["state"] = build_state(store.read())
        return jsonify(out)

    @app.get("/api/instagram/unmatched")
    def api_ig_unmatched():
        return jsonify({"media": ig_runner.unmatched()})

    # ---------- posting to Instagram (IG-B) ----------
    def ig_job(item_id: str, platform: str):
        if platform not in igpublish.PLATFORMS:
            raise ApiError("Only Instagram posts can be sent to Instagram.", 404)
        item = find(store.read(), item_id)
        find_post(item, platform)
        if not ig_pub.enabled(item["channel"]):
            raise ApiError(f"Posting to Instagram is not turned on for {config['channels'][item['channel']]['name']}.")
        safe_path(item, "folder")  # the folder must sit inside a configured root
        return item

    def ig_confirm(item: dict, data: dict) -> None:
        try:
            name = ig_pub.username(item["channel"])
        except igpublish.IGPublishError as e:
            raise ApiError(str(e)) from None
        got = data.get("confirm_username")
        if not isinstance(got, str) or got.strip().lstrip("@") != name:
            raise ApiError(f"The account name does not match (@{name}). Nothing was posted.")

    def ig_reply(item_id: str, platform: str) -> dict:
        r = post_reply(item_id, platform, None)
        r["progress"] = ig_pub.get_progress(item_id, platform)
        return r

    @app.get("/api/instagram/publish/status")
    def api_ig_publish_status():
        return jsonify({"channels": {c: {"enabled": True, "connected": bool(ig_runner.token(c))}
                                     for c in ig_pub.channels()}, "busy": ig_pub.is_busy()})

    @app.get("/api/items/<path:item_id>/posts/<platform>/instagram/preview")
    def api_ig_preview(item_id, platform):
        item = ig_job(item_id, platform)
        post = item["posts"][platform]
        out = {"platform": platform, "trial": platform == igpublish.TRIAL, "at": post.get("at"),
               "username": None, "quota_used": None, "quota_total": None, "caption": None, "file": None,
               "size_mb": None, "thumb_offset_ms": igpublish.thumb_offset_ms(item),
               "problems": ig_pub.problems(item, platform), "slot_problem": None}
        try:
            out["caption"] = igpublish.build_caption(item)
        except igpublish.IGPublishError:
            pass
        try:
            v = igpublish.find_video(item)
            out["file"], out["size_mb"] = v.name, round(v.stat().st_size / 1e6, 1)
        except igpublish.IGPublishError:
            pass
        if post.get("at"):
            r = ig_pub._rule_problem(store.read(), item, platform, timeutil.parse_dt(post["at"]))
            out["slot_problem"] = r
        try:
            out["username"] = ig_pub.username(item["channel"])
            out["quota_used"], out["quota_total"] = ig_pub.quota(item["channel"])
        except igpublish.IGPublishError as e:
            out["problems"].append(str(e))
        return jsonify(out)

    @app.post("/api/items/<path:item_id>/posts/<platform>/instagram/publish")
    def api_ig_publish(item_id, platform):
        data = body()
        item = ig_job(item_id, platform)
        probs = ig_pub.problems(item, platform, now())
        if probs:
            raise ApiError(probs[0])
        ig_confirm(item, data)
        try:
            ig_pub.start(item_id, platform, None)
        except igpublish.IGPublishError as e:
            raise ApiError(str(e)) from None
        return jsonify({"progress": ig_pub.get_progress(item_id, platform)})

    @app.get("/api/items/<path:item_id>/posts/<platform>/instagram/publish")
    def api_ig_progress(item_id, platform):
        find(store.read(), item_id)
        return jsonify({"progress": ig_pub.get_progress(item_id, platform)})

    @app.post("/api/items/<path:item_id>/posts/<platform>/instagram/schedule")
    def api_ig_schedule(item_id, platform):
        data = body()
        item = ig_job(item_id, platform)
        at = data.get("at")
        if at is not None and not isinstance(at, str):
            raise ApiError("'at' must be a time.")
        ig_confirm(item, data)
        try:
            ig_pub.arm(item_id, platform, at)
        except (igpublish.IGPublishError, model.ModelError) as e:
            raise ApiError(str(e)) from None
        return jsonify(ig_reply(item_id, platform))

    @app.post("/api/items/<path:item_id>/posts/<platform>/instagram/unschedule")
    def api_ig_unschedule(item_id, platform):
        ig_job(item_id, platform)
        try:
            ig_pub.disarm(item_id, platform)
        except igpublish.IGPublishError as e:
            raise ApiError(str(e)) from None
        return jsonify(ig_reply(item_id, platform))

    @app.post("/api/items/<path:item_id>/posts/<platform>/instagram/clear-check")
    def api_ig_clear_check(item_id, platform):
        ig_job(item_id, platform)
        try:
            ig_pub.clear_check(item_id, platform)
        except igpublish.IGPublishError as e:
            raise ApiError(str(e)) from None
        return jsonify(ig_reply(item_id, platform))

    app.do_sync = do_sync  # used at start-up
    app.stats_runner = stats_runner
    app.ig_runner = ig_runner
    app.ig_publisher = ig_pub
    app.check_youtube = do_check
    app.check_youtube_quietly = check_quietly
    return app


def main() -> None:
    try:
        config = load_config()
        store = Store()
        store.read()
    except (ConfigError, LedgerError) as e:
        print(f"Cannot start: {e}")
        sys.exit(1)
    app = create_app(config, store)
    try:
        report = app.do_sync()
        print(f"Sync: {len(report['added'])} added, {len(report['changed'])} changed, "
              f"{len(report['missing'])} missing, {len(report['skipped'])} skipped.")
    except Exception as e:  # noqa: BLE001
        print(f"Sync failed: {e}")
    def background():
        app.check_youtube_quietly()
        # YouTube numbers: at start when allowed, then an hourly check (at most 8 runs a day, 3 h apart).
        app.stats_runner.loop()
    threading.Thread(target=background, daemon=True, name="youtube-check").start()
    # Instagram numbers: 2 a day, 6 h apart, read-only.
    threading.Thread(target=app.ig_runner.loop, daemon=True, name="instagram-stats").start()
    # Instagram posting: armed posts go out at their slot while this server runs (missed slots are never posted late).
    if app.ig_publisher.channels():
        threading.Thread(target=app.ig_publisher.loop, daemon=True, name="instagram-publish").start()
    port = config["port"]
    print(f"Content OS: http://{HOST}:{port}")
    try:
        app.run(host=HOST, port=port, debug=False, threaded=True)
    except OSError:
        print(f"Port {port} is already in use. Close the other Content OS window, or change 'port' in config.json.")
        sys.exit(1)


if __name__ == "__main__":
    main()
