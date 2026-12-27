'use strict';
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
const section = (a, b) => code.slice(code.indexOf('/* MIZAN — ' + a), code.indexOf('/* MIZAN — ' + b));
async function page() {
  const store = {};
  const ctx = { window: {}, self: {}, navigator: {}, URL, Intl, console: { error() {} }, setInterval() {}, setTimeout() {}, clearTimeout() {}, addEventListener() {}, document: {},
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem() {} } };
  vm.runInNewContext(section('core utilities', 'colour themes') + section('data model', 'shared UI'), ctx);
  const M = ctx.window.M; await M.load();
  // the counter is optional now: give the test user the one the «معنوی» pack would add
  M.state.config.items.push({ ...M.newItem('c_worship', 'counter'), id: 'h_penalty', name: 'صلوات مجازات', unit: 'مرتبه', step: 10, inScore: false, penalty: { ...M.PENALTY } });
  return M;
}
const D = '2026-12-26';

test('the penalty counter is not a default; it comes from the spiritual pack and existing users keep theirs', async () => {
  const M = await page(), c = M.defaultConfig();
  assert.equal(c.items.find(i => i.id === 'h_penalty'), undefined, 'not in the default config');
  c.defaults = 2; M.upgrade(c, {});
  assert.equal(c.items.find(i => i.id === 'h_penalty'), undefined, 'the upgrade does not add it either');
  assert.match(code, /\['صلوات مجازات', 'counter', 'مرتبه', null, 10, 'penalty'\]/, 'offered by the «معنوی» pack');
  assert.match(code, /flag === 'penalty' \? 'h_penalty'/);
});

test('nothing owed means nothing pending: no lazy or missed prayer, no open entry and no coverage hit', async () => {
  const M = await page(), it = M.state.config.items.find(i => i.id === 'h_penalty');
  M.setValue(D, 'p_fajr', 's_ontime'); M.setValue(D, 'p_dhuhr', 's_first');
  assert.equal(M.expected(it, D, D, '2026-01-01'), false);
  M.setValue(D, 'p_asr', 's_lazy');
  assert.equal(M.expected(it, D, D, '2026-01-01'), true, 'once something is owed it is expected');
});

test('daily target: 500 per lazy prayer, 4500 per prayer not performed, 500 when a qaza was made up', async () => {
  const M = await page(), it = M.state.config.items.find(i => i.id === 'h_penalty');
  const set = (id, s) => M.setValue(D, id, s);
  assert.deepEqual(JSON.parse(JSON.stringify(M.penaltyFor(D, it))), { lazy: 0, missed: 0, qdone: 0, recorded: 0, rates: { lazy: 500, qaza: 4000, cash: 50000 }, total: 0 });
  set('p_fajr', 's_lazy'); assert.equal(M.penaltyFor(D, it).total, 500);
  set('p_dhuhr', 's_lazy'); assert.equal(M.penaltyFor(D, it).total, 1000, 'two lazy prayers = 500 + 500');
  set('p_asr', 's_missed'); assert.equal(M.penaltyFor(D, it).total, 5500, 'one not performed = 500 + 4000');
  set('p_maghrib', 's_qdone'); assert.equal(M.penaltyFor(D, it).total, 10000, 'made-up qaza still costs 500 + 4000');
  set('p_isha', 's_ontime');
  const r = M.penaltyFor(D, it); assert.equal(r.recorded, 5); assert.equal(r.lazy, 2); assert.equal(r.missed, 1); assert.equal(r.qdone, 1);
  set('p_fajr', 's_first'); assert.equal(M.penaltyFor(D, it).total, 9500, 'delay with a reason costs nothing');
  set('p_asr', 's_ontime'); set('p_dhuhr', 's_ontime'); set('p_maghrib', 's_ontime'); assert.equal(M.penaltyFor(D, it).total, 0);
  assert.equal(M.penaltyFor('2026-12-27', it).recorded, 0, 'another day is independent');
});

test('rates are editable, excused prayers and archived/not-yet-started prayers add nothing', async () => {
  const M = await page(), it = { ...M.state.config.items.find(i => i.id === 'h_penalty'), penalty: { lazy: 100, qaza: 900 } };
  M.setValue(D, 'p_fajr', 's_missed'); M.setValue(D, 'p_dhuhr', 's_lazy');
  assert.equal(M.penaltyFor(D, it).total, 100 + 900 + 100);
  const asr = M.state.config.items.find(i => i.id === 'p_asr'); asr.statuses.push({ id: 's_ex', label: 'معذور', short: 'معذور', color: '#7c8aa8', score: null, kind: 'excused' });
  M.setValue(D, 'p_asr', 's_ex'); assert.equal(M.penaltyFor(D, it).total, 1100);
  M.state.config.items.find(i => i.id === 'p_fajr').start = '2026-12-27'; assert.equal(M.penaltyFor(D, it).total, 100, 'a prayer not yet started is ignored');
  M.state.config.items.find(i => i.id === 'p_dhuhr').archivedAt = D; assert.equal(M.penaltyFor(D, it).total, 0, 'archived from that day on');
});

