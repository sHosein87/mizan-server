'use strict';
/* MIZAN group server. Stores only what each member chooses to share; the client computes rankings.
 * Env: PORT, TRUST_PROXY (proxies in front, default 1), SESSION_DAYS (default 90), APP_TZ (default Asia/Tehran), DATABASE_URL (PostgreSQL; memory store when absent), DATABASE_SSL=off to disable TLS. */
const http = require('http');
const fs = require('fs');
const nodePath = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { memory, postgres } = require('./storage');
const { createPush } = require('./push');

const MAX_MEMBERS = 30, MAX_BODY = 96 * 1024, MAX_SYNC_BODY = 700 * 1024, MAX_ACCOUNTS = Number(process.env.MAX_ACCOUNTS) || 300,
  MAX_KEYS = 4000, MAX_BLOB = 160 * 1024, MAX_BYTES = 16 * 1024 * 1024, ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const { board, nameKey, prayerVisible } = require('./group-board');
const { isDate } = require('./dates');
const { dateIn } = require('./prayertimes');
const record = v => !!v && typeof v === 'object' && !Array.isArray(v);
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const newCode = () => Array.from({ length: 8 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');
/* Client IP for rate limits. X-Forwarded-For is client-controlled at its left end: every proxy APPENDS the address it saw,
 * so only the entries added by our own proxies are trustworthy. TRUST_PROXY = number of such proxies in front of the app
 * (default 1; 0 = none, use the socket address). */
function clientIp(req, hops = Number(process.env.TRUST_PROXY ?? 1)) {
  const sock = req.socket?.remoteAddress || '';
  if (!(hops > 0)) return sock;
  const list = String(req.headers['x-forwarded-for'] || '').split(',').map(x => x.trim()).filter(Boolean);
  return list.length >= hops ? list[list.length - hops] : sock;
}
/* Account sessions expire after SESSION_DAYS (default 90) without use; the client then shows its normal "log in again" prompt. */
const SESSION_MS = (Number(process.env.SESSION_DAYS) > 0 ? Number(process.env.SESSION_DAYS) : 90) * 864e5;
/* "Today" for group-wide daily state (cheers) is one fixed calendar day for the whole group, not the UTC day, which would roll over at 03:30 in Tehran.
 * APP_TZ (default Asia/Tehran) names the zone. */
const APP_TZ = (() => {
  const tz = process.env.APP_TZ || 'Asia/Tehran';
  try { new Intl.DateTimeFormat('en', { timeZone: tz }); return tz; }
  catch { console.warn(`APP_TZ "${tz}" is not a valid time zone; using Asia/Tehran`); return 'Asia/Tehran'; }
})();
const appDay = (now = Date.now()) => dateIn(now, APP_TZ);
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, max);

/* The app itself is served from here too, so the browser talks to one origin (no CORS involved). Allow-list only. */
const STATIC = { 'index.html': 'text/html; charset=utf-8', 'sw.js': 'text/javascript; charset=utf-8', 'manifest.webmanifest': 'application/manifest+json',
  'app.js': 'text/javascript; charset=utf-8', 'app.css': 'text/css; charset=utf-8',
  'icon-192.png': 'image/png', 'icon-512.png': 'image/png', 'maskable-512.png': 'image/png' };
/* Big, rarely-changing files for the Quran tool. Served like the files above but kept out of SW_ASSETS (and of the precache): the service worker
 * stores them in their own cache the first time the tool is opened, so an app update does not download them again. */
const DATA_STATIC = { 'quran.json': 'application/json; charset=utf-8', 'fonts/amiri-quran-arabic.woff2': 'font/woff2', 'fa-khorramshahi.json': 'application/json; charset=utf-8', 'duas.json': 'application/json; charset=utf-8' };
const SERVED = { ...STATIC, ...DATA_STATIC };
/* Static files are read once, hashed (ETag) and compressed lazily; they are re-read only when the file changes on disk.
 * Revalidation (no-cache + ETag) means a deploy is picked up immediately while unchanged files cost a 304. */
const SECURITY_HEADERS = { 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'content-security-policy': "frame-ancestors 'none'",
  'referrer-policy': 'no-referrer', 'permissions-policy': 'camera=(), microphone=(), payment=(), usb=()', 'strict-transport-security': 'max-age=15552000' };
/* Content-Security-Policy for the app page. No inline scripts or event handlers and no eval exist (app.js is a separate file), so
 * script-src 'self' blocks any injected script. style-src keeps 'unsafe-inline' because markup built in app.js uses style="" attributes.
 * connect-src allows https because the person can sync with any server URL, plus the GitHub, Nominatim and Overpass lookups. */
const APP_CSP = ["default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:",
  "connect-src 'self' https: http://localhost:* http://127.0.0.1:*", "manifest-src 'self'", "worker-src 'self'", "object-src 'none'", "base-uri 'none'",
  "form-action 'self'", "frame-ancestors 'none'"].join('; ');
const staticCache = new Map();
/* sw.js is served with a content hash of every other app file appended to its VERSION, so the offline cache is renewed
 * whenever any file changes (no manual bump). The file on disk is unchanged; its own letter stays as a readable base. */
const SW_ASSETS = Object.keys(STATIC).filter(n => n !== 'sw.js').sort();
const stampSw = (data) => {
  const h = crypto.createHash('sha256');
  for (const n of SW_ASSETS) h.update(n).update('\0').update(fs.readFileSync(nodePath.join(__dirname, n)));
  const src = data.toString('utf8'), re = /(const VERSION = ')([^']+)(')/;
  if (!re.test(src)) throw new Error('sw.js: VERSION not found');
  return Buffer.from(src.replace(re, (_, a, v, c) => a + v + '-' + h.digest('hex').slice(0, 8) + c));
};
const staticSig = name => (name === 'sw.js' ? ['sw.js', ...SW_ASSETS] : [name]).map(n => { const s = fs.statSync(nodePath.join(__dirname, n)); return s.mtimeMs + ':' + s.size; }).join('|');
function loadStatic(name) {
  const file = nodePath.join(__dirname, name), sig = staticSig(name), hit = staticCache.get(name);
  if (hit && hit.sig === sig) return hit;
  const data = name === 'sw.js' ? stampSw(fs.readFileSync(file)) : fs.readFileSync(file), tag = crypto.createHash('sha256').update(data).digest('base64url').slice(0, 22), type = SERVED[name];
  const f = { sig, type, tag, data, compressible: !type.startsWith('image/') && !type.startsWith('font/') && data.length > 1024, enc: {} };
  /* Compression runs in the thread pool, so the first request after a deploy never blocks other requests.
   * Concurrent requests for the same encoding share one job; a failed job is dropped so the next request retries. */
  f.variant = enc => {
    if (!enc) return Promise.resolve({ body: data, etag: `"${tag}"` });
    if (!f.enc[enc]) {
      const job = new Promise((ok, no) => {
        const done = (e, body) => e ? no(e) : ok({ etag: `"${tag}-${enc}"`, body });
        if (enc === 'br') zlib.brotliCompress(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: data.length > 500000 ? 5 : 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: data.length } }, done);
        else zlib.gzip(data, { level: 9 }, done);
      });
      f.enc[enc] = job;
      job.catch(() => { if (f.enc[enc] === job) delete f.enc[enc]; });
    }
    return f.enc[enc];
  };
  staticCache.set(name, f);
  return f;
}
async function serveStatic(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return false;
  const p = new URL(req.url, 'http://x').pathname, name = p === '/' ? 'index.html' : p.slice(1);
  if (!Object.prototype.hasOwnProperty.call(SERVED, name)) return false;
  let f;
  try { f = loadStatic(name); } catch { return false; }
  const accept = String(req.headers['accept-encoding'] || '');
  const enc = !f.compressible ? '' : encoding(accept,['br','gzip']);
  const etag = enc ? `"${f.tag}-${enc}"` : `"${f.tag}"`;
  const headers = { ...SECURITY_HEADERS, ...(name === 'index.html' ? { 'content-security-policy': APP_CSP } : {}), 'content-type': f.type, etag, 'cache-control': name.endsWith('.png') ? 'public, max-age=86400' : 'no-cache' };
  if (f.compressible) headers.vary = 'Accept-Encoding';
  const sent = String(req.headers['if-none-match'] || '').split(',').map(x => x.trim().replace(/^W\//, ''));
  // revalidation needs only the ETag, which is known without compressing anything
  if (sent.includes(etag)) { res.writeHead(304, headers); res.end(); return true; }
  const v = await f.variant(enc);
  if (enc) headers['content-encoding'] = enc;
  headers['content-length'] = v.body.length;
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : v.body);
  return true;
}

class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }

