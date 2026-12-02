// Time helpers. Every format passes an explicit time zone; the browser's own zone is never used.

export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

let DISPLAY = 'Asia/Kolkata';
export const setDisplayTz = (tz) => { DISPLAY = tz || DISPLAY; };
export const displayTz = () => DISPLAY;

const ZONE_LABEL = { 'Asia/Kolkata': 'IST', 'America/New_York': 'New York' };
export const zoneLabel = (tz) => ZONE_LABEL[tz] || tz;

// ---------- the clock (server time, so the page agrees with the backend) ----------
let skew = 0;
export function setClock(iso) {
  const t = Date.parse(iso);
  if (!isNaN(t)) skew = t - Date.now();
}
export const nowMs = () => Date.now() + skew;

// ---------- zone maths ----------
const fmtCache = new Map();
function dtf(tz) {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    fmtCache.set(tz, f);
  }
  return f;
}

/** Wall-clock parts of an instant in a zone. */
export function parts(ms, tz) {
  const o = {};
  for (const p of dtf(tz).formatToParts(ms)) o[p.type] = p.value;
  const y = +o.year, m = +o.month, d = +o.day;
  return { y, m, d, hh: +o.hour % 24, mm: +o.minute, ss: +o.second, dow: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}

const p2 = (n) => String(n).padStart(2, '0');

export function ymd(ms, tz = DISPLAY) {
  const p = parts(ms, tz);
  return `${p.y}-${p2(p.m)}-${p2(p.d)}`;
}

function offsetMin(ms, tz) {
  const s = Math.floor(ms / 1000) * 1000;
  const p = parts(s, tz);
  return (Date.UTC(p.y, p.m - 1, p.d, p.hh, p.mm, p.ss) - s) / 60000;
}

/** The instant of "YYYY-MM-DD" + "HH:MM" on the wall clock of `tz`. */
export function zonedToMs(day, hhmm, tz) {
  const [y, m, d] = day.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const o1 = offsetMin(guess, tz);
  let ms = guess - o1 * 60000;
  const o2 = offsetMin(ms, tz);
  if (o2 !== o1) ms = guess - o2 * 60000;
  return ms;
}

/** ISO 8601 with offset, written on the wall clock of `tz`. */
export function isoIn(ms, tz) {
  const p = parts(ms, tz);
  const off = offsetMin(ms, tz);
  const sign = off < 0 ? '-' : '+';
  const a = Math.abs(off);
  return `${p.y}-${p2(p.m)}-${p2(p.d)}T${p2(p.hh)}:${p2(p.mm)}:00${sign}${p2(Math.floor(a / 60))}:${p2(a % 60)}`;
}

export const zonedToIso = (day, hhmm, tz) => isoIn(zonedToMs(day, hhmm, tz), tz);
export const ms = (iso) => Date.parse(iso);

// ---------- calendar-day arithmetic on "YYYY-MM-DD" strings ----------
const utc = (day) => { const [y, m, d] = day.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const dowOf = (day) => new Date(utc(day)).getUTCDay();
export function addDays(day, n) {
  const t = new Date(utc(day) + n * 86400000);
  return `${t.getUTCFullYear()}-${p2(t.getUTCMonth() + 1)}-${p2(t.getUTCDate())}`;
}
export const diffDays = (a, b) => Math.round((utc(b) - utc(a)) / 86400000);
export const mondayOf = (day) => addDays(day, -((dowOf(day) + 6) % 7));
export const todayYmd = () => ymd(nowMs(), DISPLAY);

export function dayShort(day) { // "Mon 16 Nov"
  const [, m, d] = day.split('-').map(Number);
  return `${WD[dowOf(day)]} ${d} ${MON[m - 1]}`;
}
export function dateShort(day) { // "16 Nov"
  const [, m, d] = day.split('-').map(Number);
  return `${d} ${MON[m - 1]}`;
}
export function dayLong(day) { // "Sunday, 15 November 2026"
  const [y, m, d] = day.split('-').map(Number);
  return `${WEEKDAY[dowOf(day)]}, ${d} ${MONTH[m - 1]} ${y}`;
}
export function rangeLabel(from, to) { // "16 – 22 Nov 2026"
  const [y1, m1, d1] = from.split('-').map(Number);
  const [y2, m2, d2] = to.split('-').map(Number);
  if (y1 === y2 && m1 === m2) return `${d1} – ${d2} ${MON[m2 - 1]} ${y2}`;
  if (y1 === y2) return `${d1} ${MON[m1 - 1]} – ${d2} ${MON[m2 - 1]} ${y2}`;
  return `${d1} ${MON[m1 - 1]} ${y1} – ${d2} ${MON[m2 - 1]} ${y2}`;
}

// ---------- formatting an instant ----------
export function clock(t, tz = DISPLAY) { // "6:00 PM"
  const p = parts(t, tz);
  return `${p.hh % 12 || 12}:${p2(p.mm)} ${p.hh < 12 ? 'AM' : 'PM'}`;
}
export const dayOf = (t, tz = DISPLAY) => ymd(t, tz);
export const dayLabel = (t, tz = DISPLAY) => dayShort(ymd(t, tz));

/** "Mon 16 Nov, 9:00 AM IST" */
export function full(iso, tz = DISPLAY) {
  const t = ms(iso);
  return `${dayLabel(t, tz)}, ${clock(t, tz)} ${zoneLabel(tz)}`;
}

/** { primary: "Mon 16 Nov, 9:00 AM IST", secondary: "10:30 PM Sun New York" | null } */
export function dual(iso, platformTz) {
  const t = ms(iso);
  const primary = full(iso, DISPLAY);
  let secondary = null;
  if (platformTz && platformTz !== DISPLAY) {
    secondary = `${clock(t, platformTz)} ${WD[parts(t, platformTz).dow]} ${zoneLabel(platformTz)}`;
  }
  return { primary, secondary };
}

/** A slot's time for a day row: "3:30 AM IST Mon", with the platform's own time after it. */
export function slotTime(iso, platformTz, refDay) {
  const t = ms(iso);
  let a = `${clock(t, DISPLAY)} ${zoneLabel(DISPLAY)}`;
  if (refDay && ymd(t, DISPLAY) !== refDay) a += ` ${WD[parts(t, DISPLAY).dow]}`;
  let b = null;
  if (platformTz && platformTz !== DISPLAY) b = `${clock(t, platformTz)} ${WD[parts(t, platformTz).dow]} ${zoneLabel(platformTz)}`;
  return { primary: a, secondary: b };
}

// ---------- <input type="datetime-local"> in a zone ----------
export function toLocalInput(iso, tz) {
  if (!iso) return '';
  const p = parts(ms(iso), tz);
  return `${p.y}-${p2(p.m)}-${p2(p.d)}T${p2(p.hh)}:${p2(p.mm)}`;
}
export function fromLocalInput(value, tz) {
  if (!value || !value.includes('T')) return null;
  const [d, t] = value.split('T');
  return zonedToIso(d, t.slice(0, 5), tz);
}

// ---------- relative ----------
export function ago(t) {
  const s = Math.max(0, Math.round((nowMs() - t) / 1000));
  if (s < 45) return 'just now';
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  const d = Math.round(s / 86400);
  return `${d} ${d === 1 ? 'day' : 'days'} ago`;
}

/** Clock line for the top bar. */
export function clockLine(tzs) {
  const t = nowMs();
  return tzs.map((tz) => `${clock(t, tz)} ${zoneLabel(tz)}`).join(' · ');
}

// ---------- slots (used by the sample-state mode; the live server computes its own) ----------
export function slotsFor(config, items, fromDay, days) {
  const out = [];
  for (const [chId, ch] of Object.entries(config.channels)) {
    for (const [pfId, pf] of Object.entries(ch.platforms)) {
      for (const [kind, spec] of Object.entries(pf.slots || {})) {
        const taken = new Map();
        for (const it of items) {
          const post = it.posts && it.posts[pfId];
          if (it.channel !== chId || it.kind !== kind || !post || !post.at) continue;
          if (!['planned', 'scheduled', 'posted'].includes(post.status)) continue;
          taken.set(Math.floor(ms(post.at) / 60000), { id: it.id, status: post.status });
        }
        for (let i = 0; i < days; i++) {
          const day = addDays(fromDay, i);
          if (spec.weekdays && !spec.weekdays.includes(WD[dowOf(day)])) continue;
          for (const hhmm of [...spec.times].sort()) {
            const iso = zonedToIso(day, hhmm, pf.tz);
            const hit = taken.get(Math.floor(ms(iso) / 60000));
            out.push({ channel: chId, platform: pfId, kind, at: iso, item_id: hit ? hit.id : null, status: hit ? hit.status : null });
          }
        }
      }
    }
  }
  out.sort((a, b) => ms(a.at) - ms(b.at));
  return out;
}
