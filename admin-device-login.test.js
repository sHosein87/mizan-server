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