test('the target feeds progress: the counter is full at the target, partial below, and ordinary counters are unchanged', async () => {
  const M = await page(), it = M.state.config.items.find(i => i.id === 'h_penalty'), sal = M.state.config.items.find(i => i.id === 'h_salawat');
  M.setValue(D, 'p_fajr', 's_lazy'); M.setValue(D, 'p_dhuhr', 's_lazy');
  assert.equal(M.targetFor(it, D), 1000); assert.equal(M.targetFor(sal, D), 110);
  assert.equal(M.evaluate(it, 500, 0, D).state, 'partial'); assert.equal(M.evaluate(it, 1000, 0, D).state, 'full'); assert.equal(M.evaluate(it, 2000, 0, D).score, 1);
  assert.equal(M.evaluate(it, undefined, 0, D).state, 'none');
  assert.equal(M.evaluate(sal, 55, 0, D).score, 0.5); assert.equal(M.evaluate(sal, 55, 0).score, 0.5);
});

test('the dashboard card, the tasbih screen and the editor use the computed target', () => {
  assert.match(code, /goal = M\.targetFor\(item, date\)/);
  assert.match(code, /target = M\.targetFor\(c\.item, M\.todayKey\(\)\)/);
  assert.match(code, /target = M\.targetFor\(c\.item, today\)/);
  assert.match(code, /name="penLazy"/); assert.match(code, /name="penQaza"/);
  assert.match(code, /c\.item\?\.penalty\?DHIKR\.h_salawat/);
});

test('cash equivalent: 1000 salawat = 50,000 toman, counts toward progress, and a made-up qaza keeps its full 4500', async () => {
  const M = await page(), it = M.state.config.items.find(i => i.id === 'h_penalty');
  M.setValue(D, 'p_fajr', 's_missed'); M.setValue(D, 'p_dhuhr', 's_qdone');
  assert.equal(M.penaltyFor(D, it).total, 9000, 'missed = 4500 and made-up qaza = 4500 too');
  assert.equal(M.penaltyPaid(D, it).salawat, 0);
  M.setPay(D, it.id, 50000); assert.equal(M.penaltyPaid(D, it).salawat, 1000);
  assert.equal(M.evaluate(it, undefined, 0, D).state, 'partial');
  M.setValue(D, it.id, 8000); assert.equal(M.evaluate(it, 8000, 0, D).state, 'full', '8000 + 1000 = 9000 of 9000');
  assert.equal(M.evaluate(it, 8000, 0, D).score, 1);
  M.setPay(D, it.id, 0); assert.equal(M.penaltyPaid(D, it).toman, 0);
  it.penalty = { ...it.penalty, cash: 100000 }; M.setPay(D, it.id, 100000); assert.equal(M.penaltyPaid(D, it).salawat, 1000, 'rate editable');
});

test('toast reports the new target after a prayer status change', async () => {
  const M = await page(), msgs = []; M.toast = m => msgs.push(m);
  M.todayKey = () => D;
  M.setValue(D, 'p_fajr', 's_lazy'); M.setValue(D, 'p_dhuhr', 's_lazy'); M.setValue(D, 'p_dhuhr', 's_ontime'); M.setValue(D, 'p_fajr', 's_ontime');
  assert.equal(msgs.length, 4);
  assert.match(msgs[0], /هدف مجازات امروز .* شد/); assert.match(msgs[2], /کم شد/); assert.match(msgs[3], /برداشته شد/);
});

test('changing a prayer redraws the penalty card, and the save pill stays quiet in the readers', () => {
  assert.match(code, /M\.item\(id\)\?\.prayer\) M\.\$\$\('\.item'\)\.forEach\(p => \{ const it = M\.item\(p\.dataset\.id\); if \(it\?\.penalty\)/);
  assert.match(code, /M\.view === 'quran' \|\| M\.view === 'duas'/);
});

test('the card summary adds the cash equivalent to the salawat said', () => {
  assert.match(code, /نقدی؛ جمعاً \$\{M\.num\(v \+ p\)\}/);
});

test('reader auto-scroll: speed table, pause on touch, and the dua list resumes the saved band', () => {
  assert.match(code, /speedOf = s => 10 \+ s \* 14/);
  assert.match(code, /'touchmove', user/);
  assert.match(code, /n === 1 && l\?\.id === id && l\.n > 1/);
});

test('bed habit spelling is fixed for existing users, but a renamed habit is left alone', async () => {
  const M = await page(), c = M.state.config, bed = c.items.find(i => i.id === 'h_bed');
  assert.equal(bed.name, 'رفتن به رخت خواب (بدون گوشی)');
  bed.name = 'رفتن به رختخواب (بدون گوشی)'; assert.ok(M.upgrade(c, {}));
  assert.equal(bed.name, 'رفتن به رخت خواب (بدون گوشی)');
  bed.name = 'خوابیدن'; assert.equal(M.upgrade(c, {}), null); assert.equal(bed.name, 'خوابیدن');
});

test('reports ignore clicks on <html data-mode>, and auto-scroll ends by geometry not by "did it move"', () => {
  assert.match(code, /!t\.closest\('\.reports'\)\) return;/);
  assert.match(code, /t\.dataset\.mode !== 'month' && t\.dataset\.mode !== 'forty'/);
  assert.match(code, /window\.scrollTo\(0, pos\)/);
  assert.doesNotMatch(code, /Math\.abs\(window\.scrollY - before\) < 0\.5/);
});

test('reports: simple view is the default, advanced keeps every section, the trend grid cannot overflow', () => {
  assert.match(code, /=== 'advanced' \? 'advanced' : 'simple'/);
  assert.match(code, /R\.view === 'advanced' \? compareSection\(\)/);
  assert.match(code, /data-rview="advanced"/);
});
