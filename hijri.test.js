'use strict';
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
const section = (a, b) => code.slice(code.indexOf('/* MIZAN — ' + a), code.indexOf('/* MIZAN — ' + b));
function load(extra = {}) {
  const store = {};
  const ctx = { window: {}, self: {}, navigator: {}, URL, Intl, console: { error() {} }, setInterval() {}, setTimeout() {}, clearTimeout() {}, document: {}, addEventListener() {},
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => delete store[k] }, ...extra };
  vm.runInNewContext(section('core utilities', 'colour themes'), ctx);
  return { M: ctx.window.M, store };
}

test('Hijri conversion matches known Umm al-Qura dates and round-trips every day for 8 years', () => {
  const { M } = load();
  assert.deepEqual({ ...M.toHijri('2026-02-18') }, { hy: 1447, hm: 9, hd: 1 });     // 1 Ramadan 1447
  assert.deepEqual({ ...M.toHijri('2026-12-22') }, { hy: 1448, hm: 7, hd: 13 });
  for (let d = '2024-01-01'; d <= '2031-12-31'; d = M.addDays(d, 1)) { const h = M.toHijri(d); assert.equal(M.fromHijri(h.hy, h.hm, h.hd), d, d); }
});

test('months have 29 or 30 days, twelve of them make a 354/355-day year, names and formatting are Persian', () => {
  const { M } = load();
  let total = 0;
  for (let m = 1; m <= 12; m++) { const n = M.hMonthLength(1447, m); assert.ok(n === 29 || n === 30, 'month ' + m); total += n; }
  assert.ok(total === 354 || total === 355);
  assert.equal(M.fmtHijri('2026-02-18', { year: true }), '۱ رمضان ۱۴۴۷');
  assert.match(M.fmtHijri('2026-02-18', { weekday: true }), /^چهارشنبه ۱ رمضان$/);
  assert.equal(M.hKey('2026-02-18'), '1447/09/01');
  assert.equal(M.HIJRI_MONTHS.length, 12);
});

test('the per-device correction shifts the date by up to two days and is clamped and remembered', () => {
  const { M, store } = load();
  M.setHijriOffset(1); assert.equal(M.toHijri('2026-02-17').hm, 9); assert.equal(M.toHijri('2026-02-17').hd, 1);
  assert.equal(store['mizan-hijri-offset'], '1');
  M.setHijriOffset(9); assert.equal(M.hijriOffset(), 2); M.setHijriOffset(-9); assert.equal(M.hijriOffset(), -2); M.setHijriOffset('x'); assert.equal(M.hijriOffset(), 0);
  M.setHijriOffset(1); const { M: M2 } = load({ localStorage: { getItem: () => '1', setItem() {}, removeItem() {} } }); assert.equal(M2.hijriOffset(), 1, 'read back at start-up');
});

test('without Intl calendar support the tabular calendar is used and stays within a day or two', () => {
  const { M } = load({ Intl: { ...Intl, DateTimeFormat: function () { throw new Error('no calendar'); } } });
  const h = M.toHijri('2026-02-18'); assert.equal(h.hy, 1447); assert.ok(h.hm === 8 && h.hd >= 29 || h.hm === 9 && h.hd <= 2);
  for (let d = '2025-01-01'; d <= '2026-12-31'; d = M.addDays(d, 1)) { const x = M.toHijri(d); assert.equal(M.fromHijri(x.hy, x.hm, x.hd), d); }
});
