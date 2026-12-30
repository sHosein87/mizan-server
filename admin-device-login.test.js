'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { createApp } = require('./index');
const { memory } = require('./storage');

test('simultaneous first admin logins create exactly one primary device', async () => {
  const previousKey = process.env.ADMIN_KEY;
  process.env.ADMIN_KEY = 'test-admin-key';
  const store = memory();
  const server = createApp(store, Promise.resolve(), {
    noScheduler: true,
    push: { enabled: () => false },
    rateMult: 100
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    const login = label => fetch(base + '/api/admin/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: 'test-admin-key', label })
    });
    const responses = await Promise.all([login('device A'), login('device B')]);
    const results = await Promise.all(responses.map(async response => {
      assert.equal(response.status, 200);
      return response.json();
    }));
    assert.equal(results.filter(result => result.primary && !result.pending).length, 1);
    assert.equal(results.filter(result => result.pending && !result.primary).length, 1);
    const devices = await store.kvList('adm:');
    assert.equal(devices.length, 2);
    assert.equal(devices.filter(device => JSON.parse(device.v).primary && JSON.parse(device.v).approved).length, 1);
  } finally {
    server.close();
    server.closeAllConnections?.();
    if (previousKey === undefined) delete process.env.ADMIN_KEY;
    else process.env.ADMIN_KEY = previousKey;
  }
});

test('ADMIN_RESET works once per value: leaving it set does not keep resetting; a new value resets again', async () => {
  const keep = { k: process.env.ADMIN_KEY, r: process.env.ADMIN_RESET };
  process.env.ADMIN_KEY = 'test-admin-key';
  const store = memory();
  const server = createApp(store, Promise.resolve(), { noScheduler: true, push: { enabled: () => false }, rateMult: 100 });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const login = label => fetch(base + '/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: 'test-admin-key', label }) }).then(r => r.json());
  try {
    assert.equal((await login('old phone')).primary, true);
    assert.equal((await login('new phone')).pending, true, 'without a reset the second device waits');
    process.env.ADMIN_RESET = '1';
    assert.equal((await login('after clear data')).primary, true, 'the reset forgets old devices');
    assert.equal((await login('someone else')).pending, true, 'still set, but it only works once');
    assert.equal((await store.kvList('adm:')).length, 2);
    process.env.ADMIN_RESET = '2';
    assert.equal((await login('next time')).primary, true, 'a new value resets again');
  } finally {
    server.close(); server.closeAllConnections?.();
    for (const [n, v] of [['ADMIN_KEY', keep.k], ['ADMIN_RESET', keep.r]]) v === undefined ? delete process.env[n] : process.env[n] = v;
  }
});
