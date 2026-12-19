'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { createApp } = require('./index');
const { memory } = require('./storage');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const sectionOf = (start, end) => html.slice(html.indexOf('/* MIZAN — ' + start), html.indexOf('/* MIZAN — ' + end));
function client() {
  const localStorage = { getItem(k) { return this[k] ?? null; }, setItem(k, v) { this[k] = v; }, removeItem(k) { delete this[k]; } };
  const ctx = { window: {}, self: {}, navigator: {}, localStorage, console: { error() {} } };
  const section = (a, b) => html.slice(html.indexOf('/* MIZAN — ' + a), html.indexOf('/* MIZAN — ' + b));
  vm.runInNewContext(section('core utilities', 'colour themes') + section('data model', 'shared UI'), ctx);
  return { M: ctx.window.M, localStorage };
}
test('individual goal and personal view-by in a religious group', async t => {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false } });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = async (path, method, payload, status = 200) => {
    const res = await fetch(base + '/api/' + path + '?_m=' + method, { method: 'POST', body: JSON.stringify(payload) });
    const data = await res.json();
    assert.equal(res.status, status, data.error);
    return data;
  };
  const auth = m => ({ id: m.memberId, token: m.token });
  const owner = await call('groups', 'POST', { displayName: 'مدیر', name: 'نمونه', kind: 'religious' });
  const { M, localStorage } = client();
  const today = '2026-12-19', start = M.addDays(today, -4);
  // validation
  await call('group', 'PUT', { auth: auth(owner), pgoal: { n: 'صلوات', t: -1, s: start } }, 400);
  await call('group', 'PUT', { auth: auth(owner), pgoal: { n: 'صلوات', t: 100, s: '2026-02-31' } }, 400);
  await call('group', 'PUT', { auth: auth(owner), rules: [{ k: 'counter', n: 'صلوات', g: 100, w: 100 }], pgoal: { n: 'صلوات', t: 1000, s: start, m: 'total' } });
  const people = [];
  for (const [name, per] of [['الف', 300], ['ب', 100]]) {
    const who = await call('join', 'POST', { code: owner.code, displayName: name });
    people.push(who);
    const d = Object.fromEntries(M.range(start, today).map(x => [x, per]));
    const prayerDays = { [today]: [1, 0, 0, 0, 0, 0, 0, 0] };
    await call('me', 'PUT', { auth: auth(who), snapshot: { v: 1, prayer: { days: prayerDays }, extras: [{ n: 'صلوات', t: 'counter', d }, { n: 'ورزش', t: 'bool', d: { [today]: name === 'ب' } }] } });
  }
  let group = await call('group', 'GET', { auth: auth(owner), today });
  assert.equal(group.rules.pgoal.t, 1000);
  assert.deepEqual(group.members.find(x => x.id === people[0].memberId).snapshot.prayer.days, {}, 'prayers hidden when rules have no prayer and showPrayer is off');
  assert.equal(group.members.find(x => x.id === people[0].memberId).snapshot.extras[0].ps, 1500);
  // day mode
  await call('group', 'PUT', { auth: auth(owner), pgoal: { n: 'صلوات', t: 200, s: start, m: 'day' } });
  group = await call('group', 'GET', { auth: auth(owner), today });
  const pd = id => group.members.find(x => x.id === id).snapshot.extras[0].pd;
  assert.deepEqual(pd(people[0].memberId), { ok: 5, of: 5 });
  assert.deepEqual(pd(people[1].memberId), { ok: 0, of: 5 });
  // client rendering
  localStorage.setItem('mizan-group', JSON.stringify({ ...auth(owner), server: base, code: owner.code, kind: 'religious', share: {} }));
  Object.assign(M, { todayKey: () => today, globalStart: () => start, icon: () => '', render() {}, overlayOpen: () => false });
  M.state.config = { settings: {}, items: [] };
  const source = sectionOf('family group:', 'Iran provinces').replace('  M.groupEvents = {', '  M.fetchBoard=refresh; M.groupEvents = {');
  vm.runInNewContext(source, { M, localStorage, addEventListener() {}, location: new URL(base), navigator: { onLine: true }, fetch, AbortController, URL, setTimeout, clearTimeout, console });
  await M.fetchBoard();
  const root = { querySelector: () => null };
  M.renderGroup(root);
  assert.match(root.innerHTML, /هدف فردی: صلوات/);
  assert.match(root.innerHTML, /۱ از ۳ نفر/);
  assert.doesNotMatch(root.innerHTML, /<strong>اول وقت<\/strong>/, 'prayer columns hidden');
  assert.match(root.innerHTML, /نمایش بر حسب: جمع صلوات \(پیش‌فرض مدیر\)/);
  const order = () => [...root.innerHTML.matchAll(/<button class="g-row [^>]*data-id="[^"]+"[^>]*>[\s\S]*?<span class="nm">([^<]+)<\/span>/g)].map(m => m[1]);
  assert.deepEqual(order().slice(0, 2), ['الف', 'ب']);
  // personal view: rank by the shared bool item "ورزش": only ب did it
  localStorage.setItem('mizan-group-view:' + owner.memberId + ':' + owner.code, 'bool|ورزش');
  M.renderGroup(root);
  assert.match(root.innerHTML, /رتبه بر اساس ورزش/);
  assert.match(root.innerHTML, /نمایش بر حسب: ورزش<\/button>/);
  assert.deepEqual(order()[0], 'ب');
  // a stale view key (item no longer shared) falls back to the manager default
  localStorage.setItem('mizan-group-view:' + owner.memberId + ':' + owner.code, 'bool|ناموجود');
  M.renderGroup(root);
  assert.match(root.innerHTML, /نمایش بر حسب: جمع صلوات \(پیش‌فرض مدیر\)/);
  // the sheet: following the manager by default, a switch enables a personal choice
  localStorage.removeItem('mizan-group-view:' + owner.memberId + ':' + owner.code);
  let sheet; M.sheet = (title, body, bind) => { sheet = { body, bind }; };
  M.render = () => {};
  await M.groupEvents.click({ target: { closest: () => ({ dataset: { g: 'view' } }) } });
  assert.match(sheet.body, /جمع صلوات/);
  assert.doesNotMatch(sheet.body, /data-pv checked/);
  const handlers = {}, radios = [{ value: 'counter|صلوات', checked: false }, { value: 'bool|ورزش', checked: false }];
  const pl = { hidden: true };
  let closed = 0;
  sheet.bind({ addEventListener: (k, fn) => handlers[k] = fn, querySelector: () => pl, querySelectorAll: () => radios }, () => closed++);
  handlers.change({ target: { dataset: { pv: '' }, checked: true } });
  assert.equal(localStorage.getItem('mizan-group-view:' + owner.memberId + ':' + owner.code), 'counter|صلوات');
  assert.equal(pl.hidden, false);
  assert.equal(radios[0].checked, true);
  handlers.change({ target: { name: 'gv', dataset: {}, value: 'bool|ورزش' } });
  assert.equal(localStorage.getItem('mizan-group-view:' + owner.memberId + ':' + owner.code), 'bool|ورزش');
  await M.groupEvents.click({ target: { closest: () => ({ dataset: { g: 'view' } }) } });
  sheet.bind({ addEventListener: (k, fn) => handlers[k] = fn, querySelector: () => pl, querySelectorAll: () => radios }, () => closed++);
  handlers.change({ target: { dataset: { pv: '' }, checked: false } });
  assert.equal(localStorage.getItem('mizan-group-view:' + owner.memberId + ':' + owner.code), null);
  assert.equal(closed, 2);
});
