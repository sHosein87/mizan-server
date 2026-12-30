'use strict';
const fs = require('node:fs'), test = require('node:test'), assert = require('node:assert/strict');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');

test('a prayer whose time has not come is not expected today; recorded or past ones still are', () => {
  assert.match(code, /v === undefined && date === today && M\.notYetDue\?\.\(item, date\)\) return false;/);
  assert.match(code, /M\.notYetDue = \(item, date, now = Date\.now\(\)\) =>/);
  assert.match(code, /if \(!item\?\.prayer \|\| !NAMES\[key\] \|\| !M\.ptLoc\?\.\(\)\) return false;/, 'no location: nothing is held back');
});

test('wudu is held back until the isha time and time habits with a target hour until that hour', () => {
  assert.match(code, /item\?\.id === 'h_wudu'/); assert.match(code, /item\?\.type === 'time' && item\.deadline/);
});

test('bug hunt: the 30-day full-record milestone ignores today, and the calm page chips cannot widen the page', () => {
  assert.match(code, /M\.milestoneRuns\(d => \{ if \(d === today\) return false; const t = M\.dayStats/);
  assert.match(fs.readFileSync(__dirname + '/app.css', 'utf8'), /\.q-chips\{display:flex;min-width:0;max-width:100%;/);
});

test('auto-scroll has 20 speeds from very slow to fast, and an old saved speed keeps its real pace', () => {
  const src = code.slice(code.indexOf('/* MIZAN — reader auto-scroll:'), code.indexOf('/* MIZAN — daily money'));
  const M = {}, store = {};
  require('node:vm').runInNewContext(src, { M, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, document: {}, window: {}, globalThis: {} });
  const f = M.autoScroll.speedOf;
  assert.ok(f(1) <= 3.01 && f(1) >= 2.99, 'slowest is 3 px/s (was 24)');
  assert.ok(Math.abs(f(20) - 150) < 0.01, 'fastest is as fast as before');
  for (let s = 1; s < 20; s++) assert.ok(f(s + 1) > f(s));
  assert.match(src, /min="1" max="20"/);
  assert.match(src, /JSON\.stringify\(\{ speed, v: 2 \}\)/);
});

test('password eye: a line icon on the right edge with its own padding, so long passwords never run under it', () => {
  const css = fs.readFileSync(__dirname + '/app.css', 'utf8');
  assert.match(css, /\.has-eye input\[data-eye\]\{padding-right:2\.9rem/);
  assert.match(css, /\.pw-eye\{position:absolute;right:\.3rem/);
  assert.match(code, /b\.innerHTML = svg\(false\)/); assert.match(code, /b\.innerHTML = svg\(show\)/);
  assert.ok(!code.includes("b.textContent = '👁'"));
});

test('a pending admin device is told how to recover when the primary device is gone', () => {
  assert.match(fs.readFileSync(__dirname + '/index.js', 'utf8'), /ADMIN_RESET=1 بگذار \(دفعهٔ بعد مقدار دیگری مثل 2\)/);
});

test('a pending admin device does not stay stuck: the saved request is dropped and the key form opens again', () => {
  assert.match(code, /ex\.status === 409\) \{ forget\(\); M\.toast\('این دستگاه هنوز تأیید نشده[^']*'\); M\.serverAdmin\(\);/);
});

test('login sheets: no idle spinner, no second (browser) eye, and the first screen starts offline with an explicit account choice', () => {
  const css = fs.readFileSync(__dirname + '/app.css', 'utf8');
  assert.match(css, /\.g-progress\[hidden\],\.g-error\[hidden\]\{display:none\}/);
  assert.match(css, /::-ms-reveal/);
  assert.match(code, /next=st\.fresh\?'شروع بدون حساب \(آفلاین\)'/);
  assert.match(code, /data-o="account">ساخت حساب جدید/);
});
