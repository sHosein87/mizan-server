'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { createApp } = require('./index');
const { memory } = require('./storage');
const DAY = 864e5;

async function withClock(fn) { // move Date.now forward without touching real timers
  const real = Date.now; let offset = 0;
  Date.now = () => real() + offset;
  try { return await fn(days => { offset = days * DAY; }); } finally { Date.now = real; }
}
async function boot() {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false }, rateMult: 100 });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = async (path, payload) => { const r = await fetch(base + '/api/' + path, { method: 'POST', body: JSON.stringify(payload) }); return { status: r.status, body: await r.json() }; };
  return { server, post };
}

test('an account session expires after 90 idle days, and use keeps it alive', async () => {
  const { server, post } = await boot();
  try {
    await withClock(async at => {
      const reg = await post('acct/register', { user: 'sample', proof: 'a'.repeat(64) });
      const acct = { user: 'sample', token: reg.body.token };
      at(60);  assert.equal((await post('sync/stat', { acct })).status, 200, 'day 60: valid, and refreshed');
      at(140); assert.equal((await post('sync/stat', { acct })).status, 200, 'day 140: only 80 days since last use');
      at(231); assert.equal((await post('sync/stat', { acct })).status, 401, 'day 231: 91 idle days');
      at(232); assert.equal((await post('sync/stat', { acct })).status, 401, 'stays expired');
      const login = await post('acct/login', { user: 'sample', proof: 'a'.repeat(64) });
      assert.equal(login.status, 200, 'logging in again works');
      assert.equal((await post('sync/stat', { acct: { user: 'sample', token: login.body.token } })).status, 200);
    });
  } finally { server.close(); server.closeAllConnections?.(); }
});

test('store: sweepSessions removes only expired sessions', async () => {
  const store = memory();
  await withClock(async at => {
    await store.addSession('old', 'u'); at(50); await store.addSession('fresh', 'u');
    at(100);
    assert.equal(await store.sweepSessions(90 * DAY), 1);
    assert.equal(await store.session('old', 90 * DAY), null);
    assert.equal(await store.session('fresh', 90 * DAY), 'u');
  });
});
