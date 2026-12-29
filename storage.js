'use strict';
/* Two interchangeable stores: PostgreSQL (production) and memory (tests / quick trial). */
const DAY = 864e5;
/* Backup format: one JSON object per row, using the PostgreSQL column names. mz_sessions is deliberately left out (login credentials). */
const BACKUP_KEYS = { mz_kv: ['k'], mz_groups: ['code'], mz_members: ['id'], mz_accounts: ['acct'], mz_blobs: ['acct', 'k'] };
const BACKUP_COLUMNS = {
  mz_kv: ['k', 'v'], mz_groups: ['code', 'name', 'owner', 'rules', 'kind', 'created_at'],
  mz_members: ['id', 'code', 'name', 'token_hash', 'snapshot', 'updated_at', 'created_at'],
  mz_accounts: ['acct', 'salt', 'hash', 'created_at'], mz_blobs: ['acct', 'k', 'v', 'n', 'ver', 's']
};
const BACKUP_TABLES = Object.keys(BACKUP_KEYS);

const { AsyncLocalStorage } = require('node:async_hooks');
const normalizedName = name => name.normalize('NFC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]+/g,' ').trim().toLowerCase();
function memory() {
  let tail = Promise.resolve();
  const groups = new Map(), members = new Map(), accts = new Map(), sessions = new Map(), blobs = new Map(), kv = new Map();
  return {
    kind: 'memory',
    async atomic(scope, run) {
      const previous = tail;
      let release;
      tail = new Promise(resolve => { release = resolve; });
      await previous;
      try {
        const maps = scope === 'groups' ? [groups,members] : [accts,sessions,blobs];
        const copies = structuredClone(maps);
        const related = key => scope === 'groups' && /^(sug|chr):/.test(key);
        const saved = [...kv].filter(([key]) => related(key));
        try { return await run(); }
        catch (err) {
          maps.forEach((map,i) => { map.clear(); copies[i].forEach((v,k) => map.set(k,v)); });
          for (const key of kv.keys()) if (related(key)) kv.delete(key);
          for (const [k,v] of saved) kv.set(k,v);
          throw err;
        }
      } finally { release(); }
    },
    async init() {},
    async kvGet(k) { return kv.get(k) ?? null; },
    async kvSet(k, v) { kv.set(k, v); },
    async kvDel(k) { kv.delete(k); },
    async kvList(prefix) { return [...kv].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => ({ k, v })); },
    async ping() { return true; },
    async createGroup(code, name, kind) { groups.set(code, { code, name, owner: null, rules: null, kind: kind || null, created_at: new Date().toISOString() }); },
    async setRules(code, json) { const g = groups.get(code); if (g) g.rules = json; },
    /** Operator overview: names only, never snapshots, codes or tokens. */
    async overview() {
      return [...groups.values()].map(g => ({ code: g.code, name: g.name, created: g.created_at || null, owner: g.owner,
        members: [...members.values()].filter(m => m.code === g.code).map(m => ({ id: m.id, name: m.name, updated: m.updated_at })) }));
    },
    async setOwner(code, id) { const g = groups.get(code); if (g) g.owner = id; },
    async renameGroup(code, name) { const g = groups.get(code); if (g) g.name = name; },
    async group(code) { return groups.get(code) || null; },
    async addMember(m) { members.set(m.id, { ...m, snapshot: null, updated_at: null }); },
    async count(code) { return [...members.values()].filter(m => m.code === code).length; },
    async member(id) { return members.get(id) || null; },
    async nameTaken(code, name, exceptId) {
      return [...members.values()].some(m => m.code === code && m.id !== exceptId && normalizedName(m.name) === normalizedName(name));
    },
    async setSnapshot(id, json) { const m = members.get(id); if (m) { m.snapshot = json; m.updated_at = new Date().toISOString(); } },
    async rename(id, name) { const m = members.get(id); if (m) m.name = name; },
    async members(code) { return [...members.values()].filter(m => m.code === code); },
    async removeMember(id) { members.delete(id); },
    async removeGroup(code) { groups.delete(code); },
    /** Delete a whole group atomically: members, the group itself and its per-group kv entries. */
    async dropGroup(code) {
      for (const [id, m] of members) if (m.code === code) members.delete(id);
      groups.delete(code); kv.delete('sug:' + code); kv.delete('chr:' + code);
    },
    /* accounts: only salted hashes, encrypted blobs and sessions; the server cannot read the blobs */
    async account(user) { return accts.get(user) || null; },
    async accountCount() { return accts.size; },
    async addAccount(a) { if (accts.has(a.user)) return false; accts.set(a.user, { ...a }); return true; },
    async addSession(hash, user) { sessions.set(hash, { user, seen: Date.now() }); },
    /** The account a token belongs to, or null when unknown or unused for longer than ttlMs. Use refreshes it at most once a day. */
    async session(hash, ttlMs = Infinity) {
      const x = sessions.get(hash);
      if (!x) return null;
      const age = Date.now() - x.seen;
      if (age > ttlMs) { sessions.delete(hash); return null; }
      if (age > DAY) x.seen = Date.now();
      return x.user;
    },
    async removeSession(hash) { sessions.delete(hash); },
    async sweepSessions(ttlMs) { let n = 0; for (const [h, x] of sessions) if (Date.now() - x.seen > ttlMs) { sessions.delete(h); n++; } return n; },
    async blobsSince(user, s, limit, after = null) {
      return [...blobs.values()].filter(b => b.acct === user && (b.s > s || (after!==null && b.s===s && b.k>after)) && !b.k.startsWith('b:')).sort((a,b)=>a.s-b.s || (a.k<b.k?-1:a.k>b.k?1:0)).slice(0, limit).map(b => ({ k: b.k, v: b.v, ver: b.ver, s: b.s }));
    },
    async putBlob(user, k, v, expectedVer, s) {
      const key = user + '\u0000' + k, cur = blobs.get(key);
      if ((cur?.ver || 0) !== expectedVer) return null;
      const ver = expectedVer + 1;
      blobs.set(key, { acct: user, k, v, ver, s });
      return ver;
    },
    async listBlobs(user, prefix) { return [...blobs.values()].filter(b => b.acct === user && b.k.startsWith(prefix)).map(b => ({ k: b.k, s: b.s / 1000 })).sort((a, b) => a.k.localeCompare(b.k)); },
    async getBlob(user, k) { return blobs.get(user + '\u0000' + k)?.v || null; },
    async dropBlob(user, k) { blobs.delete(user + '\u0000' + k); },
    async stats(user) {
      const mine = [...blobs.values()].filter(b => b.acct === user);
      return { keys: mine.length, days: mine.filter(b => b.k.startsWith('d:')).length, bytes: mine.reduce((a, b) => a + Buffer.byteLength(b.v, 'utf8'), 0), last: Math.max(0, ...mine.map(b => b.s)) / 1000 };
    },
    async accounts() {
      return [...accts.keys()].map(u => { const mine = [...blobs.values()].filter(b => b.acct === u); return { user: u, created: null, keys: mine.length, days: mine.filter(b => b.k.startsWith('d:')).length, bytes: mine.reduce((a, b) => a + Buffer.byteLength(b.v, 'utf8'), 0), last: Math.max(0, ...mine.map(b => b.s)) / 1000 }; });
    },
    async usage(user) {
      const mine = [...blobs.values()].filter(b => b.acct === user);
      return { keys: mine.length, bytes: mine.reduce((a, b) => a + Buffer.byteLength(b.v, 'utf8'), 0) };
    },
    async blobInfo(user, keys) {
      const out = new Map();
      for (const k of keys) {
        const row = blobs.get(user + '\u0000' + k);
        if (row) out.set(k, { size: Buffer.byteLength(row.v, 'utf8'), ver: row.ver });
      }
      return out;
    },
    /** One page of a table in the backup format (column names of the PostgreSQL schema), ordered by primary key. Sessions are not exported. */
    async exportPage(table, after, limit) {
      const rows = {
        mz_kv: () => [...kv].map(([k, v]) => ({ k, v })),
        mz_groups: () => [...groups.values()].map(g => ({ code: g.code, name: g.name, owner: g.owner ?? null, rules: g.rules ?? null, kind: g.kind ?? null, created_at: g.created_at ?? null })),
        mz_members: () => [...members.values()].map(m => ({ id: m.id, code: m.code, name: m.name, token_hash: m.tokenHash ?? m.token_hash, snapshot: m.snapshot ?? null, updated_at: m.updated_at ?? null, created_at: null })),
        mz_accounts: () => [...accts.values()].map(a => ({ acct: a.user, salt: a.salt, hash: a.hash, created_at: null })),
        mz_blobs: () => [...blobs.values()].map(b => ({ acct: b.acct, k: b.k, v: b.v, n: Buffer.byteLength(b.v, 'utf8'), ver: b.ver, s: b.s }))
      }[table];
      if (!rows) throw new Error('unknown table ' + table);
      const key = r => BACKUP_KEYS[table].map(c => r[c]).join('\u0000');
      const sorted = rows().sort((x, y) => (key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0));
      const page = after ? sorted.filter(r => key(r) > after.join('\u0000')) : sorted;
      const out = page.slice(0, limit);
      return { rows: out, next: page.length > limit ? BACKUP_KEYS[table].map(c => out[out.length - 1][c]) : null };
    },
    async removeAccount(user) {
      accts.delete(user);
      for (const [h, x] of sessions) if (x.user === user) sessions.delete(h);
      for (const [key, b] of blobs) if (b.acct === user) blobs.delete(key);
    }
  };
}