function validSnapshot(s) {
  // Reject dates still in the future in every civil time zone, including UTC+14.
  const latest=new Date(Date.now()+14*3600000).toISOString().slice(0,10);
  const isInt = n => Number.isInteger(n) && n >= 0 && n <= 100;
  if (!s || typeof s !== 'object' || s.v !== 1 || !s.prayer || !record(s.prayer.days)) return null;
  const days = {};
  const keys = Object.keys(s.prayer.days);
  if (keys.length > 60) return null;
  for (const k of keys) {
    const a = s.prayer.days[k];
    if (!isDate(k) || k>latest || !Array.isArray(a) || ![8, 9].includes(a.length) || !a.every(isInt)) return null;
    days[k] = a.length === 8 ? [...a, 0] : a;
  }
  const prayer = { days };
  if (s.prayer.events !== undefined) {
    if (!record(s.prayer.events) || Object.keys(s.prayer.events).length > 60) return null;
    prayer.events = {};
    for (const [k, rows] of Object.entries(s.prayer.events)) {
      if (!isDate(k) || k > latest || !Array.isArray(rows) || rows.length > 100) return null;
      const cleanRows = [];
      for (const pair of rows) {
        if (!Array.isArray(pair) || pair.length !== 2 || !Number.isSafeInteger(pair[0]) || pair[0] <= 0 ||
            pair[0] > Date.now() + 14 * 3600000 || !Number.isInteger(pair[1]) || pair[1] < 0 || pair[1] > 8) return null;
        cleanRows.push([pair[0], pair[1]]);
      }
      prayer.events[k] = cleanRows;
    }
  }
  if (s.prayer.legacy !== undefined) {
    if (!record(s.prayer.legacy) || Object.keys(s.prayer.legacy).length > 60) return null;
    prayer.legacy = {};
    for (const [k, n] of Object.entries(s.prayer.legacy)) {
      if (!isDate(k) || k > latest || !Number.isInteger(n) || n < 1 || n > 100) return null;
      prayer.legacy[k] = n;
    }
  }
  const out = { v: 1, prayer };
  if (isDate(s.since)) out.since=s.since;
  if (s.stats && typeof s.stats === 'object') {
    out.stats = {};
    if (Number.isInteger(s.stats.streak) && s.stats.streak >= 0 && s.stats.streak < 100000) out.stats.streak = s.stats.streak;
    if (Number.isInteger(s.stats.score) && s.stats.score >= 0 && s.stats.score <= 100) out.stats.score = s.stats.score;
  }
  if (Array.isArray(s.extras)) {
    if (s.extras.length > 40) return null;
    out.extras = [];
    for (const e of s.extras) {
      if (!e || !['bool', 'counter', 'duration', 'time'].includes(e.t) || !record(e.d)) return null;
      let gp = null; // big-goal progress: {s: sum, t: total, e: days left or null}
      if (e.gp !== undefined) {
        const g = e.gp, num = x => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x < 1e12;
        if (!g || typeof g !== 'object' || !num(g.s) || !num(g.t) || g.t <= 0 || (g.e != null && !(Number.isInteger(g.e) && g.e > -100000 && g.e < 100000))) return null;
        gp = { s: g.s, t: g.t, e: g.e == null ? null : g.e };
      }
      const d = {};
      const ks = Object.keys(e.d);
      if (ks.length > 60) return null;
      for (const k of ks) {
        const v = e.d[k];
        const good = isDate(k) && k<=latest && ((e.t === 'time' && v === false) || (e.t === 'bool' && typeof v === 'boolean') || (['counter','duration'].includes(e.t) && typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e12) || (e.t === 'time' && typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)));
        if (!good) return null;
        d[k] = v;
      }
      const ex = { n: clean(e.n, 40), t: e.t, d };
      if (e.ts !== undefined) {
        if (!record(e.ts) || Object.keys(e.ts).length > 60) return null;
        ex.ts = {};
        for (const [k, at] of Object.entries(e.ts)) {
          if (!isDate(k) || k > latest || !Number.isSafeInteger(at) || at <= 0 || at > Date.now() + 14 * 3600000) return null;
          ex.ts[k] = at;
        }
      }
      if (e.ev !== undefined) {
        if (!['counter','duration'].includes(e.t) || !record(e.ev) || Object.keys(e.ev).length > 60) return null;
        ex.ev = {};
        for (const [k, rows] of Object.entries(e.ev)) {
          if (!isDate(k) || k > latest || !Array.isArray(rows) || rows.length > 10000) return null;
          const cleanRows = [];
          for (const pair of rows) {
            if (!Array.isArray(pair) || pair.length !== 2 || !Number.isSafeInteger(pair[0]) || pair[0] <= 0 ||
                pair[0] > Date.now() + 14 * 3600000 || typeof pair[1] !== 'number' || !Number.isFinite(pair[1]) || Math.abs(pair[1]) >= 1e12) return null;
            cleanRows.push([pair[0], pair[1]]);
          }
          ex.ev[k] = cleanRows;
        }
      }
      if (e.base !== undefined) {
        if (!['counter','duration'].includes(e.t) || !record(e.base) || Object.keys(e.base).length > 60) return null;
        ex.base = {};
        for (const [k, value] of Object.entries(e.base)) {
          if (!isDate(k) || k > latest || typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value >= 1e12) return null;
          ex.base[k] = value;
        }
      }
      if ((e.ev !== undefined) !== (e.base !== undefined)) return null;
      if (e.ev !== undefined && (Object.keys(e.ev).some(k => !Object.hasOwn(e.base,k) || !Object.hasOwn(d,k)) ||
          Object.keys(e.base).some(k => !Object.hasOwn(e.ev,k) || !Object.hasOwn(d,k)))) return null;
      if (e.pi !== undefined) {
        if (!record(e.pi)) return null;
        ex.pi = {};
        const pks = Object.keys(e.pi);
        if (pks.length > 60) return null;
        for (const k of pks) {
          const v = e.pi[k];
          if (!isDate(k) || k > latest || typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v >= 1e12) return null;
          ex.pi[k] = v;
        }
      }
      if (typeof e.g === 'number' && Number.isFinite(e.g) && e.g > 0 && e.g < 1e12) ex.g = e.g;
      const carry=e.carry;
      if (e.t==='counter' && carry && isDate(carry.s) && (carry.e===null || isDate(carry.e)) &&
          out.since && carry.before===out.since && Number.isFinite(carry.value) && carry.value>=0 && carry.value<1e15)
        ex.carry={s:carry.s,e:carry.e,before:carry.before,value:carry.value};
      const cp=e.carryP;
      if (e.t==='counter' && cp && isDate(cp.s) && (cp.e===null || isDate(cp.e)) &&
          out.since && cp.before===out.since && Number.isFinite(cp.value) && cp.value>=0 && cp.value<1e15)
        ex.carryP={s:cp.s,e:cp.e,before:cp.before,value:cp.value};
      if (gp) ex.gp = gp;
      out.extras.push(ex);
    }
  }
  return out;
}

