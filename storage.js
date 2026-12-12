'use strict';
/* Two interchangeable stores: PostgreSQL (production) and memory (tests / quick trial). */

function memory() {
  const groups = new Map(), members = new Map();
  return {
    kind: 'memory',
    async init() {},
    async ping() { return true; },
    async createGroup(code, name) { groups.set(code, { code, name, owner: null }); },
    async setOwner(code, id) { const g = groups.get(code); if (g) g.owner = id; },
    async renameGroup(code, name) { const g = groups.get(code); if (g) g.name = name; },
    async group(code) { return groups.get(code) || null; },
    async addMember(m) { members.set(m.id, { ...m, snapshot: null, updated_at: null }); },
    async count(code) { return [...members.values()].filter(m => m.code === code).length; },
    async member(id) { return members.get(id) || null; },
    async nameTaken(code, name, exceptId) {
      return [...members.values()].some(m => m.code === code && m.id !== exceptId && m.name.toLowerCase() === name.toLowerCase());
    },
    async setSnapshot(id, json) { const m = members.get(id); if (m) { m.snapshot = json; m.updated_at = new Date().toISOString(); } },
    async rename(id, name) { const m = members.get(id); if (m) m.name = name; },
    async members(code) { return [...members.values()].filter(m => m.code === code); },
    async removeMember(id) { members.delete(id); },
    async removeGroup(code) { groups.delete(code); }
  };
}

function postgres(pool) {
  const q = (text, params) => pool.query(text, params).then(r => r.rows);
  return {
    kind: 'postgres',
    async ping() { await pool.query('SELECT 1'); return true; },
    async init() {
      await pool.query('CREATE TABLE IF NOT EXISTS mz_groups (code text PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())');
      await pool.query('CREATE TABLE IF NOT EXISTS mz_members (id text PRIMARY KEY, code text NOT NULL, name text NOT NULL, token_hash text NOT NULL, snapshot text, updated_at timestamptz, created_at timestamptz NOT NULL DEFAULT now())');
      await pool.query('CREATE INDEX IF NOT EXISTS mz_members_code ON mz_members (code)');
      await pool.query('ALTER TABLE mz_groups ADD COLUMN IF NOT EXISTS owner text');
    },
    async createGroup(code, name) { await q('INSERT INTO mz_groups (code, name) VALUES ($1, $2)', [code, name]); },
    async setOwner(code, id) { await q('UPDATE mz_groups SET owner = $2 WHERE code = $1', [code, id]); },
    async renameGroup(code, name) { await q('UPDATE mz_groups SET name = $2 WHERE code = $1', [code, name]); },
    async group(code) { return (await q('SELECT code, name, owner FROM mz_groups WHERE code = $1', [code]))[0] || null; },
    async addMember(m) { await q('INSERT INTO mz_members (id, code, name, token_hash) VALUES ($1, $2, $3, $4)', [m.id, m.code, m.name, m.tokenHash]); },
    async count(code) { return Number((await q('SELECT count(*) AS n FROM mz_members WHERE code = $1', [code]))[0].n); },
    async member(id) {
      const r = (await q('SELECT id, code, name, token_hash, snapshot, updated_at FROM mz_members WHERE id = $1', [id]))[0];
      return r ? { id: r.id, code: r.code, name: r.name, tokenHash: r.token_hash, snapshot: r.snapshot, updated_at: r.updated_at } : null;
    },
    async nameTaken(code, name, exceptId) {
      const rows = await q('SELECT id FROM mz_members WHERE code = $1 AND lower(name) = lower($2)', [code, name]);
      return rows.some(r => r.id !== exceptId);
    },
    async setSnapshot(id, json) { await q('UPDATE mz_members SET snapshot = $2, updated_at = now() WHERE id = $1', [id, json]); },
    async rename(id, name) { await q('UPDATE mz_members SET name = $2 WHERE id = $1', [id, name]); },
    async members(code) {
      return (await q('SELECT id, name, snapshot, updated_at FROM mz_members WHERE code = $1 ORDER BY created_at', [code]))
        .map(r => ({ id: r.id, name: r.name, snapshot: r.snapshot, updated_at: r.updated_at }));
    },
    async removeMember(id) { await q('DELETE FROM mz_members WHERE id = $1', [id]); },
    async removeGroup(code) { await q('DELETE FROM mz_groups WHERE code = $1', [code]); }
  };
}

module.exports = { memory, postgres };
