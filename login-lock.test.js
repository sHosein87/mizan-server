'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { createApp } = require('./index');
const { memory } = require('./storage');

test('wrong guesses lock only the guessing IP, never the account owner', async () => {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false }, rateMult: 100 });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = (path, payload, ip) => fetch(base + '/api/' + path, { method: 'POST', headers: { 'x-forwarded-for': ip }, body: JSON.stringify(payload) });
  const good = 'a'.repeat(64), bad = 'b'.repeat(64);
  try {
    assert.equal((await post('acct/register', { user: 'victim', proof: good }, '1.1.1.1')).status, 200);
    for (let i = 0; i < 5; i++) assert.equal((await post('acct/login', { user: 'victim', proof: bad }, '6.6.6.6')).status, 401);
    assert.equal((await post('acct/login', { user: 'victim', proof: bad }, '6.6.6.6')).status, 429, 'attacker is locked');
    assert.equal((await post('acct/login', { user: 'victim', proof: good }, '6.6.6.6')).status, 429, 'attacker stays locked even with the right proof');
    assert.equal((await post('acct/login', { user: 'victim', proof: good }, '1.1.1.1')).status, 200, 'owner from another IP is unaffected');
  } finally { server.close(); server.closeAllConnections?.(); }
});
