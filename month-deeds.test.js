'use strict';
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
const section = (a, b) => code.slice(code.indexOf('/* MIZAN — ' + a), code.indexOf('/* MIZAN — ' + b));
async function page(seed) {
  const store = seed || {};
  const ctx = { window: {}, self: {}, navigator: {}, URL, Intl, console: { error() {} }, setInterval() {}, setTimeout() {}, clearTimeout() {}, addEventListener() {}, document: {},
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem() {} } };
  vm.runInNewContext(section('core utilities', 'colour themes') + section('data model', 'shared UI'), ctx);
  const M = ctx.window.M; await M.load();
  return M;
}

test('penalty counts only from its start day: earlier days owe nothing, the start day and later do', async () => {
  const M = await page(), it = M.state.config.items.find(i => i.id === 'h_penalty');
  M.setValue('2026-11-10', 'p_fajr', 's_missed'); M.setValue('2026-12-10', 'p_fajr', 's_missed');
  assert.equal(M.penaltyFor('2026-11-10', it).total, 4500, 'no start day: counted as before');
  it.penalty.from = '2026-12-01';
  assert.equal(M.penaltyFor('2026-11-10', it).total, 0, 'before the start');
  assert.equal(M.penaltyFor('2026-12-10', it).total, 4500, 'after the start');
  assert.equal(M.penaltyFor('2026-12-10', it).rates.from, undefined, 'the start day is not a rate');
});

test('an old penalty counter without a start day gets one when the profile is older than today', async () => {
  const M = await page(), c = M.state.config, it = c.items.find(i => i.id === 'h_penalty');
  c.createdAt = '2026-01-01'; M.setEntryPay?.('x'); M.state.days['2026-03-03'] = { e: { h_penalty: { pay: 500 } } };
  assert.equal(M.migrate(c), true);
  assert.equal(it.penalty.from, '2026-03-03', 'first paid day');
  c.createdAt = M.today(); delete it.penalty.from;
  M.migrate(c); assert.equal(it.penalty.from, undefined, 'a brand-new profile needs none');
});

test('the edit form keeps the start day and can widen it to all days', () => {
  assert.match(code, /draft\.penalty = \{ \.\.\.draft\.penalty, lazy:/);
  assert.match(code, /name="penAll"/);
});

test('every Hijri month has deeds, ids are unique per month, days are valid', async () => {
  const M = await page();
  const ctx = { M, globalThis: { }, localStorage: {} };
  const src = code.slice(code.indexOf('/* MIZAN — deeds of the month'), code.indexOf('/* MIZAN — milestones'));
  vm.runInNewContext(src, { M: Object.assign(M, { icon: () => '', esc: x => x, state: M.state, toHijri: () => ({ hy: 1448, hm: 7, hd: 15 }), todayKey: () => '2026-12-30' }) });
  for (let m = 1; m <= 12; m++) {
    const L = M.deedsOf(m); assert.ok(L.length >= 3, 'month ' + m);
    assert.equal(new Set(L.map(x => x.id)).size, L.length);
    assert.ok(L.every(x => x.t && x.d >= 0 && x.d <= 30));
  }
  assert.ok(M.deedsOf(7).some(x => x.d === 27), 'Rajab has the Mab\'ath');
  const root = {}; M.renderDeeds(root);
  assert.match(root.innerHTML, /اعمال ماه رجب/); assert.match(root.innerHTML, /data-dd="tick"/);
  assert.deepEqual(JSON.parse(JSON.stringify(M.deedsProgress())), { done: 0, total: M.deedsOf(7).length });
  M.state.config.settings.monthDeeds = { '1448-7': { fast: true } };
  assert.equal(M.deedsProgress().done, 1);
});

test('the tool is in the tools hub for religious mode and its ticks use settings', () => {
  assert.match(code, /deeds: \{ label: 'اعمال ماه'[^}]*mod: 'prayer', parent: 'tools'/);
  assert.match(code, /view!=='deeds'\)M\.deedsLeave/);
});

test('system colour: Android hands over its Material You colour and the page can read the browser accent', () => {
  assert.match(code, /look==='system'/); assert.match(code, /mizanSystemAccent/); assert.match(code, /AccentColor/);
  const j = fs.readFileSync(__dirname + '/native/android/MainActivity.java', 'utf8');
  assert.match(j, /system_accent1_600/); assert.match(j, /SDK_INT >= 31/);
});

test('Windows shell rounds its frameless window on Windows 11 only (no clipping region)', () => {
  const c = fs.readFileSync(__dirname + '/native/windows/Chrome.cs', 'utf8');
  assert.match(c, /DwmSetWindowAttribute\(Handle, 33, ref round, 4\)/); assert.doesNotMatch(c, /SetWindowRgn|CreateRoundRectRgn/, 'a clipping region cut the page off on Windows 10');
});

test('staying in wudu: a nightly yes/no item, default for new religious profiles and counted only from the day it is added for existing ones', async () => {
  const M = await page(), c = M.defaultConfig();
  const w = c.items.find(i => i.id === 'h_wudu');
  assert.ok(w && w.type === 'bool' && w.name === 'دائم‌الوضو بودن' && w.catId === 'c_worship' && !w.start, 'new profile: from its first day');
  // an older profile (defaults 3) gets it once, starting today, not on the past days
  const old = M.defaultConfig(); old.items = old.items.filter(i => i.id !== 'h_wudu'); old.defaults = 3; old.createdAt = '2026-01-01';
  M.upgrade(old, {});
  const got = old.items.find(i => i.id === 'h_wudu'); assert.ok(got); assert.equal(got.start, M.today());
  assert.equal(old.defaults, 4);
  const n = old.items.length; M.upgrade(old, {}); assert.equal(old.items.length, n, 'only once');
  // a general-mode profile does not get a worship item
  const gen = M.defaultConfig(); gen.items = gen.items.filter(i => i.id !== 'h_wudu'); gen.defaults = 3; gen.settings.profile = { mode: 'general' };
  M.upgrade(gen, {}); assert.ok(!gen.items.some(i => i.id === 'h_wudu'));
});
