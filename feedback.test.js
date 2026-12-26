'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { createApp } = require('./index'), { memory } = require('./storage');
async function boot() {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false }, rateMult: 100 });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/api/';
  const call = async (method, path, body) => { const r = await fetch(base + path, { method, headers: { 'Content-Type': 'text/plain' }, body: method === 'GET' ? undefined : JSON.stringify(body || {}) }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  return { call, close: () => server.close() };
}
test('feedback: anyone can send, only the owner reads and manages', async () => {
  process.env.ADMIN_KEY = 'k-test-123';
  const { call, close } = await boot();
  try {
    const id = 'a1b2c3d4e5f6';
    assert.equal((await call('POST', 'feedback', { id, kind: 'bug', text: '  سلام  ', contact: 'x', ver: '3.21.0', dev: 'web' })).s, 200);
    assert.equal((await call('POST', 'feedback', { id, kind: 'bug', text: 'again' })).s, 200, 'resending the same id is harmless');
    assert.equal((await call('POST', 'feedback', { id: 'zz', text: 'x' })).s, 400);
    assert.equal((await call('POST', 'feedback', { id: 'b1b2c3d4e5f6', text: '   ' })).s, 400);
    assert.equal((await call('GET', 'feedback/status?ids=' + id)).j.status[id], 'new');
    assert.equal((await call('POST', 'admin/feedback?_m=GET', { key: 'nope' })).s, 403, 'wrong key');
    const list = (await call('POST', 'admin/feedback?_m=GET', { key: 'k-test-123' })).j.items;
    assert.equal(list.length, 1); assert.equal(list[0].text, 'سلام'); assert.equal(list[0].kind, 'bug');
    assert.equal((await call('PUT', 'admin/feedback', { key: 'k-test-123', id, status: 'done' })).s, 200);
    assert.equal((await call('GET', 'feedback/status?ids=' + id)).j.status[id], 'done');
    assert.equal((await call('DELETE', 'admin/feedback', { key: 'k-test-123', id })).s, 200);
    assert.deepEqual((await call('POST', 'admin/feedback?_m=GET', { key: 'k-test-123' })).j.items, []);
  } finally { close(); delete process.env.ADMIN_KEY; }
});

test('admin devices: first login is primary, later ones need approval, key is only typed at login', async () => {
  process.env.ADMIN_KEY = 'k-test-123';
  const { call, close } = await boot();
  try {
    assert.equal((await call('POST', 'admin/login', { key: 'bad', label: 'x' })).s, 403);
    const a = (await call('POST', 'admin/login', { key: 'k-test-123', label: 'phone' })).j;
    assert.ok(a.tok && a.primary && !a.pending);
    const b = (await call('POST', 'admin/login', { key: 'k-test-123', label: 'laptop' })).j;
    assert.ok(b.tok && b.pending);
    assert.equal((await call('POST', 'admin/feedback?_m=GET', { key: 'tok:' + b.tok })).s, 409, 'pending device cannot read');
    assert.equal((await call('POST', 'admin/feedback?_m=GET', { key: 'tok:' + a.tok })).s, 200, 'primary token works without the key');
    assert.equal((await call('POST', 'admin/feedback?_m=GET', { key: 'tok:nonsense' })).s, 403);
    const list = (await call('POST', 'admin/devices?_m=GET', { key: 'tok:' + a.tok })).j.devices;
    assert.equal(list.length, 2); const pend = list.find(d => !d.approved);
    assert.equal((await call('PUT', 'admin/device', { key: 'tok:' + b.tok, id: pend.id })).s, 409, 'pending device cannot approve itself');
    assert.equal((await call('PUT', 'admin/device', { key: 'tok:' + a.tok, id: pend.id })).s, 200);
    assert.equal((await call('POST', 'admin/feedback?_m=GET', { key: 'tok:' + b.tok })).s, 200, 'approved now');
    assert.equal((await call('PUT', 'admin/device', { key: 'tok:' + b.tok, id: pend.id })).s, 403, 'only the primary manages devices');
    assert.equal((await call('DELETE', 'admin/device', { key: 'tok:' + a.tok, id: pend.id })).s, 200);
    assert.equal((await call('POST', 'admin/feedback?_m=GET', { key: 'tok:' + b.tok })).s, 403, 'removed device is out');
    assert.equal((await call('POST', 'admin/groups?_m=GET', { key: 'k-test-123' })).s, 200, 'plain key still works');
  } finally { close(); delete process.env.ADMIN_KEY; }
});
