"""Zones, slot maths and display formatting (logic.md section 3)."""
from __future__ import annotations

from datetime import date, datetime, time, timedelta
from functools import lru_cache
from zoneinfo import ZoneInfo

WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
TAKEN_STATUSES = ("planned", "scheduled", "posted")
_ZONE_LABELS = {"America/New_York": "ET", "Asia/Kolkata": "IST"}


@lru_cache(maxsize=None)
def zone(name: str) -> ZoneInfo:
    return ZoneInfo(name)


def parse_hhmm(text: str) -> time:
    h, m = text.split(":")
    return time(int(h), int(m))


def parse_dt(text: str) -> datetime:
    """Parse an ISO 8601 string. A string without an offset is refused."""
    dt = datetime.fromisoformat(text)
    if dt.tzinfo is None:
        raise ValueError("A time must include its offset, for example +05:30.")
    return dt


def to_iso(dt: datetime) -> str:
    return dt.isoformat(timespec="seconds")


def convert(dt: datetime, tzname: str) -> datetime:
    return dt.astimezone(zone(tzname))


def local_date(dt: datetime, tzname: str) -> date:
    return convert(dt, tzname).date()


def minute_key(dt: datetime) -> int:
    """The absolute minute a time falls in (same instant, any zone, gives the same key)."""
    return int(dt.timestamp() // 60)


def same_minute(a: datetime, b: datetime) -> bool:
    return minute_key(a) == minute_key(b)


def weekday_name(d: date) -> str:
    return WEEKDAYS[d.weekday()]


# ---------- slots ----------

def kind_slots(platform_cfg: dict, kind: str) -> dict | None:
    return (platform_cfg.get("slots") or {}).get(kind)


def slots_on(platform_cfg: dict, kind: str, d: date) -> list[datetime]:
    """Slot datetimes (in the platform's zone) for date `d`, a date in that zone."""
    spec = kind_slots(platform_cfg, kind)
    if not spec:
        return []
    weekdays = spec.get("weekdays")
    if weekdays and weekday_name(d) not in weekdays:
        return []
    tz = zone(platform_cfg["tz"])
    return [datetime.combine(d, parse_hhmm(t), tzinfo=tz) for t in sorted(spec["times"])]


def taken_map(ledger: dict, channel: str, platform: str, kind: str) -> dict[int, tuple[str, str]]:
    """{minute_key: (item_id, status)} for posts that occupy a slot."""
    out: dict[int, tuple[str, str]] = {}
    for item in ledger.get("items", {}).values():
        if item.get("channel") != channel or item.get("kind") != kind:
            continue
        post = (item.get("posts") or {}).get(platform)
        if not post or post.get("status") not in TAKEN_STATUSES or not post.get("at"):
            continue
        out[minute_key(parse_dt(post["at"]))] = (item["id"], post["status"])
    return out


def slots_in_range(config: dict, ledger: dict, start: date, days: int) -> list[dict]:
    """Every slot for platform-zone dates start .. start+days-1, with the post in it."""
    result = []
    for ch_id, ch in config["channels"].items():
        for pf_id, pf in ch["platforms"].items():
            for kind in pf.get("slots", {}):
                taken = taken_map(ledger, ch_id, pf_id, kind)
                for i in range(days):
                    for at in slots_on(pf, kind, start + timedelta(days=i)):
                        item_id, status = taken.get(minute_key(at), (None, None))
                        result.append({"channel": ch_id, "platform": pf_id, "kind": kind,
                                       "at": to_iso(at), "item_id": item_id, "status": status})
    result.sort(key=lambda s: (minute_key(parse_dt(s["at"])), s["channel"], s["platform"]))
    return result


def free_slots(config: dict, ledger: dict, channel: str, platform: str, kind: str,
               after: datetime, count: int = 12, max_days: int = 180) -> list[str]:
    """The next free slots (ISO strings) later than `after`."""
    pf = config["channels"][channel]["platforms"][platform]
    taken = taken_map(ledger, channel, platform, kind)
    d = local_date(after, pf["tz"]) - timedelta(days=1)
    out: list[str] = []
    for i in range(max_days + 1):
        for at in slots_on(pf, kind, d + timedelta(days=i)):
            if at > after and minute_key(at) not in taken:
                out.append(to_iso(at))
                if len(out) >= count:
                    return out
    return out


def in_quiet(dt: datetime, platform_cfg: dict) -> bool:
    """True if `dt` falls in the platform's quiet window (window may cross midnight)."""
    quiet = platform_cfg.get("quiet")
    if not quiet:
        return False
    start, end = parse_hhmm(quiet[0]), parse_hhmm(quiet[1])
    t = convert(dt, platform_cfg["tz"]).time().replace(second=0, microsecond=0)
    if start <= end:
        return start <= t < end
    return t >= start or t < end


# ---------- display ----------

def zone_label(tzname: str, dt: datetime | None = None) -> str:
    if tzname in _ZONE_LABELS:
        return _ZONE_LABELS[tzname]
    return convert(dt, tzname).tzname() if dt else tzname


def _clock(dt: datetime) -> str:
    h = dt.hour % 12 or 12
    return f"{h}:{dt.minute:02d} {'AM' if dt.hour < 12 else 'PM'}"


def fmt(dt: datetime, tzname: str, with_date: bool = True) -> str:
    """'Mon 16 Nov, 3:30 AM' in the given zone."""
    local = convert(dt, tzname)
    clock = _clock(local)
    if not with_date:
        return clock
    return f"{WEEKDAYS[local.weekday()]} {local.day} {MONTHS[local.month - 1]}, {clock}"


def fmt_display(dt: datetime, display_tz: str, platform_tz: str | None = None) -> dict:
    """{'primary': 'Mon 16 Nov, 3:30 AM IST', 'secondary': 'ET: Sun 5:00 PM' or None}."""
    primary = f"{fmt(dt, display_tz)} {zone_label(display_tz, dt)}"
    secondary = None
    if platform_tz and platform_tz != display_tz:
        local = convert(dt, platform_tz)
        secondary = f"{zone_label(platform_tz, dt)}: {WEEKDAYS[local.weekday()]} {_clock(local)}"
    return {"primary": primary, "secondary": secondary}
