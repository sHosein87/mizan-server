'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createApp } = require('./index');
const { memory } = require('./storage');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');

async function boot(store = memory()) {
  const server = createApp(store, Promise.resolve(), { noScheduler: true, push: { enabled: () => false }, rateMult: 100 });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = async (method, path, who, payload) => {
    const headers = who ? { 'x-member': who.id, 'x-token': who.token } : {};
    const r = await fetch(base + '/api/' + path, { method, headers, body: method === 'GET' ? undefined : JSON.stringify(payload || {}) });
    return { status: r.status, body: await r.json() };
  };
  return { store, call, close: () => { server.close(); server.closeAllConnections?.(); } };
}
const make = async (call, name = 'Ali') => {
  const g = (await call('POST', 'groups', null, { name: 'G', displayName: name })).body;
  return { code: g.code, owner: { id: g.memberId, token: g.token } };
};

test('a member whose group vanished mid-request gets 401, not a 500 crash', async () => {
  const t = await boot();
  try {
    const token = 'b'.repeat(48), id = 'a'.repeat(18);
    await t.store.addMember({ id, code: 'GONE1234', name: 'Orphan', tokenHash: sha(token) }); // member row exists, group row does not
    const me = { id, token };
    assert.equal((await t.call('PUT', 'me', me, { snapshot: { v: 1, prayer: { days: {} } } })).status, 401);
    assert.equal((await t.call('GET', 'group', me)).status, 401);
    assert.equal((await t.call('PUT', 'group', me, { name: 'x' })).status, 401);
    assert.equal((await t.call('DELETE', 'group', me)).status, 401);
  } finally { t.close(); }
});

test('the owner deleting the group removes members, the group and its kv data together', async () => {
  const t = await boot();
  try {
    const { code, owner } = await make(t.call);
    const j = (await t.call('POST', 'join', null, { code, displayName: 'Reza' })).body, other = { id: j.memberId, token: j.token };
    await t.store.kvSet('sug:' + code, '{"x":1}'); await t.store.kvSet('chr:' + code, '{"day":"d"}'); await t.store.kvSet('sug:KEEP0000', 'other group');
    assert.equal((await t.call('DELETE', 'group', owner)).status, 200);
    assert.equal(await t.store.group(code), null);
    assert.equal((await t.store.members(code)).length, 0);
    assert.equal(await t.store.kvGet('sug:' + code), null); assert.equal(await t.store.kvGet('chr:' + code), null);
    assert.equal(await t.store.kvGet('sug:KEEP0000'), 'other group', "another group's data is untouched");
    assert.equal((await t.call('GET', 'group', other)).status, 401);
  } finally { t.close(); }
});

test('the last member leaving also cleans the per-group kv data', async () => {
  const t = await boot();
  try {
    const { code, owner } = await make(t.call);
    await t.store.kvSet('sug:' + code, '{"x":1}'); await t.store.kvSet('chr:' + code, '{"day":"d"}');
    assert.equal((await t.call('DELETE', 'me', owner)).status, 200);
    assert.equal(await t.store.group(code), null);
    assert.equal(await t.store.kvGet('sug:' + code), null); assert.equal(await t.store.kvGet('chr:' + code), null);
  } finally { t.close(); }
});
