'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createApp, bestMember, resilient } = require('./index');
const { memory } = require('./storage');
const { pushHostOk } = require('./push');
const { times } = require('./prayertimes');

const quiet = async fn => { const w = console.warn; console.warn = () => {}; try { return await fn(); } finally { console.warn = w; } };
async function boot() {
  const store = memory();
  const server = createApp(store, Promise.resolve(), { noScheduler: true, push: { enabled: () => false }, rateMult: 100 });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = async (method, path, payload, headers = {}) => {
    const r = await fetch(base + '/api/' + path, { method, headers, body: method === 'GET' ? undefined : JSON.stringify(payload || {}) });
    return { status: r.status, body: await r.json() };
  };
  return { store, call, close: () => { server.close(); server.closeAllConnections?.(); } };
}

/* 1. resilient(): real store[k](...args) calls, retry only on transient errors */
const ECONNRESET = () => Object.assign(new Error('read ECONNRESET'), { code: 'ECONNRESET' });
const fake = failures => {
  const s = { kind: 'fake', calls: 0, base: 7, error: ECONNRESET(),
    async get(x) { this.calls++; if (this.calls <= failures) throw this.error; return this.base + x; } }; // `this` proves the call is made on the store
  s.ping = async () => { s.calls++; throw s.error; }; // ping is passed through as is (storage.js never uses `this`), so it must not rely on it
  return s;
};

test('resilient: retries ECONNRESET and returns the real result with the right arguments and receiver', () => quiet(async () => {
  const s = fake(2), r = resilient(s, 4, 1);
  assert.equal(await r.get(1), 8);
  assert.equal(s.calls, 3, 'two failures + one success');
  assert.equal(r.kind, 'fake');
}));
test('resilient: also retries on the message alone (no error code)', () => quiet(async () => {
  const s = fake(1); s.error = new Error('Connection terminated unexpectedly');
  assert.equal(await resilient(s, 4, 1).get(2), 9); assert.equal(s.calls, 2);
}));
test('resilient: does not retry a non-transient error, gives up after `tries`, never retries ping', () => quiet(async () => {
  const dup = fake(99); dup.error = Object.assign(new Error('duplicate key value violates unique constraint'), { code: '23505' });
  await assert.rejects(resilient(dup, 4, 1).get(1), /duplicate key/); assert.equal(dup.calls, 1);
  const down = fake(99);
  await assert.rejects(resilient(down, 3, 1).get(1), /ECONNRESET/); assert.equal(down.calls, 3);
  const probe = fake(0);
  await assert.rejects(resilient(probe, 4, 1).ping(), /ECONNRESET/); assert.equal(probe.calls, 1);
}));

/* 2. auth(): a stored hash of the wrong length must give 401, never throw from timingSafeEqual */
test('auth: malformed stored token hash is rejected with 401, a normal member still works', async () => {
  const t = await boot();
  try {
    await t.store.addMember({ id: 'a'.repeat(18), code: 'BADHASH1', name: 'X', tokenHash: 'short' });
    for (const token of ['anything', 'x'.repeat(200)])
      assert.equal((await t.call('GET', 'group', null, { 'x-member': 'a'.repeat(18), 'x-token': token })).status, 401);
    const g = (await t.call('POST', 'groups', { name: 'G', displayName: 'Ali' })).body;
    assert.equal((await t.call('GET', 'group', null, { 'x-member': g.memberId, 'x-token': g.token })).status, 200);
    assert.equal((await t.call('GET', 'group', null, { 'x-member': g.memberId, 'x-token': g.token + 'x' })).status, 401);
  } finally { t.close(); }
});

/* 4. bestMember(): empty list */
test('bestMember: empty or missing list gives null; a normal list is unchanged', () => {
  assert.equal(bestMember([]), null); assert.equal(bestMember(undefined), null);
  assert.equal(bestMember([{ id: 'only', snapshot: null }]), 'only');
});

