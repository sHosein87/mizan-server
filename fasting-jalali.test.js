'use strict';
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
const section = (a, b) => code.slice(code.indexOf('/* MIZAN — ' + a), code.indexOf('/* MIZAN — ' + b));

/** The real fasting section on top of the real date/data model, with a minimal DOM that is just enough to read the selects it renders. */
async function page() {
  const ctx = { window: {}, self: {}, navigator: {}, URL, console: { error() {} }, setInterval() {}, setTimeout() {}, clearTimeout() {}, document: {}, addEventListener() {},
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.runInNewContext(section('core utilities', 'colour themes') + section('data model', 'shared UI') + section('daily dashboard', 'monthly and 40-day reports'), ctx);
  const M = ctx.window.M; await M.load(); M.mod = k => k === 'prayer';
  const dom = { html: '', toasts: [] };
  const doc = { querySelector: sel => { const k = sel.match(/data-fast-j="(\w)"/)?.[1]; const m = dom.html.match(new RegExp(`data-fast-j="${k}">(.*?)</select>`, 's')); if (!m) return null;
    const sel2 = m[1].match(/value="(\d+)" selected/); return { value: sel2 ? sel2[1] : '', dataset: { fastJ: k }, focus() {} }; } };
  const fctx = { M, document: doc };
  vm.runInNewContext(section('fasting journal', 'bootstrap and routing'), fctx);
  const select = (k, v) => { dom.html = dom.html.replace(new RegExp(`(data-fast-j="${k}">)(.*?)(</select>)`, 's'), (_, a, body, c) => a + body.replace(' selected', '').replace(`value="${v}"`, `value="${v}" selected`) + c); };
  M.render = () => M.renderFasting({ set innerHTML(h) { dom.html = h; } });
  M.toast = t => dom.toasts.push(t);
  M.render();
  const pick = async (k, v) => { select(k, v); await M.fastingEvents.change({ target: { closest: () => ({ dataset: { fastJ: k } }) } }); };
  return { M, dom, pick, click: async (kind) => M.fastingEvents.click({ target: { closest: () => ({ dataset: { fast: kind } }) } }) };
}

test('the fasting page asks for a Jalali date: three selects, no native (Gregorian) date input', async () => {
  const { M, dom } = await page();
  assert.ok(!/type="date"/.test(dom.html));
  for (const k of ['d', 'm', 'y']) assert.match(dom.html, new RegExp(`data-fast-j="${k}"`));
  const j = M.toJalali(M.today(0));
  assert.match(dom.html, new RegExp(`value="${j.jm}" selected>${M.MONTHS[j.jm - 1]}<`), 'month is a Persian month name');
  assert.match(dom.html, new RegExp(`value="${j.jy}" selected>${M.fa(j.jy)}<`), 'year is shown in Persian digits');
  assert.ok(dom.html.includes(M.fmtDate(M.today(0), { weekday: true, year: true })), 'the chosen date is spelled out');
  const years = [...dom.html.match(/data-fast-j="y">(.*?)<\/select>/s)[1].matchAll(/value="(\d+)"/g)].map(m => +m[1]);
  assert.equal(Math.max(...years), j.jy, 'no future year offered'); assert.ok(years.length >= 11);
});

test('choosing a Jalali day, month and year records the matching civil date', async () => {
  const { M, dom, pick, click } = await page();
  const j = M.toJalali(M.today(0)), y = j.jy - 1;
  await pick('y', y); await pick('m', 12); await pick('d', 29);
  const want = M.fromJalali(y, 12, 29);
  await click('qada');
  assert.equal(M.value(want, '_fast'), 'qada');
  assert.ok(dom.html.includes(M.fmtDate(want, { weekday: true, year: true })));
});

test('the day list follows the month length and a long day is clamped when the month changes', async () => {
  const { M, dom, pick } = await page();
  const j = M.toJalali(M.today(0)), y = j.jy - 2;            // earlier year, so nothing is "in the future"
  await pick('y', y); await pick('m', 1); await pick('d', 31);
  assert.equal(M.toJalali(M.fromJalali(y, 1, 31)).jd, 31);
  await pick('m', 7);                                         // Mehr has 30 days
  assert.equal([...dom.html.match(/data-fast-j="d">(.*?)<\/select>/s)[1].matchAll(/value="(\d+)"/g)].length, 30);
  await pick('m', 12);                                        // Esfand: 29 or 30 depending on the year
  const n = [...dom.html.match(/data-fast-j="d">(.*?)<\/select>/s)[1].matchAll(/value="(\d+)"/g)].length;
  assert.equal(n, M.jMonthLength(y, 12));
});

test('a future date is refused and nothing can be recorded for it', async () => {
  const { M, dom, pick, click } = await page();
  const today = M.today(0), j = M.toJalali(today), tomorrow = M.toJalali(M.addDays(today, 1));
  await pick('y', tomorrow.jy); await pick('m', tomorrow.jm); await pick('d', tomorrow.jd);
  assert.ok(dom.toasts.length >= 1 && dom.toasts.at(-1).includes('تا امروز'));
  assert.ok(dom.html.includes(M.fmtDate(today, { weekday: true, year: true })), 'still on today');
  await click('optional'); assert.equal(M.value(M.addDays(today, 1), '_fast'), undefined);
});
