'use strict';
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
const section = (a, b) => code.slice(code.indexOf('/* MIZAN — ' + a), code.indexOf('/* MIZAN — ' + b));

/** The real fasting section on the real date/data model; the DOM-only picker glue (M.dpChange) is stubbed per test. */
async function page(savedCal) {
  const store = savedCal ? { 'mizan-fast-cal': savedCal } : {};
  const ctx = { window: {}, self: {}, navigator: {}, URL, Intl, console: { error() {} }, setInterval() {}, setTimeout() {}, clearTimeout() {}, addEventListener() {},
    document: { querySelector: () => null }, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem() {} } };
  vm.runInNewContext(section('core utilities', 'colour themes') + section('data model', 'shared UI') + section('daily dashboard', 'monthly and 40-day reports'), ctx);
  const M = ctx.window.M; await M.load(); M.mod = k => k === 'prayer';
  vm.runInNewContext(section('fasting journal', 'bootstrap and routing'), { M, document: ctx.document, localStorage: ctx.localStorage });
  const dom = { html: '', toasts: [] };
  M.render = () => M.renderFasting({ set innerHTML(h) { dom.html = h; } });
  M.toast = t => dom.toasts.push(t);
  M.render();
  return { M, dom, store, choose: async v => { M.dpChange = () => ({ value: v }); await M.fastingEvents.change({ target: { dataset: {} } }); },
    click: async dataset => M.fastingEvents.click({ target: { closest: sel => sel === '[data-fast-cal]' ? (dataset.fastCal ? { dataset } : null) : (dataset.fast ? { dataset } : null) } }) };
}

test('the fasting page defaults to the Hijri calendar and offers Jalali as an alternative', async () => {
  const { M, dom } = await page();
  assert.ok(!/type="date"/.test(dom.html) && /data-dp /.test(dom.html));
  assert.match(dom.html, /data-cal="hijri"/); assert.match(dom.html, /aria-pressed="true" data-fast-cal="hijri"/);
  const h = M.toHijri(M.today(0));
  assert.match(dom.html, new RegExp(`value="${h.hm}" selected>${M.HIJRI_MONTHS[h.hm - 1]}<`), 'Hijri month names');
  assert.ok(dom.html.includes(M.fmtHijri(M.today(0), { weekday: true, year: true })) && dom.html.includes('معادل ' + M.fmtDate(M.today(0), { year: true })), 'spelled out in both calendars');
});

test('switching to Jalali is remembered and changes the picker and the history labels', async () => {
  const { M, dom, store, click, choose } = await page();
  await choose(M.addDays(M.today(0), -3)); await click({ fast: 'qada' });
  assert.ok(dom.html.includes(M.fmtHijri(M.addDays(M.today(0), -3), { year: true })), 'history in Hijri');
  await click({ fastCal: 'jalali' });
  assert.equal(store['mizan-fast-cal'], 'jalali'); assert.match(dom.html, /data-cal="jalali"/);
  assert.ok(dom.html.includes(M.fmtDate(M.addDays(M.today(0), -3), { year: true })), 'history in Jalali');
  const { dom: d2 } = await page('jalali'); assert.match(d2.html, /data-cal="jalali"/, 'read back at start-up');
});

test('a chosen date is recorded for that day; nothing is recorded for a future date', async () => {
  const { M, dom, choose, click } = await page();
  const past = M.addDays(M.today(0), -40);
  await choose(past); await click({ fast: 'optional' });
  assert.equal(M.value(past, '_fast'), 'optional');
  M.dpChange = () => ({ value: '' }); await M.fastingEvents.change({ target: { dataset: {} } });  // "no date" result is ignored
  assert.equal(M.value(M.today(0), '_fast'), undefined);
});

test('the date picker resolves days in each calendar, clamps long days and refuses dates after max', async () => {
  const ctx = { window: {}, self: {}, navigator: {}, URL, Intl, console: { error() {} }, setInterval() {}, setTimeout() {}, clearTimeout() {}, document: {}, addEventListener() {}, localStorage: { getItem: () => null, setItem() {} } };
  vm.runInNewContext(section('core utilities', 'colour themes') + section('data model', 'shared UI'), ctx); const M = ctx.window.M; await M.load();
  const today = M.todayKey();
  assert.equal(M.dpResolve({ cal: 'hijri', y: 1447, m: 9, d: 1 }).value, '2026-02-19'); // Iran: one day after Umm al-Qura
  assert.equal(M.dpResolve({ cal: 'jalali', y: 1404, m: 11, d: 29 }).value, M.fromJalali(1404, 11, 29));
  const r = M.dpResolve({ cal: 'hijri', y: 1447, m: 2, d: 30 }); assert.equal(r.clamped, M.hMonthLength(1447, 2) === 29);
  assert.ok(M.dpResolve({ cal: 'jalali', y: M.toJalali(today).jy + 1, m: 1, d: 1, max: today }).future);
  const html = M.datePicker({ name: 'e', value: '', cal: 'hijri', none: true, noneLabel: 'بدون روز پایان' });
  assert.match(html, /name="e" value=""/); assert.match(html, /data-dp-none checked/); assert.match(html, /data-dp-part="d" disabled/); assert.match(html, /class="grid3" hidden/, 'no placeholder date is shown for "no date"');
  assert.match(M.datePicker({ name: 's', value: '2026-02-18', cal: 'hijri' }), /name="s" value="2026-02-18"/);
});
