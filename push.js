'use strict';
/* Web Push for prayer reminders. Anonymous: a device subscribes with its push endpoint, a random secret (only the hash is kept)
   and what the scheduler needs — coordinates, time zone, "adhan" on/off, "late reminder" minutes, and (only with late reminders or explicit skip preference)
   which of today's prayers the device has recorded. No account, name or other data is stored.
   VAPID keys come from VAPID_PUBLIC / VAPID_PRIVATE env vars, or are generated once and kept in the database. */
const crypto = require('crypto');
const { isDate } = require('./dates');
const { times, dateIn } = require('./prayertimes');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const NAMES = { fajr: 'صبح', dhuhr: 'ظهر', asr: 'عصر', maghrib: 'مغرب', isha: 'عشا' };
const KEYS = Object.keys(NAMES), MAX_SUBS = Number(process.env.MAX_PUSH) || 500;
const ADHAN_WINDOW = 12 * 60000, LATE_WINDOW = 20 * 60000;

/* The server POSTs to whatever endpoint a device registers, so only the browsers' own push services are accepted (anything else
 * would let a client aim our server at arbitrary hosts). Chrome/Brave/Samsung/Vivaldi: FCM (fcm.googleapis.com or jmtNN.google.com/fcm/send/); Firefox/Zen: Mozilla autopush;
 * Edge: WNS; Safari/iOS: Apple. Domains match themselves and their subdomains. Extra domains: PUSH_HOSTS_EXTRA="a.example,b.example". */
const PUSH_HOSTS = ['fcm.googleapis.com', 'push.services.mozilla.com', 'notify.windows.com', 'push.apple.com'];
const MAX_ENDPOINT = 700; // same limit the subscription handler applies
function pushHostOk(endpoint, extra = process.env.PUSH_HOSTS_EXTRA) {
  // checked on the raw string: new URL() silently strips tabs/newlines and trims control characters, which would hide them
  if (typeof endpoint !== 'string' || endpoint.length > MAX_ENDPOINT || /[\u0000-\u0020\u007f-\u009f]/.test(endpoint)) return false;
  let u;
  try { u = new URL(endpoint); } catch { return false; }
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return false;
  const host = u.hostname.toLowerCase();
  // some Chromium builds get Google's FCM front-end under a numbered host, e.g. https://jmt17.google.com/fcm/send/...
  if (/^jmt\d{1,3}\.google\.com$/.test(host) && u.pathname.startsWith('/fcm/send/')) return true;
  const allowed = PUSH_HOSTS.concat(String(extra || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean));
  return allowed.some(d => host === d || host.endsWith('.' + d));
}

