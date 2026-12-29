'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
const a = code.indexOf('/* MIZAN — milestones'), b = code.indexOf('/* MIZAN — bootstrap and routing */');
const M = { esc: String, state: { config: { settings: {}, items: [] }, days: {} }, todayKey: () => '2026-01-20', range: (f, t) => { const o = []; for (let d = new Date(f + 'T00:00:00Z'), e = new Date(t + 'T00:00:00Z'); d <= e; d.setUTCDate(d.getUTCDate() + 1)) o.push(d.toISOString().slice(0, 10)); return o; }, mod: () => true };
vm.runInNewContext(code.slice(a, b), { M, globalThis: {} });
test('runs: reach date, current run, and an open today is not a break', () => {
  const L = M.range('2026-01-01', '2026-01-20'), bad = new Set(['2026-01-05']);
  const r = M.milestoneRuns(d => !bad.has(d) && d < '2026-01-20', [7, 20], L);
  assert.equal(r.reach[7], '2026-01-12');   // 6..12 after the break on the 5th
  assert.equal(r.reach[20], undefined);
  assert.equal(r.cur, 14);                  // the 6th to the 19th; today (not good yet) does not reset it
  assert.equal(r.best, 14);
});
test('first scan is silent, later ones announce; only religious/custom modes; no server involved', () => {
  assert.match(code, /const first = !c\.seeded; c\.seeded = true;/);
  assert.match(code, /if \(!first && fresh\.length && c\.on !== false\) M\.toast/);
  assert.match(code, /const enabled = \(\) => !!M\.mod\?\.\('prayer'\)/);
  const sec = code.slice(a, b);
  assert.doesNotMatch(sec, /fetch\(|\/api\//, 'computed on the device');
  assert.match(sec, /Number\(M\.value\(d, 'h_salawat'\)\)/);
});
