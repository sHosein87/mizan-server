'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
test('group tally: first opportunity counts as on time, the split is kept, delay = lazy only', () => {
  const a = code.indexOf('function tally('), b = code.indexOf('const extraKey');
  const ctx = { range: () => ['d1'], endKey: () => 'd1', M: { addDays: d => d } };
  vm.runInNewContext(code.slice(a, b) + ';this.tally = tally;', ctx);
  // [ontime, first opportunity, lazy, qaza, missed, excused, -, none, automatic qaza]
  const t = ctx.tally({ snapshot: { prayer: { days: { d1: [2, 3, 1, 1, 0, 1, 0, 2] } } } }, 7);
  assert.equal(t.rated, 7);                  // excused is not rated
  assert.equal(t.rate, 5 / 9);               // qaza weighs 3: rated 7 + 2 extra qaza weight
  assert.equal(t.first, 5); assert.equal(t.ontime, 2); assert.equal(t.ok, 3);
  assert.equal(t.delayed, 1);                // only the lazy one
});
test('personal report: same rule and the split is shown', () => {
  assert.match(code, /prayer\.onTimeRate = prayer\.rated \? \(k\.ontime \+ k\.delay_ok\) \/ prayer\.rated : null/);
  assert.match(code, /prayer\.delayed = k\.delay_lazy/);
  assert.match(code, /دقیقاً اول وقت · \$\{M\.fa\(k\.delay_ok\)\} در اولین فرصت/);
});