function createPush({ store, send, HttpError, limited, after = Promise.resolve(), loadLib = () => require('web-push') }) {
  const subs = new Map(), pending = new Map();
  async function serialized(id, run) {
    const next=(pending.get(id)||Promise.resolve()).catch(()=>{}).then(run);
    pending.set(id,next);
    try {return await next;} finally {if(pending.get(id)===next) pending.delete(id);}
  }
  let lib = null, vapid = null, initErr = '';
  const ready = (async () => {
    await after.catch(() => {});
    try { lib = loadLib(); } catch (e) { initErr = 'web-push نصب نشده است (npm install).'; return; }
    try {
      let pub = process.env.VAPID_PUBLIC, priv = process.env.VAPID_PRIVATE;
      if (!pub || !priv) {
        const saved = await store.kvGet('vapid');
        if (saved) ({ publicKey: pub, privateKey: priv } = JSON.parse(saved));
        else { const k = lib.generateVAPIDKeys(); pub = k.publicKey; priv = k.privateKey; await store.kvSet('vapid', JSON.stringify(k)); }
      }
      vapid = { pub, priv };
      lib.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@mizan.invalid', pub, priv);
      for (const r of await store.kvList('push:')) { try { subs.set(r.k.slice(5), JSON.parse(r.v)); } catch {} }
    } catch (e) { initErr = e.message; lib = null; }
  })();
  const transport = send || ((sub, payload, opt) => lib.sendNotification(sub, payload, opt));
  const save = rec => store.kvSet('push:' + rec.id, JSON.stringify(rec));
  const validTz = tz => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch { return false; } };
  const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;

  function cfgOf(c) {
    if (!c || !num(c.lat, -66, 66) || !num(c.lng, -180, 180) || typeof c.tz !== 'string' || !validTz(c.tz)) throw new HttpError(400, 'مکان یا منطقهٔ زمانی نامعتبر است.');
    const late = [0, 30, 60, 90].includes(c.late) ? c.late : 0;
    const delay = v => Number.isInteger(v) && v>=0 && v<=180 ? v : -1;
    return { lat: c.lat, lng: c.lng, tz: c.tz, asrDelay:delay(c.asrDelay), ishaDelay:delay(c.ishaDelay), adhan: !!c.adhan, late, place: String(c.place || '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 60) };
  }
  const auth = raw => {
    const rec = subs.get(String(raw.id || ''));
    if (!rec || !raw.secret || sha(String(raw.secret)) !== rec.sec) throw new HttpError(403, 'اشتراک اعلان پیدا نشد یا اجازه ندارید.');
    return rec;
  };

  async function handle(path,method,raw,ip) {
    const id=typeof raw?.sub?.endpoint==='string'?sha(raw.sub.endpoint).slice(0,32):String(raw?.id||'');
    return serialized(id,()=>execute(path,method,raw,ip));
  }
  async function execute(path, method, raw, ip) {
    await ready;
    if (path === '/api/push/key' && method === 'GET') return { enabled: !!lib, key: vapid?.pub || null, error: lib ? '' : initErr };
    if (!lib) throw new HttpError(503, 'اعلان واقعی روی این سرور فعال نیست: ' + initErr);
    if (limited(ip, 'push', 30)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
    if (path === '/api/push/sub' && method === 'PUT') {
      const s = raw.sub, secret = String(raw.secret || '');
      if (!s || typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint) || s.endpoint.length > 700 || typeof s.keys?.p256dh !== 'string' || typeof s.keys?.auth !== 'string' || s.keys.p256dh.length > 200 || s.keys.auth.length > 100) throw new HttpError(400, 'اشتراک نامعتبر است.');
      if (secret.length < 16 || secret.length > 80) throw new HttpError(400, 'کلید اشتراک نامعتبر است.');
      if (!pushHostOk(s.endpoint)) {
        console.warn('push: endpoint host not allowed:', (() => { try { return new URL(s.endpoint).hostname.slice(0, 80); } catch { return 'unparsable'; } })());
        throw new HttpError(400, 'سرویس اعلان این مرورگر روی این سرور پشتیبانی نمی‌شود.');
      }
      const cfg = cfgOf(raw.cfg), id = sha(s.endpoint).slice(0, 32), old = subs.get(id);
      if (old && old.sec !== sha(secret)) throw new HttpError(403, 'این دستگاه قبلاً با کلید دیگری ثبت شده است.');
      if (!old && subs.size >= MAX_SUBS) throw new HttpError(403, 'ظرفیت اعلان این سرور پر است.');
      const rec = { id, sec: sha(secret), sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, cfg, done: (cfg.late || raw.cfg.skipRecorded===true) ? old?.done || null : null, fired: old?.fired || [], fail: 0, created: old?.created || Date.now() };
      await save(rec); subs.set(id, rec);
      return { ok: true, id };
    }
    if (path === '/api/push/sub' && method === 'DELETE') { const rec = auth(raw); await store.kvDel('push:' + rec.id); subs.delete(rec.id); return { ok: true }; }
    if (path === '/api/push/done' && method === 'PUT') {
      const rec = auth(raw), date = String(raw.date || '');
      if (!isDate(date) || !Array.isArray(raw.done)) throw new HttpError(400, 'درخواست نامعتبر است.');
      const updated={...rec,done:{date,list:raw.done.filter(k=>KEYS.includes(k))}}; await save(updated); subs.set(rec.id,updated);
      return { ok: true };
    }
    if (path === '/api/push/test' && method === 'POST') {
      const rec = auth(raw);
      if (limited(ip, 'pushtest', 4)) throw new HttpError(429, 'تلاش‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.');
      try { await transport(rec.sub, JSON.stringify({ title: 'میزان', body: 'اعلان آزمایشی: اعلان واقعی روی این دستگاه فعال است ✓', tag: 'mizan-test' }), { TTL: 120 }); } catch (e) { throw new HttpError(502, 'ارسال به سرویس اعلان مرورگر انجام نشد (' + (e.statusCode || e.message) + ').'); }
      return { ok: true };
    }
    return undefined;
  }

  /** Called every 30 s: sends what is due in the current window. */
  async function tick(now = Date.now()) {
    await ready;
    if (!lib) return 0;
    let sent = 0;
    for (const id of [...subs.keys()]) {
      const cur=subs.get(id);
      if(!cur || (!cur.cfg.adhan && !cur.cfg.late)) continue; // nothing to send: skip the per-device queue entirely
      await serialized(id,async()=>{
      const rec=subs.get(id);
      if(!rec || (!rec.cfg.adhan && !rec.cfg.late)) return;
      const c=rec.cfg;
      const today=dateIn(now,c.tz);
      const yesterday=new Date(Date.parse(today+'T00:00:00Z')-86400000).toISOString().slice(0,10);
      for(const date of [yesterday,today]) {
      const t=times(date,c.lat,c.lng,c.tz,c);
      const due = [];
      for (const k of KEYS) {
        const at = t[k];
        const other=({dhuhr:'asr',maghrib:'isha',asr:'dhuhr',isha:'maghrib'})[k];
        const together=other && t[other]===at && !(rec.done?.date===date && rec.done.list.includes(other));
        const second=k==='asr'||k==='isha';
        const label=together ? 'یادآوری نماز '+NAMES[k]+' و '+NAMES[other] : second ? 'یادآوری نماز '+NAMES[k] : 'وقت اذان '+NAMES[k]+' است';
        if (c.adhan && !(together && second) && now >= at && now < at + ADHAN_WINDOW && !(rec.done?.date === date && rec.done.list.includes(k))) due.push([k, 'a', `${label}${c.place ? ' (' + c.place + ')' : ''}.`]);
        if (c.late && now >= at + c.late * 60000 && now < at + c.late * 60000 + LATE_WINDOW && !(rec.done?.date === date && rec.done.list.includes(k)))
          due.push([k, 'l', `نماز ${NAMES[k]} هنوز ثبت نشده است.`]);
      }
      for (const [k,kind,body] of due) {
        const first=kind==='a' && k==='asr' && t.asr===t.dhuhr?'dhuhr':
          kind==='a' && k==='isha' && t.isha===t.maghrib?'maghrib':k;
        const key=date+':'+kind+first;
        if(rec.fired.includes(key)) continue;
        try {
          await transport(rec.sub, JSON.stringify({title:'میزان — '+NAMES[k],body,tag:'mizan-'+date+'-'+kind+first}),{TTL:600,urgency:'high'});
        } catch(e) {
          if(e.statusCode===404 || e.statusCode===410){
            await store.kvDel('push:'+id); subs.delete(id); return;
          }
          continue; // retry on the next tick, only while this reminder is still timely
        }
        sent++;
        rec.fired=[...rec.fired,key].slice(-30);
        await save(rec);
      }
      }
      });
    }
    return sent;
  }
  const start = () => { const h = setInterval(() => tick().catch(e => console.error('push tick', e.message)), 30000); h.unref(); return h; };
  return { handle, tick, start, ready, count: () => subs.size, enabled: () => !!lib };
}
module.exports = { createPush, pushHostOk };