/* 5. session(): missing acct, incomplete acct and a bad token are told apart, all still 401 */
test('account session: distinct 401 messages for missing, incomplete and invalid credentials', async () => {
  const t = await boot();
  try {
    const reg = await t.call('POST', 'acct/register', { user: 'sample', proof: 'a'.repeat(64) });
    const stat = acct => t.call('POST', 'sync/stat', acct === undefined ? {} : { acct });
    const missing = await stat(undefined), partial = [await stat({ user: 'sample' }), await stat({ token: 't' }), await stat('text'), await stat(null)];
    const bad = [await stat({ user: 'sample', token: 'nope' }), await stat({ user: 'nobody', token: reg.body.token })];
    assert.equal(missing.status, 401); assert.match(missing.body.error, /در درخواست نیست/);
    for (const r of partial.slice(0, 3)) { assert.equal(r.status, 401); assert.match(r.body.error, /ناقص/); }
    assert.equal(partial[3].status, 401); assert.match(partial[3].body.error, /در درخواست نیست/, 'null is treated as missing');
    for (const r of bad) { assert.equal(r.status, 401); assert.match(r.body.error, /نامعتبر/); assert.doesNotMatch(r.body.error, /ناقص|در درخواست/); }
    assert.equal(bad[0].body.error, bad[1].body.error, 'wrong token and unknown user are indistinguishable');
    assert.equal((await stat({ user: 'sample', token: reg.body.token })).status, 200);
  } finally { t.close(); }
});

/* 6. pushHostOk(): length and control characters */
test('pushHostOk: control characters, whitespace, overlong and non-string input are rejected', () => {
  const ok = 'https://fcm.googleapis.com/fcm/send/abc';
  assert.equal(pushHostOk(ok, ''), true);
  assert.equal(new URL('https://fcm.googl\neapis.com/x').hostname, 'fcm.googleapis.com', 'precondition: URL() alone would hide an embedded newline');
  for (const bad of ['https://fcm.googl\neapis.com/x', ok + '\r\nHost: evil.test', '\r\n' + ok, ok + '\n', 'https://fcm.googleapis.com/\tx',
    ' ' + ok, ok + ' ', 'https://fcm.googleapis.com/x y', ok + '\0', ok + '\x7f', ok + '\x85'])
    assert.equal(pushHostOk(bad, ''), false, JSON.stringify(bad));
  for (const bad of [null, undefined, 123, {}, ['https://fcm.googleapis.com/x']]) assert.equal(pushHostOk(bad, ''), false);
  const prefix = 'https://fcm.googleapis.com/fcm/send/';
  assert.equal(pushHostOk(prefix + 'a'.repeat(700 - prefix.length), ''), true, '700 characters is allowed');
  assert.equal(pushHostOk(prefix + 'a'.repeat(701 - prefix.length), ''), false, '701 is not');
  assert.equal(pushHostOk('https://push.example.org/x\r\n', 'push.example.org'), false, 'also with PUSH_HOSTS_EXTRA');
  assert.equal(pushHostOk('https://updates.push.services.mozilla.com/wpush/v2/abc', ''), true);
  assert.equal(pushHostOk('https://jmt17.google.com/fcm/send/abc', ''), true);
});

/* 7. times(): the date is validated before any astronomical work */
test('times: an invalid date throws before the calculation, a valid one still works', () => {
  for (const bad of ['2026-02-30', '2026-13-01', '2026-1-1', 'abc', '', '2026-12-20T00:00', null, undefined, 20261220])
    assert.throws(() => times(bad, 35.7, 51.4, 'Asia/Tehran'), RangeError, String(bad));
  const r = times('2026-12-20', 35.7, 51.4, 'Asia/Tehran');
  assert.ok(r && typeof r === 'object' && Object.keys(r).length >= 5);
  assert.ok(r.fajr < r.sunrise && r.sunrise < r.dhuhr && r.dhuhr < r.asr && r.asr < r.maghrib && r.maghrib < r.isha, 'prayer order');
});