function postgres(pool) {
  const tx = new AsyncLocalStorage();
  const q = (text, params) => (tx.getStore() || pool).query(text, params).then(r => r.rows);
  return {
    kind: 'postgres',
    inTransaction: () => !!tx.getStore(),
    async atomic(scope, run) {
      const c = await pool.connect();
      let discard;
      try {
        if (scope==='backup') {
          await c.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
        } else {
          await c.query('BEGIN');
        }
        // One lock per account. Group writes share a lock because admin routes address groups by opaque refs.
        if(scope!=='backup') await c.query('SELECT pg_advisory_xact_lock(7521, hashtext($1))', [scope]);
        const result = await tx.run(c, run);
        await c.query('COMMIT');
        return result;
      } catch (err) {
        try { await c.query('ROLLBACK'); } catch (rollback) { discard = rollback; }
        throw err;
      } finally { c.release(discard); }
    },
    async ping() { await pool.query('SELECT 1'); return true; },
    async kvGet(k) { return (await q('SELECT v FROM mz_kv WHERE k = $1', [k]))[0]?.v ?? null; },
    async kvSet(k, v) { await q('INSERT INTO mz_kv (k, v) VALUES ($1, $2) ON CONFLICT (k) DO UPDATE SET v = $2', [k, v]); },
    async kvDel(k) { await q('DELETE FROM mz_kv WHERE k = $1', [k]); },
    async kvList(prefix) { return (await q('SELECT k, v FROM mz_kv WHERE k LIKE $1', [prefix + '%'])).map(r => ({ k: r.k, v: r.v })); },
    async init() {
      await pool.query('CREATE TABLE IF NOT EXISTS mz_kv (k text PRIMARY KEY, v text NOT NULL)');
      await pool.query('CREATE TABLE IF NOT EXISTS mz_groups (code text PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())');
      await pool.query('CREATE TABLE IF NOT EXISTS mz_members (id text PRIMARY KEY, code text NOT NULL, name text NOT NULL, token_hash text NOT NULL, snapshot text, updated_at timestamptz, created_at timestamptz NOT NULL DEFAULT now())');
      await pool.query('CREATE INDEX IF NOT EXISTS mz_members_code ON mz_members (code)');
      await pool.query('ALTER TABLE mz_groups ADD COLUMN IF NOT EXISTS owner text');
      await pool.query('ALTER TABLE mz_groups ADD COLUMN IF NOT EXISTS rules text');
      await pool.query('ALTER TABLE mz_groups ADD COLUMN IF NOT EXISTS kind text');
      await pool.query('CREATE TABLE IF NOT EXISTS mz_accounts (acct text PRIMARY KEY, salt text NOT NULL, hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())');
      await pool.query('CREATE TABLE IF NOT EXISTS mz_sessions (token_hash text PRIMARY KEY, acct text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())');
      await pool.query('CREATE TABLE IF NOT EXISTS mz_blobs (acct text NOT NULL, k text NOT NULL, v text NOT NULL, n integer NOT NULL DEFAULT 0, ver integer NOT NULL, s bigint NOT NULL, PRIMARY KEY (acct, k))');
      await pool.query('CREATE INDEX IF NOT EXISTS mz_blobs_s ON mz_blobs (acct, s)');
      // session expiry: last_used is refreshed at most once a day; sessions that predate the column start with a fresh window
      await pool.query('ALTER TABLE mz_sessions ADD COLUMN IF NOT EXISTS last_used timestamptz');
      await pool.query('UPDATE mz_sessions SET last_used = now() WHERE last_used IS NULL');
    },
    async createGroup(code, name, kind) { await q('INSERT INTO mz_groups (code, name, kind) VALUES ($1, $2, $3)', [code, name, kind || null]); },
    async setOwner(code, id) { await q('UPDATE mz_groups SET owner = $2 WHERE code = $1', [code, id]); },
    async renameGroup(code, name) { await q('UPDATE mz_groups SET name = $2 WHERE code = $1', [code, name]); },
    async setRules(code, json) { await q('UPDATE mz_groups SET rules = $2 WHERE code = $1', [code, json]); },
    async overview() {
      const gs = await q('SELECT code, name, owner, created_at FROM mz_groups ORDER BY created_at');
      const ms = await q('SELECT id, code, name, updated_at FROM mz_members ORDER BY created_at');
      return gs.map(g => ({ code: g.code, name: g.name, created: g.created_at ? new Date(g.created_at).toISOString() : null, owner: g.owner,
        members: ms.filter(m => m.code === g.code).map(m => ({ id: m.id, name: m.name, updated: m.updated_at ? new Date(m.updated_at).toISOString() : null })) }));
    },
    async group(code) { return (await q('SELECT code, name, owner, rules, kind FROM mz_groups WHERE code = $1', [code]))[0] || null; },
    async addMember(m) { await q('INSERT INTO mz_members (id, code, name, token_hash) VALUES ($1, $2, $3, $4)', [m.id, m.code, m.name, m.tokenHash]); },
    async count(code) { return Number((await q('SELECT count(*) AS n FROM mz_members WHERE code = $1', [code]))[0].n); },
    async member(id) {
      const r = (await q('SELECT id, code, name, token_hash, snapshot, updated_at FROM mz_members WHERE id = $1', [id]))[0];
      return r ? { id: r.id, code: r.code, name: r.name, tokenHash: r.token_hash, snapshot: r.snapshot, updated_at: r.updated_at } : null;
    },
    async nameTaken(code, name, exceptId) {
      const rows = await q('SELECT id,name FROM mz_members WHERE code = $1', [code]);
      return rows.some(r => r.id !== exceptId && normalizedName(r.name)===normalizedName(name));
    },
    async setSnapshot(id, json) { await q('UPDATE mz_members SET snapshot = $2, updated_at = now() WHERE id = $1', [id, json]); },
    async rename(id, name) { await q('UPDATE mz_members SET name = $2 WHERE id = $1', [id, name]); },
    async members(code) {
      return (await q('SELECT id, name, snapshot, updated_at FROM mz_members WHERE code = $1 ORDER BY created_at, id', [code]))
        .map(r => ({ id: r.id, name: r.name, snapshot: r.snapshot, updated_at: r.updated_at }));
    },
    async removeMember(id) { await q('DELETE FROM mz_members WHERE id = $1', [id]); },
    async removeGroup(code) { await q('DELETE FROM mz_groups WHERE code = $1', [code]); },
    async dropGroup(code) { // one transaction: a failure part-way leaves the group exactly as it was
      if (tx.getStore()) {
        await q('DELETE FROM mz_members WHERE code = $1', [code]);
        await q('DELETE FROM mz_groups WHERE code = $1', [code]);
        await q('DELETE FROM mz_kv WHERE k = ANY($1::text[])', [['sug:' + code, 'chr:' + code]]);
        return;
      }
      const c = await pool.connect();
      try {
        await c.query('BEGIN');
        await c.query('DELETE FROM mz_members WHERE code = $1', [code]);
        await c.query('DELETE FROM mz_groups WHERE code = $1', [code]);
        await c.query('DELETE FROM mz_kv WHERE k = ANY($1::text[])', [['sug:' + code, 'chr:' + code]]);
        await c.query('COMMIT');
      } catch (e) { try { await c.query('ROLLBACK'); } catch {} throw e; }
      finally { c.release(); }
    },
    async account(user) { const r = (await q('SELECT acct, salt, hash FROM mz_accounts WHERE acct = $1', [user]))[0]; return r ? { user: r.acct, salt: r.salt, hash: r.hash } : null; },
    async accountCount() { return Number((await q('SELECT count(*) AS n FROM mz_accounts'))[0].n); },
    async addAccount(a) {
      const r = await q('INSERT INTO mz_accounts (acct, salt, hash) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING acct', [a.user, a.salt, a.hash]);
      return r.length === 1;
    },
    async addSession(hash, user) { await q('INSERT INTO mz_sessions (token_hash, acct, last_used) VALUES ($1, $2, now())', [hash, user]); },
    async session(hash, ttlMs = Infinity) {
      const r = (await q('SELECT acct, coalesce(last_used, created_at) AS seen FROM mz_sessions WHERE token_hash = $1', [hash]))[0];
      if (!r) return null;
      const age = Date.now() - new Date(r.seen).getTime();
      if (age > ttlMs) { await q('DELETE FROM mz_sessions WHERE token_hash = $1', [hash]); return null; }
      if (age > DAY) await q('UPDATE mz_sessions SET last_used = now() WHERE token_hash = $1', [hash]);
      return r.acct;
    },
    async removeSession(hash) { await q('DELETE FROM mz_sessions WHERE token_hash = $1', [hash]); },
    async sweepSessions(ttlMs) {
      return (await pool.query("DELETE FROM mz_sessions WHERE coalesce(last_used, created_at) < now() - ($1::bigint * interval '1 millisecond')", [Math.floor(ttlMs)])).rowCount;
    },
    async blobsSince(user, s, limit, after = null) {
      return (await q("SELECT k, v, ver, s FROM mz_blobs WHERE acct = $1 AND (s > $2 OR (s = $2 AND k > $4)) AND k NOT LIKE 'b:%' ORDER BY s,k LIMIT $3", [user,s,limit,after]))
        .map(r => ({ k: r.k, v: r.v, ver: Number(r.ver), s: Number(r.s) }));
    },
    async putBlob(user, k, v, expectedVer, s) {
      // optimistic concurrency: only succeeds when nobody changed the row since the client last saw it
      const r = expectedVer === 0
        ? await q('INSERT INTO mz_blobs (acct, k, v, n, ver, s) VALUES ($1, $2, $3, $5, 1, $4) ON CONFLICT DO NOTHING RETURNING ver', [user, k, v, s, Buffer.byteLength(v, 'utf8')])
        : await q('UPDATE mz_blobs SET v = $3, n = $6, ver = ver + 1, s = $5 WHERE acct = $1 AND k = $2 AND ver = $4 RETURNING ver', [user, k, v, expectedVer, s, Buffer.byteLength(v, 'utf8')]);
      return r.length ? Number(r[0].ver) : null;
    },
    async usage(user) {
      const r = (await q('SELECT count(*) AS n, coalesce(sum(octet_length(v)), 0) AS b FROM mz_blobs WHERE acct = $1', [user]))[0];
      return { keys: Number(r.n), bytes: Number(r.b) };
    },
    async listBlobs(user, prefix) { return (await q('SELECT k, s FROM mz_blobs WHERE acct = $1 AND k LIKE $2 ORDER BY k', [user, prefix + '%'])).map(r => ({ k: r.k, s: Number(r.s) / 1000 })); },
    async getBlob(user, k) { return (await q('SELECT v FROM mz_blobs WHERE acct = $1 AND k = $2', [user, k]))[0]?.v || null; },
    async dropBlob(user, k) { await q('DELETE FROM mz_blobs WHERE acct = $1 AND k = $2', [user, k]); },
    async stats(user) {
      const a = (await q('SELECT count(*) AS n, coalesce(sum(octet_length(v)), 0) AS b, coalesce(max(s), 0) AS l FROM mz_blobs WHERE acct = $1', [user]))[0];
      const d = (await q("SELECT count(*) AS n FROM mz_blobs WHERE acct = $1 AND k LIKE 'd:%'", [user]))[0];
      return { keys: Number(a.n), days: Number(d.n), bytes: Number(a.b), last: Number(a.l) / 1000 };
    },
    async accounts() { // aggregated in SQL: the blob contents and the whole table never travel to Node
      const rows = await q(`SELECT a.acct, a.created_at, count(b.k) AS keys, count(*) FILTER (WHERE b.k LIKE 'd:%') AS days,
          coalesce(sum(octet_length(b.v)), 0) AS bytes, coalesce(max(b.s), 0) AS last
        FROM mz_accounts a LEFT JOIN mz_blobs b ON b.acct = a.acct GROUP BY a.acct, a.created_at ORDER BY a.created_at`);
      return rows.map(r => ({ user: r.acct, created: r.created_at ? new Date(r.created_at).toISOString() : null, keys: Number(r.keys), days: Number(r.days), bytes: Number(r.bytes), last: Number(r.last) / 1000 }));
    },
    async blobInfo(user, keys) {
      const rows = await q('SELECT k, octet_length(v) AS n, ver FROM mz_blobs WHERE acct = $1 AND k = ANY($2::text[])', [user, keys]);
      return new Map(rows.map(r => [r.k, { size: Number(r.n), ver: Number(r.ver) }]));
    },
    /** One page of a table in the backup format, in primary-key order (keyset pagination, so memory stays flat). Sessions are not exported. */
    async exportPage(table, after, limit) {
      const cols = BACKUP_KEYS[table];
      if (!cols) throw new Error('unknown table ' + table);
      const where = after ? 'WHERE (' + cols.join(', ') + ') > (' + cols.map((_, i) => '$' + (i + 1)).join(', ') + ')' : '';
      const rows = await q(`SELECT * FROM ${table} ${where} ORDER BY ${cols.join(', ')} LIMIT ${Number(limit) + 1}`, after || []);
      const out = rows.slice(0, limit).map(r => { for (const c of ['created_at', 'updated_at']) if (r[c] instanceof Date) r[c] = r[c].toISOString(); if (typeof r.s === 'string') r.s = Number(r.s); return r; });
      return { rows: out, next: rows.length > limit ? cols.map(c => out[out.length - 1][c]) : null };
    },
    /** Restore rows produced by exportPage. Never overwrites: rows whose primary key already exists are left alone. Returns the number inserted. */
    async importRows(table, rows) {
      const cols = BACKUP_COLUMNS[table];
      if (!cols) throw new Error('unknown table ' + table);
      let n = 0;
      for (const r of rows) {
        const res = await (tx.getStore() || pool).query(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map((_, i) => '$' + (i + 1)).join(', ')}) ON CONFLICT DO NOTHING`, cols.map(c => r[c] ?? null));
        n += res.rowCount;
      }
      return n;
    },
    async removeAccount(user) {
      await q('DELETE FROM mz_blobs WHERE acct = $1', [user]);
      await q('DELETE FROM mz_sessions WHERE acct = $1', [user]);
      await q('DELETE FROM mz_accounts WHERE acct = $1', [user]);
    }
  };
}

module.exports = { memory, postgres, BACKUP_TABLES, BACKUP_COLUMNS, BACKUP_KEYS };
