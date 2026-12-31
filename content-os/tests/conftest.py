import copy
import sys
from datetime import datetime
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import model, timeutil  # noqa: E402
from app.store import Store, load_config  # noqa: E402

REAL_CONFIG = Path(__file__).resolve().parent.parent / "config.json"
IST = timeutil.zone("Asia/Kolkata")
NOW = datetime(2026, 11, 15, 10, 0, tzinfo=IST)  # Sun 15 Nov 2026, 10:00 IST


@pytest.fixture
def roots(tmp_path):
    fs = tmp_path / "studio"
    nw = tmp_path / "ytvideos"
    fs.mkdir()
    nw.mkdir()
    return {"felt-sense": fs, "next-word": nw}


@pytest.fixture
def cfg(roots):
    c = copy.deepcopy(load_config(REAL_CONFIG))
    for k, p in roots.items():
        c["channels"][k]["root"] = str(p)
    # Tests never read the owner's real engine folders through extra_shelves.
    for ch in c["channels"].values():
        ch.pop("extra_shelves", None)
    # Tests do not depend on which channels the owner has switched on in config.json.
    for ch in c["channels"].values():
        yt = ch["platforms"].get("youtube")
        if yt is not None and "youtube_upload" in yt:
            yt["youtube_upload"]["enabled"] = True
    # Tests were written for the original Felt Sense Instagram schedule (09:00 + 18:00, 2 a day). The owner's
    # live schedule (Reel Lab, 2026-11-27: one 19:30 main + three trial slots) must not break them.
    fs = c["channels"]["felt-sense"]["platforms"]
    fs["instagram"].update(label="Instagram", slots={"reel": {"times": ["09:00", "18:00"]}}, max_per_day=2, min_gap_hours=4)
    fs.pop("instagram_trial", None)
    # Tests keep the original Next Word schedule (Shorts 11:00 + 17:00, long on Tue/Fri); the owner changes the live one.
    nw = c["channels"]["next-word"]["platforms"]["youtube"]["slots"]
    nw["short"]["times"] = ["11:00", "17:00"]
    nw["long"]["weekdays"] = ["Tue", "Fri"]
    # The owner switched Felt Sense YouTube Shorts off and made trials + Next Word bonus targets (2026-11-30).
    # Tests keep the original shape: Felt Sense YouTube on, every target required.
    fs_ch = c["channels"]["felt-sense"]
    if "youtube" in fs_ch.get("inactive_platforms", {}):
        yt = fs_ch["inactive_platforms"].pop("youtube")
        yt.pop("active", None)
        yt.setdefault("youtube_upload", {})["enabled"] = True
        fs_ch["platforms"]["youtube"] = yt
    targets = [{k: v for k, v in t.items() if k != "bonus"} for t in c["challenge"]["targets"]
               if not (t["channel"] == "felt-sense" and t["platform"].startswith("instagram")
                       and t["from"] != "2026-11-13")]
    if not any(t["channel"] == "felt-sense" and t["platform"] == "youtube" for t in targets):
        targets.append({"channel": "felt-sense", "platform": "youtube", "kind": "reel", "per_day": 2, "from": "2026-11-16"})
    c["challenge"]["targets"] = targets
    return c


@pytest.fixture
def store(tmp_path):
    return Store(tmp_path / "data")


def dt(s):
    return timeutil.parse_dt(s)


def make_item(ledger, channel, kind, name, status="ready", at=None, video=True, cover=True,
              title=None, shelf=None, platforms=None, confirmed=True, posted_at=None, missing=False, src_dir=None):
    """status: one status string for every post, or {platform: (status, at)}."""
    prefix = "fs" if channel == "felt-sense" else "nw"
    iid = f"{prefix}:{name}"
    platforms = platforms or (["instagram", "youtube"] if channel == "felt-sense" else ["youtube"])
    it = model.new_item(iid, channel, kind, title or name, platforms)
    it["shelf"] = shelf
    it["missing"] = missing
    it["source"] = {"dir": src_dir or f"/nowhere/{name}", "video": f"{name}.mp4" if video else None,
                    "cover": "cover.jpg" if cover else None, "copy_file": None}
    for p, post in it["posts"].items():
        if isinstance(status, dict):
            st, a = status.get(p, ("ready", None))
        else:
            st, a = status, at
        post.update(status=st, at=a, confirmed=confirmed)
        if st == "posted":
            post["posted_at"] = posted_at or a
    ledger["items"][iid] = it
    return it


@pytest.fixture
def ledger():
    return {"version": 1, "last_sync": None, "seeded": False, "items": {}}
