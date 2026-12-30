'use strict';
/* Prayer times for the push scheduler. Same astronomical method as js/prayer-times.js in the app (University of Tehran:
   Fajr 17.7°, Maghrib 4.5°, Isha 14°, standard Asr); a test compares both. Returns epoch milliseconds. */
const { isDate } = require('./dates');
const rad = Math.PI / 180, sin = d => Math.sin(d * rad), cos = d => Math.cos(d * rad), tan = d => Math.tan(d * rad);
const fix = (a, b) => { a -= b * Math.floor(a / b); return a < 0 ? a + b : a; };
const P = { fajr: 17.7, maghrib: 4.5, isha: 14, rise: 0.833 };
const julian = (y, m, d) => { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; };
const sun = jd => { const D = jd - 2451545, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360), L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D; const RA = fix(Math.atan2(cos(e) * sin(L), cos(L)) / rad, 360) / 15; return { decl: Math.asin(sin(e) * sin(L)) / rad, eqt: q / 15 - fix(RA, 24) }; };

/** Offset of an IANA time zone from UTC (ms) at an instant. Constructing a DateTimeFormat costs ~0.2 ms, so keep one per zone. */
const zoneFmt = new Map();
function tzOffset(ms, tz) {
  let f = zoneFmt.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    zoneFmt.set(tz, f);
  }
  const o = {}; for (const x of f.formatToParts(new Date(ms))) o[x.type] = x.value;
  return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute, +o.second) - Math.floor(ms / 1000) * 1000;
}
const dateIn = (ms, tz) => new Date(ms + tzOffset(ms, tz)).toISOString().slice(0, 10);

/* Pure for a given (day, place, zone, delays): the push scheduler asks for the same two days every 30 s,
 * and family members usually share one location. Copies go out so callers can never mutate the cache. */
const timesCache = new Map();
function times(dateKey, lat, lng, tz, plan = {}) {
  if (!isDate(dateKey)) throw new RangeError('invalid date');
  const key = [dateKey, lat, lng, tz, plan.asrDelay, plan.ishaDelay].join('|');
  const hit = timesCache.get(key);
  if (hit) return { ...hit };
  const out = computeTimes(dateKey, lat, lng, tz, plan);
  if (timesCache.size >= 1024) timesCache.clear();
  timesCache.set(key, out);
  return { ...out };
}

function computeTimes(dateKey, lat, lng, tz, plan) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const jd = julian(y, m, d) - lng / 360;
  const mid = t => fix(12 - sun(jd + t).eqt, 24);
  const T = (angle, t) => { const s = sun(jd + t), v = (-sin(angle) - sin(s.decl) * sin(lat)) / (cos(s.decl) * cos(lat)); return Math.acos(v) / rad / 15; };
  const asrT = t => { const s = sun(jd + t); return T(-Math.atan(1 / (1 + tan(Math.abs(lat - s.decl)))) / rad, t); };
  let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18 };
  for (let i = 0; i < 2; i++) {
    const n = {}; for (const k in t) n[k] = t[k] / 24;
    t = { fajr: mid(n.fajr) - T(P.fajr, n.fajr), sunrise: mid(n.sunrise) - T(P.rise, n.sunrise), dhuhr: mid(n.dhuhr), asr: mid(n.asr) + asrT(n.asr), sunset: mid(n.sunset) + T(P.rise, n.sunset), maghrib: mid(n.maghrib) + T(P.maghrib, n.maghrib), isha: mid(n.isha) + T(P.isha, n.isha) };
  }
  const out = {}, base = Date.UTC(y, m - 1, d);
  for (const k in t) out[k] = base + (t[k] - lng / 15) * 3600e3;
  const noon = Date.UTC(y, m - 1, d, 12) - tzOffset(Date.UTC(y, m - 1, d, 12), tz), shift = Math.round((noon - out.dhuhr) / 864e5);
  if (shift) for (const k in out) out[k] += shift * 864e5;
  for (const [k,baseKey] of [['asr','dhuhr'],['isha','maghrib']]) {
    const delay = plan[k+'Delay'];
    if(Number.isInteger(delay) && delay>=0 && delay<=180) out[k]=out[baseKey]+60000*delay;
  }
  return out;
}
module.exports = { times, dateIn, tzOffset };