/** Shared group goal: one counter name, a total, a start date and an optional end date. */
/** Table window set by the owner: a start day (required) and an optional end day. */
function validRange(r) {
  if (!r || typeof r !== 'object' || !isDate(r.s)) return null;
  if (r.e != null && (!isDate(r.e) || r.e < r.s)) return null;
  return { s: r.s, e: r.e || null };
}
/** Automatic table cycle: calendar week/month or an exact 40-day cycle anchored to a civil date. */
function validCycle(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
  if (!['week', 'month', 'forty'].includes(c.period) || !['jalali', 'hijri', 'gregorian'].includes(c.calendar)) return null;
  const out = { period: c.period, calendar: c.calendar };
  if (c.calendar === 'hijri') {
    const offset = c.hijriOffset === undefined ? 0 : c.hijriOffset;
    if (!Number.isInteger(offset) || offset < -2 || offset > 2) return null;
    out.hijriOffset = offset;
  }
  if (c.period === 'forty') {
    if (!isDate(c.anchor) || c.anchor > appDay()) return null;
    out.anchor = c.anchor;
  }
  return out;
}
/** Individual goal: every member aims for t of one counter (m 'total' since the start day, or m 'day' = per day). */
/** Chat link the owner shares with members: https only, and only well-known messengers. */
const CHAT_HOSTS = ['t.me', 'telegram.me', 'telegram.dog', 'wa.me', 'chat.whatsapp.com', 'rubika.ir', 'eitaa.com', 'ble.ir', 'bale.ai', 'web.bale.ai'];
function validChat(raw) {
  const text = clean(raw, 200);
  let u;
  try { u = new URL(text); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  if (u.protocol !== 'https:' || u.username || u.password || !CHAT_HOSTS.includes(host)) return null;
  return u.href;
}
function validPGoal(g) {
  if (!g || typeof g !== 'object' || !clean(g.n, 40) || typeof g.t !== 'number' || !(g.t > 0) || g.t >= 1e12 || !isDate(g.s)) return null;
  if (g.e != null && (!isDate(g.e) || g.e < g.s)) return null;
  const intentId = g.i == null || g.i === '' ? null : (typeof g.i === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(g.i) ? g.i : undefined);
  const intentName = g.in == null || g.in === '' ? null : clean(g.in, 200);
  if (intentId === undefined || (intentId && !intentName) || (!intentId && intentName)) return null;
  return { n: nameKey(clean(g.n, 40)), t: g.t, s: g.s, e: g.e || null, m: g.m === 'day' ? 'day' : 'total', ...(intentId ? {i:intentId,in:intentName} : {}) };
}
function validGoal(g) {
  if (!g || typeof g !== 'object' || !clean(g.n, 40) || typeof g.t !== 'number' || !(g.t > 0) || g.t >= 1e12 || !isDate(g.s)) return null;
  if (g.e != null && (!isDate(g.e) || g.e < g.s)) return null;
  return { n: nameKey(clean(g.n, 40)), t: g.t, s: g.s, e: g.e || null };
}

/** Ranking criteria set by the group owner: up to 3, weights add up to 100. Returns the cleaned list or null. */
function validCriteria(list, kind) {
  if (!Array.isArray(list) || list.length < 1 || list.length > 3) return null;
  const out = [];
  let sum = 0, prayer = 0;
  for (const c of list) {
    if (!c || !['prayer', 'bool', 'counter', 'duration', 'time'].includes(c.k) || (kind === 'general' && c.k === 'prayer')) return null;
    const w = c.w;
    if (!Number.isInteger(w) || w < 1 || w > 100) return null;
    const o = { k: c.k, w };
    if (c.k === 'prayer') { if (++prayer > 1) return null; o.n = ''; }
    else {
      o.n = nameKey(clean(c.n, 40));
      if (!o.n) return null;
      if (c.k !== 'bool' && c.k !== 'time') {
        if (typeof c.g !== 'number' || !Number.isFinite(c.g) || c.g <= 0 || c.g >= 1e9) return null;
        o.g = c.g;
      }
      if (c.k === 'time') { if (typeof c.tm !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(c.tm)) return null; o.tm = c.tm; }
    }
    sum += w; out.push(o);
  }
  return sum === 100 ? out : null;
}

function encoding(header, choices) {
  const weights = new Map();
  for (const part of String(header||'').toLowerCase().split(',')) {
    const [name,...params] = part.trim().split(';');
    const quality = params.find(v=>/^\s*q\s*=/.test(v));
    const q = quality ? Number(quality.split('=')[1]) : 1;
    weights.set(name.trim(), q>=0 && q<=1 ? q : 0);
  }
  const weight = name => weights.get(name) ?? weights.get('*') ?? 0;
  return choices.filter(k=>weight(k)>0).sort((a,b)=>weight(b)-weight(a))[0] || '';
}

// Membership order is independent of self-reported scores.
function bestMember(list) {
  return Array.isArray(list) && list.length ? list[0].id : null;
}

function createApp(store, ready = Promise.resolve(), opts = {}) {
  const hits = new Map();     // rate-limit counters
  const failures = new Map(); // wrong-password counters per IP+account
  // one timer sweeps both maps (expired entries only)
  const push = opts.push || createPush({ store, HttpError, limited: (ip, b, m) => limited(ip, b, m), send: opts.pushSend, after: ready });
  if (!opts.noScheduler) push.start();
  const limited = (ip, bucket, max) => {
    const key = ip + '|' + bucket, now = Date.now();
    const h = hits.get(key);
    if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + 60000 }); return false; }
    return ++h.n > max * (opts.rateMult || 1);
  };
  setInterval(() => { const now = Date.now(); for (const [k, h] of hits) if (h.reset < now) hits.delete(k); for (const [k, f] of failures) if (f.reset < now) failures.delete(k); }, 60000).unref();

  async function body(req, max = MAX_BODY) {
    let size = 0;
    const chunks = [];
    for await (const c of req) {
      size += c.length;
      if (size > max) throw new HttpError(413, 'حجم داده زیاد است.');
      chunks.push(c);
    }
    if (!size) return {};
    let parsed;
    try { parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch {}
    if (!record(parsed)) throw new HttpError(400, 'درخواست نامعتبر است.');
    return parsed;
  }
  async function auth(req, fromBody) {
    const id = String(req.headers['x-member'] || fromBody?.id || ''), token = String(req.headers['x-token'] || fromBody?.token || '');
    const m = id && token ? await store.member(id) : null;
    const a = Buffer.from(sha(token)), b = Buffer.from(m?.tokenHash || '0'.repeat(64));
    if (!m || a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new HttpError(401, 'نشست نامعتبر است؛ دوباره وارد گروه شوید.');
    return m;
  }
  // the group can disappear between auth and use (owner deleted it, last member left): treat it like a lost membership, not a crash
  const groupOf = async m => (await store.group(m.code)) || (() => { throw new HttpError(401, 'نشست نامعتبر است؛ دوباره وارد گروه شوید.'); })();
  const newMember = async (code, name) => {
    if (await store.nameTaken(code, name)) throw new HttpError(409, 'این نام در گروه استفاده شده است؛ یک حرف یا عدد به آن اضافه کنید (مثلاً «علی ر»).');
    const id = crypto.randomBytes(9).toString('hex'), token = crypto.randomBytes(24).toString('hex');
    await store.addMember({ id, code, name, tokenHash: sha(token) });
    return { memberId: id, token };
  };

  async function route(req, res, ip) {
    const url = new URL(req.url, 'http://x'), path = url.pathname;
    let method = req.method;
    if (path === '/api/health' || path === '/api/ready') {
      // also nudges a sleeping database awake; "db" turns true once it answers
      const later = (ms, v) => new Promise(r => setTimeout(() => r(v), ms).unref());
      const isReady = await Promise.race([ready.then(() => true, () => false), later(50, false)]);
      const db = isReady ? await Promise.race([store.ping().then(Boolean, () => false), later(4000, false)]) : false;
      if(path==='/api/ready' && (!isReady || !db)) throw new HttpError(503,'پایگاه داده آماده نیست.');
      return { ok: true, store: store.kind, ready: isReady, db, push: push.enabled(), ip };
    }
    if (limited(ip, 'all', 300)) throw new HttpError(429, 'درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
    // Browsers can send a "simple" POST (text/plain) without a CORS preflight; ?_m= selects the real method.
    const raw = ['POST', 'PUT', 'DELETE'].includes(method) ? await body(req, path.startsWith('/api/sync/') ? MAX_SYNC_BODY : MAX_BODY) : {};
    const override = url.searchParams.get('_m');
    if (method === 'POST' && ['PUT', 'DELETE', 'GET'].includes(override)) method = override;

    const invoke = () => dispatch(req,res,ip,path,method,raw);
    if (!store.atomic || method === 'GET') return invoke();
    // Serialize admin-device enrollment and management so simultaneous first logins cannot both become primary.
    if (['/api/admin/login', '/api/admin/device'].includes(path)) return store.atomic('admin-devices', invoke);
    if (/^\/api\/(?:groups|group|join|me|member|kick|admin\/(?:member|owner|group))(?:\/|$)/.test(path))
      return store.atomic('groups', invoke);
    if (path === '/api/acct/register') return store.atomic('registration', invoke);
    if (['/api/acct','/api/acct/login','/api/acct/logout','/api/admin/account','/api/sync/push','/api/sync/drop'].includes(path)) {
      const user = path === '/api/admin/account' || path === '/api/acct/login' ? raw.user : raw.acct?.user;
      return store.atomic('account:' + String(user || ''), invoke);
    }
    return invoke();
  }

  async function eraseMember(member) {
    const {id,code} = member;
    const suggestions = JSON.parse(await store.kvGet('sug:'+code) || '{}');
    const cheers = JSON.parse(await store.kvGet('chr:'+code) || '{}');
    if (Object.hasOwn(suggestions,id)) {
      delete suggestions[id];
      await store.kvSet('sug:'+code, JSON.stringify(suggestions));
    }
    if (cheers.to) {
      delete cheers.to[id];
      for (const [to,from] of Object.entries(cheers.to)) {
        cheers.to[to] = from.filter(sender => sender !== id);
        if (!cheers.to[to].length) delete cheers.to[to];
      }
      await store.kvSet('chr:'+code,JSON.stringify(cheers));
    }
    await store.removeMember(id);
  }

  async function dispatch(req,res,ip,path,method,raw) {
    // for the person running the server: needs the ADMIN_KEY environment variable; names and sizes only, never content
    const keyOk = () => {
      const want = process.env.ADMIN_KEY || '';
      if (!want) throw new HttpError(404, 'کلید مدیر سرور (ADMIN_KEY) در تنظیمات سرور تعریف نشده است.');
      if (limited(ip, 'admin', 20)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const a = crypto.createHash('sha256').update(String(raw.key || '')).digest(), b = crypto.createHash('sha256').update(want).digest();
      if (!crypto.timingSafeEqual(a, b)) throw new HttpError(403, 'کلید مدیر سرور درست نیست.');
    };
    // an approved admin device presents key = "tok:<token>" (issued once by /api/admin/login); the plain ADMIN_KEY keeps working as before
    const adminOnly = async () => {
      const k = String(raw.key || '');
      if (!k.startsWith('tok:')) { keyOk(); return { primary: true, id: '' }; }
      if (!process.env.ADMIN_KEY) throw new HttpError(404, 'کلید مدیر سرور (ADMIN_KEY) در تنظیمات سرور تعریف نشده است.');
      if (limited(ip, 'admin', 60)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const h = sha(k.slice(4)), rec = JSON.parse(await store.kvGet('adm:' + h) || 'null');
      if (!rec) throw new HttpError(403, 'نشست مدیر منقضی یا حذف شده است؛ دوباره با کلید وارد شوید.');
      if (!rec.approved) throw new HttpError(409, 'درخواست این دستگاه هنوز تأیید نشده؛ مدیر اصلی باید آن را از دستگاه خودش تأیید کند. اگر به دستگاه مدیر اصلی دسترسی نداری: در تنظیمات سرور ADMIN_RESET=1 بگذار (دفعهٔ بعد مقدار دیگری مثل 2) و یک‌بار با کلید وارد شو؛ بعد از یک بار مصرف، خودش بی‌اثر می‌شود.');
      if (Date.now() - (rec.seen || 0) > 3600e3) { rec.seen = Date.now(); await store.kvSet('adm:' + h, JSON.stringify(rec)); }
      return { primary: !!rec.primary, id: h.slice(0, 10) };
    };
    const mrefOf = id => crypto.createHash('sha256').update('mref:' + id).digest('hex').slice(0, 12);
    const refOf = code => crypto.createHash('sha256').update('ref:' + code).digest('hex').slice(0, 12);
    // feedback: anyone may leave a message (stored under fb:<id> in the key-value table, no schema change); only the operator can read the text
    const FB_KINDS = ['suggestion', 'critique', 'bug', 'other'], FB_STATUS = ['new', 'seen', 'done'], fbId = x => /^[0-9a-f]{12,24}$/.test(String(x || ''));
    if (path === '/api/feedback' && method === 'POST') {
      if (limited(ip, 'feedback', 6)) throw new HttpError(429, 'پیام‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const id = String(raw.id || ''), text = String(raw.text || '').trim().slice(0, 2000);
      if (!fbId(id)) throw new HttpError(400, 'شناسهٔ پیام معتبر نیست.');
      if (!text) throw new HttpError(400, 'متن پیام خالی است.');
      if (await store.kvGet('fb:' + id)) return { ok: true, id };
      if ((await store.kvList('fb:')).length >= 2000) throw new HttpError(503, 'صندوق پیام‌ها پر است؛ بعداً دوباره تلاش کنید.');
      const rec = { id, kind: FB_KINDS.includes(raw.kind) ? raw.kind : 'other', text, contact: String(raw.contact || '').trim().slice(0, 100), ver: String(raw.ver || '').slice(0, 20), dev: String(raw.dev || '').slice(0, 20), at: new Date().toISOString(), status: 'new' };
      await store.kvSet('fb:' + id, JSON.stringify(rec));
      return { ok: true, id };
    }
    if (path === '/api/feedback/status' && method === 'GET') {
      if (limited(ip, 'fbstatus', 30)) throw new HttpError(429, 'درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const ids = String(new URL(req.url, 'http://x').searchParams.get('ids') || '').split(',').filter(fbId).slice(0, 30);
      const rows = await Promise.all(ids.map(id => store.kvGet('fb:' + id)));
      const out = {};
      ids.forEach((id, i) => { const r = JSON.parse(rows[i] || 'null'); if (r) out[id] = r.status; });
      return { status: out };
    }
    if (path === '/api/admin/feedback' && method === 'GET') {
      await adminOnly();
      const items = (await store.kvList('fb:')).map(x => { try { return JSON.parse(x.v); } catch { return null; } }).filter(Boolean).sort((p, q) => q.at.localeCompare(p.at));
      return { items };
    }
    if (path === '/api/admin/feedback' && method === 'PUT') {
      await adminOnly();
      if (!fbId(raw.id) || !FB_STATUS.includes(raw.status)) throw new HttpError(400, 'درخواست نامعتبر است.');
      const r = JSON.parse(await store.kvGet('fb:' + raw.id) || 'null'); if (!r) throw new HttpError(404, 'پیام پیدا نشد.');
      r.status = raw.status; await store.kvSet('fb:' + raw.id, JSON.stringify(r)); return { ok: true };
    }
    if (path === '/api/admin/feedback' && method === 'DELETE') {
      await adminOnly();
      if (!fbId(raw.id)) throw new HttpError(400, 'درخواست نامعتبر است.');
      await store.kvDel('fb:' + raw.id); return { ok: true };
    }
    // one-time device login: the first device becomes the primary admin; later devices wait for the primary's approval.
    // ADMIN_RESET=<any value> in the server settings forgets every device once, so the next login becomes primary again (lost phone).
    // The value is remembered after use, so leaving it set does nothing; to reset again, change the value (1 -> 2 ...).
    if (path === '/api/admin/login' && method === 'POST') {
      keyOk();
      const want = String(process.env.ADMIN_RESET || '').slice(0, 64), devs = await store.kvList('adm:');
      const reset = !!want && await store.kvGet('admreset') !== want;
      if (reset) { for (const d of devs) await store.kvDel(d.k); await store.kvSet('admreset', want); }
      const live = reset ? [] : devs.map(d => { try { return JSON.parse(d.v); } catch { return {}; } });
      if (live.length >= 20) throw new HttpError(429, 'تعداد دستگاه‌های مدیر پر است؛ مدیر اصلی باید چند مورد را حذف کند.');
      const first = !live.some(d => d.primary && d.approved), tok = crypto.randomBytes(24).toString('hex');
      await store.kvSet('adm:' + sha(tok), JSON.stringify({ label: String(raw.label || 'دستگاه').slice(0, 60), at: Date.now(), seen: Date.now(), approved: first, primary: first }));
      return { tok, pending: !first, primary: first };
    }
    if (path === '/api/admin/devices' && method === 'GET') {
      const me = await adminOnly();
      const list = (await store.kvList('adm:')).map(d => { try { return { id: d.k.slice(4, 14), ...JSON.parse(d.v) }; } catch { return null; } }).filter(Boolean).sort((a, b) => a.at - b.at);
      return { me, devices: list.map(d => ({ id: d.id, label: d.label, at: d.at, seen: d.seen, approved: !!d.approved, primary: !!d.primary, self: d.id === me.id })) };
    }
    if (path === '/api/admin/device' && ['PUT', 'DELETE'].includes(method)) {
      const me = await adminOnly();
      if (!me.primary) throw new HttpError(403, 'فقط مدیر اصلی می‌تواند دستگاه‌ها را تأیید یا حذف کند.');
      const d = (await store.kvList('adm:')).find(x => x.k.slice(4, 14) === String(raw.id || ''));
      if (!d) throw new HttpError(404, 'دستگاه پیدا نشد.');
      const rec = JSON.parse(d.v);
      if (rec.primary) throw new HttpError(400, 'مدیر اصلی را نمی‌شود حذف کرد.');
      if (method === 'DELETE') await store.kvDel(d.k); else { rec.approved = true; await store.kvSet(d.k, JSON.stringify(rec)); }
      return { ok: true };
    }
    if (path === '/api/admin/groups' && method === 'GET') {
      await adminOnly();
      const groups = await store.overview();
      return { groups: groups.map(g => ({ ref: refOf(g.code), name: g.name, created: g.created, members: g.members.map(m => ({ mref: mrefOf(m.id), name: m.name, owner: (g.members.some(x => x.id === g.owner) ? g.owner : g.members[0]?.id) === m.id, updated: m.updated })) })) };
    }
    if (path === '/api/admin/backup' && method === 'GET') { // whole database as NDJSON; sessions excluded; see backup.js
      await adminOnly();
      return store.kind==='postgres' && store.atomic
        ? store.atomic('backup',()=>streamBackup(req,res,store))
        : streamBackup(req,res,store);
    }
    if (path === '/api/admin/accounts' && method === 'GET') {
      await adminOnly();
      return { accounts: (await store.accounts()).map(a => ({ user: a.user, created: a.created, days: a.days, keys: a.keys, bytes: a.bytes, last: a.last || null })) };
    }
    const adminTarget = async () => {
      const g = (await store.overview()).find(x => refOf(x.code) === String(raw.ref || ''));
      if (!g) throw new HttpError(404, 'گروه پیدا نشد.');
      const m = raw.mref ? g.members.find(x => mrefOf(x.id) === String(raw.mref)) : null;
      if (raw.mref && !m) throw new HttpError(404, 'عضو پیدا نشد.');
      return { g, m };
    };
    if (path === '/api/admin/group' && method === 'PUT') { // rename a group
      await adminOnly(); const { g } = await adminTarget(), name = clean(raw.name, 40);
      if (!name) throw new HttpError(400, 'نام گروه لازم است.');
      await store.renameGroup(g.code, name);
      return { ok: true };
    }
    if (path === '/api/admin/member' && method === 'PUT') { // change a member's display name
      await adminOnly(); const { g, m } = await adminTarget(), name = clean(raw.name, 30);
      if (!m) throw new HttpError(400, 'عضو مشخص نشده است.');
      if (!name) throw new HttpError(400, 'نام لازم است.');
      if (await store.nameTaken(g.code, name, m.id)) throw new HttpError(409, 'این نام در گروه استفاده شده است.');
      await store.rename(m.id, name);
      return { ok: true };
    }
    if (path === '/api/admin/member' && method === 'DELETE') { // remove a member from a group
      await adminOnly(); const { g, m } = await adminTarget();
      if (!m) throw new HttpError(400, 'عضو مشخص نشده است.');
      await eraseMember({id:m.id,code:g.code});
      const left = g.members.filter(x => x.id !== m.id);
      if (!left.length) await store.dropGroup(g.code);
      else if ((g.members.some(x => x.id === g.owner) ? g.owner : g.members[0].id) === m.id) await store.setOwner(g.code, bestMember(left));
      return { ok: true };
    }
    if (path === '/api/admin/owner' && method === 'PUT') { // make anyone the group's owner
      await adminOnly(); const { g, m } = await adminTarget();
      if (!m) throw new HttpError(400, 'عضو مشخص نشده است.');
      await store.setOwner(g.code, m.id);
      return { ok: true };
    }
    if (path === '/api/admin/group' && method === 'DELETE') {
      await adminOnly();
      const g = (await store.overview()).find(x => refOf(x.code) === String(raw.ref || ''));
      if (!g) throw new HttpError(404, 'گروه پیدا نشد.');
      await store.dropGroup(g.code);
      return { ok: true };
    }
    if (path === '/api/admin/account' && method === 'DELETE') {
      await adminOnly();
      const user = String(raw.user || '');
      if (!USER.test(user) || !await store.account(user)) throw new HttpError(404, 'حساب پیدا نشد.');
      await store.removeAccount(user);
      return { ok: true };
    }
    // dated encrypted snapshots of the whole account (key b:YYYY-MM-DD); the client keeps the last 7
    if (path === '/api/sync/list' && method === 'POST') { const user = await session(raw); return { items: await store.listBlobs(user, 'b:') }; }
    if (path === '/api/sync/get' && method === 'POST') {
      const user = await session(raw), k = String(raw.k || '');
      if (!/^b:\d{4}-\d{2}-\d{2}$/.test(k)) throw new HttpError(400, 'کلید نامعتبر است.');
      const b = await store.getBlob(user, k);
      if (!b) throw new HttpError(404, 'نسخه پیدا نشد.');
      return { v: b };
    }
    if (path === '/api/sync/drop' && method === 'POST') {
      const user = await session(raw), k = String(raw.k || '');
      if (!/^b:\d{4}-\d{2}-\d{2}$/.test(k)) throw new HttpError(400, 'کلید نامعتبر است.');
      await store.dropBlob(user, k);
      return { ok: true };
    }
    if (path === '/api/sync/stat' && method === 'POST') {
      const user = await session(raw);
      return await store.stats(user);
    }
    if (path === '/api/groups' && method === 'POST') {
      if (limited(ip, 'join', 10)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const b = raw, name = clean(b.name, 40), displayName = clean(b.displayName, 30);
      if (!name || !displayName) throw new HttpError(400, 'نام گروه و نام نمایشی لازم است.');
      let code;
      for (let i = 0; i < 5; i++) { code = newCode(); if (!await store.group(code)) break; code = null; }
      if (!code) throw new HttpError(500, 'ساخت کد ناموفق بود.');
      await store.createGroup(code, name, b.kind === 'general' ? 'general' : 'religious');
      const made = await newMember(code, displayName);
      await store.setOwner(code, made.memberId);
      return { code, groupName: name, kind: b.kind === 'general' ? 'general' : 'religious', ...made };
    }
    if (path === '/api/join' && method === 'POST') {
      if (limited(ip, 'join', 10)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const b = raw, code = clean(b.code, 8).toUpperCase(), displayName = clean(b.displayName, 30);
      const g = code && await store.group(code);
      if (!g) throw new HttpError(404, 'گروهی با این کد پیدا نشد.');
      if (!displayName) throw new HttpError(400, 'نام نمایشی لازم است.');
      if (await store.count(code) >= MAX_MEMBERS) throw new HttpError(403, 'ظرفیت گروه پر است.');
      return { code, groupName: g.name, kind: g.kind || 'religious', ...await newMember(code, displayName) };
    }
    if (path === '/api/me' && method === 'PUT') {
      const m = await auth(req, raw.auth), b = raw;
      const s = b.snapshot === undefined ? null : validSnapshot(b.snapshot);
      if (b.snapshot !== undefined && !s) throw new HttpError(400, 'ساختار داده نامعتبر است.');
      if (b.displayName !== undefined) {
        const name = clean(b.displayName, 30);
        if (!name) throw new HttpError(400, 'نام نمایشی لازم است.');
        if (await store.nameTaken(m.code, name, m.id)) throw new HttpError(409, 'این نام در گروه استفاده شده است.');
        await store.rename(m.id, name);
      }
      if (b.snapshot !== undefined) {
        const g=await groupOf(m), rules=g.rules ? JSON.parse(g.rules) : null;
        if (!prayerVisible(g.kind,rules)) s.prayer={days:{}};
        await store.setSnapshot(m.id, JSON.stringify(s));
        return {ok:true,rules,kind:g.kind || 'religious'};
      }
      return { ok: true };
    }
    if (path === '/api/me' && method === 'DELETE') {
      const m = await auth(req, raw.auth);
      const g = await store.group(m.code), before = await store.members(m.code);
      const wasOwner = g && (before.some(x => x.id === g.owner) ? g.owner : before[0]?.id) === m.id;
      await eraseMember({id:m.id,code:g.code});
      const left = before.filter(x => x.id !== m.id);
      if (!left.length) await store.dropGroup(m.code);
      else if (wasOwner) await store.setOwner(m.code, bestMember(left)); // the best performer takes over
      return { ok: true };
    }
    if (path === '/api/group' && method === 'GET') {
      const m = await auth(req, raw.auth), g = await groupOf(m);
      const list = await store.members(m.code);
      // the creator manages the group; if they left (or the group predates owners) the longest-standing member does
      const owner = list.some(x => x.id === g.owner) ? g.owner : list[0]?.id;
      const sug = owner === m.id ? Object.entries(JSON.parse(await store.kvGet('sug:' + m.code) || '{}')).filter(([id]) => list.some(x => x.id === id)).map(([id, v]) => ({ id, ...v })) : undefined;
      const chr = JSON.parse(await store.kvGet('chr:' + m.code) || '{}');
      const cheers = chr.day === appDay() ? (chr.to?.[m.id] || []).map(id => list.find(x => x.id === id)?.name).filter(Boolean) : [];
      const rules=g.rules ? JSON.parse(g.rules) : null, kind=g.kind || 'religious';
      return { code:g.code,name:g.name,kind,you:m.id,owner,cheers,...(sug ? {suggestions:sug} : {}),rules,
        members:board(list,kind,rules,raw.today) };
    }
    if (path === '/api/group/cheer' && method === 'POST') { // a fixed, text-free "well done" from one member to another
      if (limited(ip, 'chr', 30)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const m = await auth(req, raw.auth), to = String(raw.to || '');
      if (to === m.id || !(await store.members(m.code)).some(x => x.id === to)) throw new HttpError(400, 'عضو نامعتبر است.');
      const day = appDay(), all = JSON.parse(await store.kvGet('chr:' + m.code) || '{}');
      if (all.day !== day) { all.day = day; all.to = {}; }
      const list = (all.to[to] ||= []);
      if (!list.includes(m.id)) list.push(m.id);
      await store.kvSet('chr:' + m.code, JSON.stringify(all));
      return { ok: true };
    }
    if (path === '/api/group/suggest' && method === 'POST') { // any member may propose a table window to the owner
      if (limited(ip, 'sug', 20)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const m = await auth(req, raw.auth), range = validRange(raw.range);
      if (!range) throw new HttpError(400, 'بازهٔ زمانی نامعتبر است.');
      const all = JSON.parse(await store.kvGet('sug:' + m.code) || '{}');
      all[m.id] = { n: m.name, ...range, note: clean(raw.note, 120) || '', at: new Date().toISOString() };
      await store.kvSet('sug:' + m.code, JSON.stringify(all));
      return { ok: true };
    }
    if (path === '/api/group' && method === 'PUT') {
      const m = await auth(req, raw.auth), g = await groupOf(m), list = await store.members(m.code);
      if ((list.some(x => x.id === g.owner) ? g.owner : list[0]?.id) !== m.id) throw new HttpError(403, 'فقط مدیر گروه می‌تواند این کار را بکند.');
      if (raw.name !== undefined && !clean(raw.name,40)) throw new HttpError(400,'نام گروه لازم است.');
      if (raw.rules !== undefined || raw.goal !== undefined || raw.pgoal !== undefined || raw.showPrayer !== undefined || raw.range !== undefined || raw.chat !== undefined || raw.cycle !== undefined) {
        const prev = g.rules ? JSON.parse(g.rules) : null;
        let crit = prev?.crit || [], goal = prev?.goal || null, pgoal = prev?.pgoal || null, cycle = prev?.cycle || null;
        if (raw.rules !== undefined) {
          crit = raw.rules === null ? [] : validCriteria(raw.rules, g.kind);
          if (!crit) throw new HttpError(400, 'معیارها نامعتبر است (حداکثر ۳ معیار و مجموع وزن‌ها باید ۱۰۰ باشد).');
        }
        if (raw.goal !== undefined) {
          goal = raw.goal === null ? null : validGoal(raw.goal);
          if (raw.goal !== null && !goal) throw new HttpError(400, 'هدف گروه نامعتبر است.');
        }
        if (raw.pgoal !== undefined) {
          pgoal = raw.pgoal === null ? null : validPGoal(raw.pgoal);
          if (raw.pgoal !== null && !pgoal) throw new HttpError(400, 'هدف فردی نامعتبر است.');
        }
        const showPrayer = raw.showPrayer !== undefined ? !!raw.showPrayer : !!prev?.showPrayer;
        let chat = prev?.chat || null;
        if (raw.chat !== undefined) {
          chat = raw.chat === null || raw.chat === '' ? null : validChat(raw.chat);
          if (raw.chat && !chat) throw new HttpError(400, 'لینک نامعتبر است؛ فقط لینک https تلگرام، واتساپ، روبیکا، ایتا یا بله.');
        }
        const range = raw.range===undefined ? prev?.range : raw.range===null ? null : validRange(raw.range);
        if (raw.range!=null && !range) throw new HttpError(400,'بازهٔ زمانی نامعتبر است.');
        if (raw.cycle !== undefined) {
          cycle = raw.cycle === null ? null : validCycle(raw.cycle);
          if (raw.cycle !== null && !cycle) throw new HttpError(400,'دورهٔ ریست جدول نامعتبر است.');
        }
        await store.setRules(m.code, JSON.stringify({rev:(prev?.rev||0)+1,crit,goal,...(pgoal ? {pgoal} : {}),...(chat ? {chat} : {}),showPrayer,...(range ? {range} : {}),...(cycle ? {cycle} : {})}));
      }
      if (raw.dismiss !== undefined) {
        const all = JSON.parse(await store.kvGet('sug:' + m.code) || '{}');
        if (raw.dismiss === 'all') for (const k in all) delete all[k]; else delete all[String(raw.dismiss)];
        await store.kvSet('sug:' + m.code, JSON.stringify(all));
      }
      if (raw.name !== undefined) {
        const name = clean(raw.name, 40);
        if (!name) throw new HttpError(400, 'نام گروه لازم است.');
        await store.renameGroup(m.code, name);
      }
      return { ok: true };
    }
    if (path === '/api/group' && method === 'DELETE') { // the owner may delete the whole group at any time
      const m = await auth(req, raw.auth), g = await groupOf(m), list = await store.members(m.code);
      if ((list.some(x => x.id === g.owner) ? g.owner : list[0]?.id) !== m.id) throw new HttpError(403, 'فقط مدیر گروه می‌تواند گروه را حذف کند.');
      await store.dropGroup(m.code);
      return { ok: true };
    }
    if (path === '/api/member' && method === 'PUT') {
      const m = await auth(req, raw.auth), g = await groupOf(m), list = await store.members(m.code);
      if ((list.some(x => x.id === g.owner) ? g.owner : list[0]?.id) !== m.id) throw new HttpError(403, 'فقط مدیر گروه می‌تواند نام اعضا را تغییر دهد.');
      const target = list.find(x => x.id === String(raw.memberId || ''));
      if (!target) throw new HttpError(404, 'عضو پیدا نشد.');
      const name = clean(raw.name, 30);
      if (!name) throw new HttpError(400, 'نام لازم است.');
      if (await store.nameTaken(m.code, name, target.id)) throw new HttpError(409, 'این نام در گروه استفاده شده است.');
      await store.rename(target.id, name);
      return { ok: true };
    }
    if (path === '/api/kick' && method === 'DELETE') {
      const m = await auth(req, raw.auth), g = await groupOf(m), list = await store.members(m.code);
      if ((list.some(x => x.id === g.owner) ? g.owner : list[0]?.id) !== m.id) throw new HttpError(403, 'فقط مدیر گروه می‌تواند عضو را حذف کند.');
      const target = list.find(x => x.id === String(raw.memberId || ''));
      if (!target) throw new HttpError(404, 'عضو پیدا نشد.');
      if (target.id === m.id) throw new HttpError(400, 'برای خروج خودتان از «خروج از گروه» استفاده کنید.');
      await eraseMember({id:target.id,code:m.code});
      return { ok: true };
    }
    if (path.startsWith('/api/push/')) { const r = await push.handle(path, method, raw, ip); if (r !== undefined) return r; }
    if (path.startsWith('/api/acct') || path.startsWith('/api/sync/')) return account(path, method, raw, ip);
    throw new HttpError(404, 'آدرس پیدا نشد.');
  }

  /* ---------- optional accounts: end-to-end encrypted sync ----------
   * The browser derives two keys from the password. One (auth) is sent here and stored only as a salted scrypt hash;
   * the other never leaves the device and encrypts every blob. The server stores opaque ciphertext. */
  let lastS = 0;
  const nextS = () => (lastS = Math.max(Date.now() * 1000, lastS + 1));
  const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 32, (e, k) => e ? no(e) : ok(k.toString('hex'))));
  const USER = /^[A-Za-z0-9._-]{3,32}$/, HEX64 = /^[0-9a-f]{64}$/, KEY = /^(cfg|grp|[db]:\d{4}-\d{2}-\d{2})$/;
  async function session(raw) {
    const a = raw.acct;
    if (a === undefined || a === null) throw new HttpError(401, 'اطلاعات حساب در درخواست نیست؛ وارد حساب شوید.');
    const user = record(a) ? String(a.user || '') : '', token = record(a) ? String(a.token || '') : '';
    if (!user || !token) throw new HttpError(401, 'اطلاعات حساب ناقص است؛ دوباره وارد حساب شوید.');
    const owner = await store.session(sha(token), SESSION_MS);
    if (!owner || owner !== user) throw new HttpError(401, 'نشست حساب نامعتبر است؛ دوباره وارد حساب شوید.');
    return user;
  }
  async function revision(user) {
    const rows = await store.listBlobs(user,'');
    return {count:rows.length,id:sha(JSON.stringify(rows))};
  }
  async function account(path, method, raw, ip) {
    if(path==='/api/sync/revision' && method==='POST') return revision(await session(raw));
    if (path === '/api/acct/register' && method === 'POST') {
      if (limited(ip, 'acct', 5)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const user = String(raw.user || ''), auth = String(raw.proof || '');
      if (!USER.test(user) || !HEX64.test(auth)) throw new HttpError(400, 'نام کاربری یا رمز نامعتبر است.');
      if (await store.accountCount() >= MAX_ACCOUNTS) throw new HttpError(403, 'ظرفیت ساخت حساب در این سرور پر است.');
      const salt = crypto.randomBytes(16).toString('hex');
      if (!await store.addAccount({ user, salt, hash: await scrypt(auth, salt) })) throw new HttpError(409, 'این نام کاربری قبلاً گرفته شده است.');
      const token = crypto.randomBytes(24).toString('hex');
      await store.addSession(sha(token), user);
      return { token, user };
    }
    if (path === '/api/acct/login' && method === 'POST') {
      if (limited(ip, 'acct', 10)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      const user = String(raw.user || ''), auth = String(raw.proof || '');
      const fkey = ip + '|' + user, f = failures.get(fkey); // per IP+user: a stranger's wrong guesses must not lock the real owner out
      if (f && f.n >= 5 && f.reset > Date.now()) throw new HttpError(429, 'چند بار رمز اشتباه وارد شد؛ ۱۰ دقیقه بعد دوباره امتحان کنید.');
      const a = USER.test(user) && HEX64.test(auth) ? await store.account(user) : null;
      const given = Buffer.from(a ? await scrypt(auth, a.salt) : '0'.repeat(64)), real = Buffer.from(a ? a.hash : '1'.repeat(64));
      if (!a || !crypto.timingSafeEqual(given, real)) {
        const n = f && f.reset > Date.now() ? f.n + 1 : 1;
        failures.set(fkey, { n, reset: f && f.reset > Date.now() ? f.reset : Date.now() + 600000 });
        throw new HttpError(401, 'نام کاربری یا رمز درست نیست.');
      }
      failures.delete(fkey);
      const token = crypto.randomBytes(24).toString('hex');
      await store.addSession(sha(token), user);
      return { token, user };
    }
    if (path === '/api/acct/logout' && method === 'POST') {
      await session(raw);
      await store.removeSession(sha(String(raw.acct.token)));
      return { ok: true };
    }
    if (path === '/api/acct' && method === 'DELETE') {
      const user = await session(raw);
      if (raw.revision !== undefined && raw.revision !== (await revision(user)).id)
        throw new HttpError(409,'حساب از زمان شروع انتقال تغییر کرده است. حساب قبلی حفظ شد.');
      await store.removeAccount(user);
      return { ok: true };
    }
    if (path === '/api/sync/pull' && method === 'POST') {
      const user = await session(raw), since = Math.max(0, Number(raw.since) || 0);
      const items = await store.blobsSince(user,since,300,typeof raw.after==='string' && KEY.test(raw.after)?raw.after:null);
      return { items, more: items.length === 300, now: lastS || Date.now() * 1000 };
    }
    if (path === '/api/sync/push' && method === 'POST') {
      const user = await session(raw);
      if (!Array.isArray(raw.items) || raw.items.length > 200) throw new HttpError(400, 'درخواست نامعتبر است.');
      const names = new Set();
      for (const it of raw.items) {
        if (!it || typeof it.k !== 'string' || !KEY.test(it.k) || (it.k.includes(':') && !isDate(it.k.slice(2))) ||
            names.has(it.k) || typeof it.v !== 'string' || Buffer.byteLength(it.v, 'utf8') > MAX_BLOB || !Number.isInteger(it.ver) || it.ver < 0)
          throw new HttpError(400, 'داده نامعتبر است.');
        names.add(it.k);
      }
      const [use, previous] = await Promise.all([store.usage(user), store.blobInfo(user, [...names])]);
      let keys = use.keys, bytes = use.bytes;
      const applied = [], conflicts = [];
      for (const it of raw.items) {
        const old = previous.get(it.k);
        if ((old?.ver ?? 0) !== it.ver) { conflicts.push(it.k); continue; }
        const growth = Buffer.byteLength(it.v, 'utf8') - (old?.size ?? 0);
        if ((!old && keys >= MAX_KEYS) || (growth > 0 && bytes + growth > MAX_BYTES))
          throw new HttpError(413, 'حجم داده‌های حساب از حد مجاز بیشتر شد.');
        const ver = await store.putBlob(user, it.k, it.v, it.ver, nextS());
        if (ver == null) conflicts.push(it.k);
        else {
          applied.push({ k: it.k, ver });
          if (!old) keys++;
          bytes += growth;
        }
      }
      return { applied, conflicts };
    }
    throw new HttpError(404, 'آدرس پیدا نشد.');
  }

  return http.createServer(async (req, res) => {
    const started = Date.now();
    const send = (status, obj) => {
      if (!(req.url || '').startsWith('/api/health')) console.log(`${req.method} ${(req.url || '').split('?')[0]}${/_m=/.test(req.url) ? ' (' + req.url.split('_m=')[1] + ')' : ''} -> ${status} ${Date.now() - started}ms`);
      res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
        'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, x-member, x-token',
        'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS', 'access-control-max-age': '86400'
      });
      res.end(JSON.stringify(obj));
    };
    if (await serveStatic(req, res)) return;
    if (req.method === 'OPTIONS') return send(204, {});
    const ip = clientIp(req);
    try {
      if (!['/api/health','/api/ready'].includes(new URL(req.url, 'http://x').pathname)) {
        // the database may still be waking up: wait for it instead of failing
        await Promise.race([ready, new Promise((_, no) => setTimeout(() => no(new HttpError(503, 'پایگاه‌داده در حال بیدار شدن است؛ کمی بعد دوباره تلاش کنید.')), 50000).unref())]);
      }
      const out = await route(req, res, ip);
      if (out !== STREAMED) send(200, out);
    }
    catch (e) {
      if (res.headersSent) { res.destroy(); return; }
      if (e instanceof HttpError) return send(e.status, { error: e.message });
      console.error('request failed:', req.method, req.url, e && e.stack || e);
      send(500, { error: 'خطای داخلی سرور.' });
    }
  });
}

/** Marker: the route already wrote the response itself. */
const STREAMED = Symbol('streamed');
/** Stream every table as NDJSON (optionally gzip). Starts with a header line and ends with {"end":true,"counts":{...}};
 * a file without that last line is incomplete. A failure after the first byte aborts the connection, so a partial file never looks complete. */
async function streamBackup(req, res, store) {
  const { BACKUP_TABLES } = require('./storage');
  const gz = !!encoding(req.headers['accept-encoding'],['gzip']);
  const headers = { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
    'content-disposition': `attachment; filename="mizan-backup-${new Date().toISOString().slice(0, 10)}.ndjson${gz ? '.gz' : ''}"` };
  if (gz) headers['content-encoding'] = 'gzip';
  let out = res, first = true;
  const write = async line => {
    if(res.destroyed) throw Error('backup client disconnected');
    if (!out.write(line + '\n')) await new Promise((resolve,reject)=>{
      function clear(){out.off('drain',drain);res.off('close',closed);}
      function drain(){clear();resolve();}
      function closed(){clear();reject(Error('backup client disconnected'));}
      out.once('drain',drain);res.once('close',closed);
    });
  };
  try {
    const counts = {};
    // read the first page before sending headers, so a database error is still a clean 5xx
    let page = await store.exportPage(BACKUP_TABLES[0], null, 500);
    res.writeHead(200, headers);
    if (gz) { out = zlib.createGzip(); out.pipe(res); }
    first = false;
    await write(JSON.stringify({ mizan_backup: 1, at: new Date().toISOString(), tables: BACKUP_TABLES }));
    for (const t of BACKUP_TABLES) {
      counts[t] = 0;
      if (t !== BACKUP_TABLES[0]) page = await store.exportPage(t, null, 500);
      for (;;) {
        for (const r of page.rows) { await write(JSON.stringify({ t, r })); counts[t]++; }
        if (!page.next) break;
        page = await store.exportPage(t, page.next, 500);
      }
    }
    await write(JSON.stringify({ end: true, counts }));
    out.end();
    console.log('backup streamed:', JSON.stringify(counts));
  } catch (e) {
    if (first) throw e;
    console.error('backup failed mid-stream:', e && e.message);
    res.destroy();
  }
  return STREAMED;
}

/** Retry a store call when the connection was dropped (the free database sleeps when idle). */
const TRANSIENT = /terminated|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EPIPE|timeout|57P0|08\d{3}|the database system is/i;
function resilient(store, tries = 4, wait = 2500) {
  const out = { kind: store.kind };
  for (const k of Object.keys(store)) {
    if (typeof store[k] !== 'function') continue;
    if (['ping','atomic','inTransaction'].includes(k)) { out[k] = store[k]; continue; } // never retried: it is the probe itself
    out[k] = async (...args) => {
      for (let i = 1; ; i++) {
        try { return await store[k](...args); }
        catch (e) {
          if (store.inTransaction?.() || i >= tries || !TRANSIENT.test(String(e.code || '') + ' ' + e.message)) throw e;
          console.warn(`database call ${k} failed (${e.message}); retry ${i}`);
          await new Promise(r => setTimeout(r, wait));
        }
      }
    };
  }
  return out;
}

async function main() {
  // Stop accepting requests after a fatal error. Let the hosting supervisor restart the process.
  let server, stopping=false;
  function fatal(err) {
    if(stopping) return;
    stopping=true;
    console.error('Fatal server error',err);
    process.exitCode=1;
    setTimeout(()=>process.exit(1),5000).unref();
    if(server?.listening) server.close(()=>process.exit(1));
    else process.exit(1);
  }
  process.on('unhandledRejection',fatal);
  process.on('uncaughtException',fatal);
  let store;
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4, idleTimeoutMillis: 15000, connectionTimeoutMillis: 60000,
      keepAlive: true, ssl: process.env.DATABASE_SSL === 'off' ? false : undefined });
    pool.on('error', e => console.error('pool error (ignored):', e.message)); // an unhandled pool error would kill the server
    store = resilient(postgres(pool));
  } else {
    console.warn('DATABASE_URL is not set: using the memory store (data is lost on restart).');
    store = memory();
  }
  // listen first so the platform sees a healthy server; set the schema up in the background until the database answers
  const ready = (async () => {
    for (let i = 1; ; i++) {
      try { await store.init(); console.log('database ready'); return; }
      catch (e) { console.error(`database init failed (${e.message}); retry ${i}`); await new Promise(r => setTimeout(r, 5000)); }
    }
  })();
  ready.then(() => { // drop expired account sessions now and every 6 hours
    const sweep = () => store.sweepSessions(SESSION_MS).then(n => { if (n) console.log('expired sessions removed:', n); }).catch(e => console.error('session sweep failed:', e.message));
    sweep(); setInterval(sweep, 6 * 36e5).unref();
  });
  const port = Number(process.env.PORT) || 3000;
  server=createApp(store, ready).listen(port, '0.0.0.0', () => console.log(`MIZAN group server on :${port} (${store.kind})`));
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { APP_CSP, appDay, clientIp, validRange, validCycle, createApp, bestMember, validSnapshot, validCriteria, resilient };
