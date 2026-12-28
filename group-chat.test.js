'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { createApp } = require('./index');
const { memory } = require('./storage');
test('owner shares a messenger link; members see it; bad links are refused; rules survive', async t => {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false } });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = async (path, method, payload, status = 200) => {
    const res = await fetch(base + '/api/' + path + '?_m=' + method, { method: 'POST', body: JSON.stringify(payload) });
    const data = await res.json(); assert.equal(res.status, status, data.error); return data;
  };
  const auth = m => ({ id: m.memberId, token: m.token });
  const owner = await call('groups', 'POST', { displayName: 'مدیر', name: 'نمونه', kind: 'general' });
  const today = new Date().toISOString().slice(0, 10);
  for (const bad of ['http://t.me/x', 'https://evil.example/t.me', 'javascript:alert(1)', 'https://user:p@t.me/x', 'https://t.me.evil.com/x'])
    await call('group', 'PUT', { auth: auth(owner), chat: bad }, 400);
  await call('group', 'PUT', { auth: auth(owner), chat: 'https://t.me/+abc123' });
  await call('group', 'PUT', { auth: auth(owner), rules: [{ k: 'counter', n: 'صلوات', g: 100, w: 100 }] });
  const g = await call('group', 'GET', { auth: auth(owner), today });
  assert.equal(g.rules.chat, 'https://t.me/+abc123', 'kept when other rules are saved');
  assert.equal(g.rules.crit.length, 1);
  await call('group', 'PUT', { auth: auth(owner), chat: null });
  assert.equal((await call('group', 'GET', { auth: auth(owner), today })).rules.chat, undefined);
});
