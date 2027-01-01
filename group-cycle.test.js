'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp, validCycle, appDay } = require('./index');
const { memory } = require('./storage');

test('validCycle accepts only supported periods, calendars, and a valid 40-day anchor', () => {
  assert.deepEqual(validCycle({ period: 'week', calendar: 'jalali' }), { period: 'week', calendar: 'jalali' });
  assert.deepEqual(validCycle({ period: 'month', calendar: 'hijri' }), { period: 'month', calendar: 'hijri', hijriOffset: 0 });
  assert.deepEqual(validCycle({ period: 'forty', calendar: 'gregorian', anchor: '2027-01-01' }),
    { period: 'forty', calendar: 'gregorian', anchor: '2027-01-01' });
  const tomorrow = new Date(appDay() + 'T12:00:00Z');
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const futureAnchor = tomorrow.toISOString().slice(0, 10);
  for (const value of [
    { period: 'year', calendar: 'jalali' },
    { period: 'week', calendar: 'solar' },
    { period: 'month', calendar: 'hijri', hijriOffset: 3 },
    { period: 'forty', calendar: 'hijri' },
    { period: 'forty', calendar: 'hijri', anchor: '2027-02-30' },
    { period: 'forty', calendar: 'hijri', anchor: futureAnchor },
    null
  ]) assert.equal(validCycle(value), null);
});

test('group owner can configure an automatic reset cycle and it survives unrelated rule updates', async t => {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = async (path, method, payload, status = 200) => {
    const res = await fetch(base + '/api/' + path + '?_m=' + method, {
      method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(payload)
    });
    const data = await res.json();
    assert.equal(res.status, status, data.error);
    return data;
  };
  const auth = member => ({ id: member.memberId, token: member.token });
  const owner = await call('groups', 'POST', { name: 'گروه', displayName: 'مدیر', kind: 'religious' });
  const cycle = { period: 'forty', calendar: 'hijri', hijriOffset: 0, anchor: '2027-01-01' };
  await call('group', 'PUT', { auth: auth(owner), cycle });
  let group = await call('group', 'GET', { auth: auth(owner) });
  assert.deepEqual(group.rules.cycle, cycle);
  await call('group', 'PUT', { auth: auth(owner), showPrayer: true });
  group = await call('group', 'GET', { auth: auth(owner) });
  assert.deepEqual(group.rules.cycle, cycle, 'unrelated rule updates preserve cycle configuration');
  await call('group', 'PUT', { auth: auth(owner), cycle: { period: 'forty', calendar: 'hijri' } }, 400);
  const guest = await call('join', 'POST', { code: owner.code, displayName: 'عضو' });
  await call('group', 'PUT', { auth: auth(guest), cycle: { period: 'month', calendar: 'gregorian' } }, 403);
  await call('group', 'PUT', { auth: auth(owner), cycle: null });
  group = await call('group', 'GET', { auth: auth(owner) });
  assert.equal(group.rules.cycle, undefined);
});
