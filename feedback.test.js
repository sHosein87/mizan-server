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
