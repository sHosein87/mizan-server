'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { createApp, appDay } = require('./index');
const { memory } = require('./storage');

test('appDay follows Tehran time, not UTC', () => {
  assert.equal(appDay(Date.parse('2026-12-19T20:29:00Z')), '2026-12-19'); // 23:59 Tehran
  assert.equal(appDay(Date.parse('2026-12-19T20:31:00Z')), '2026-12-20'); // 00:01 Tehran
  assert.equal(appDay(Date.parse('2026-12-19T23:00:00Z')), '2026-12-20'); // still the 19th in UTC
});

test('cheers last until local midnight in Tehran, not until 00:00 UTC', async () => {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false }, rateMult: 100 });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = async (path, payload) => (await fetch(base + '/api/' + path, { method: 'POST', body: JSON.stringify(payload) })).json();
  const real = Date.now, at = iso => { Date.now = () => Date.parse(iso); };
  try {
    at('2026-12-19T10:00:00Z');
    const a = await post('groups', { name: 'G', displayName: 'Ali' });
    const b = await post('join', { code: a.code, displayName: 'Reza' });
    const authA = { id: a.memberId, token: a.token }, authB = { id: b.memberId, token: b.token };
    const seen = async () => (await post('group?_m=GET', { auth: authB })).cheers;

    at('2026-12-19T23:00:00Z');                       // 02:30 on the 20th in Tehran, still the 19th in UTC
    await post('group/cheer', { auth: authA, to: b.memberId });
    assert.deepEqual(await seen(), ['Ali']);
    at('2026-12-20T00:10:00Z');                       // UTC day has rolled over, Tehran day has not
    assert.deepEqual(await seen(), ['Ali'], 'still visible after UTC midnight');
    at('2026-12-20T20:31:00Z');                       // 00:01 on the 21st in Tehran
    assert.deepEqual(await seen(), [], 'gone after Tehran midnight');
  } finally { Date.now = real; server.close(); server.closeAllConnections?.(); }
});
