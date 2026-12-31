'use strict';
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const J = x => JSON.parse(JSON.stringify(x));
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
const src = code.slice(code.indexOf('/* MIZAN — salawat intentions'));

function world() {
  const M = { esc: s => s, todayKey: () => '2026-12-31', state: { config: { settings: { salawatIntents: [{ id: 'a', name: 'الف' }, { id: 'b', name: 'ب' }] } }, days: {} } };
  M.entry = (d, id) => M.state.days[d]?.e?.[id];
  M.trimBy = code.includes('M.trimBy') ? vm.runInNewContext('(' + code.match(/M\.trimBy = (\(by, total\) => \{[\s\S]*?\n  \});/)[1] + ')') : null;
  M.setValue = (d, id, v, by) => { const e = { ...(M.entry(d, id) || {}), v }; if (by) e.by = M.trimBy(by, v); if (!Object.keys(e.by || {}).length) delete e.by; (M.state.days[d] ||= { e: {} }).e[id] = e; };
  const store = {};
  vm.runInNewContext(src, { M, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } });
  return { M, pick: id => { store['mizan-intent'] = id; } };
}

test('each intention keeps its own count while the day total stays one number', () => {
  const { M, pick } = world(), d = '2026-12-31';
  M.salawatAdd(d, 1000, ''); pick('a'); M.salawatAdd(d, 300); pick('b'); M.salawatAdd(d, 50);
  assert.equal(M.entry(d, 'h_salawat').v, 1350);
  assert.deepEqual(J(M.salawatSplit(d)), { rows: [{ id: 'a', name: 'الف', n: 300 }, { id: 'b', name: 'ب', n: 50 }], general: 1000, total: 1350 });
  assert.equal(M.salawatBucket(d, ''), 1000);
});

test('a group-defined intention is selectable and counted without becoming a personal intention', () => {
  const { M, pick } = world(), d = '2026-12-31';
  M.groupSalawatIntents = () => [{ id:'gi_group1', name:'سلامتی امام زمان', group:'گروه' }];
  assert.equal(M.intents().some(i => i.id === 'gi_group1'), true);
  pick('gi_group1');
  M.salawatAdd(d, 75);
  assert.equal(M.entry(d, 'h_salawat').v, 75);
  assert.deepEqual(J(M.salawatSplit(d).rows), [{ id:'gi_group1', name:'سلامتی امام زمان', n:75 }]);
  assert.equal(M.state.config.settings.salawatIntents.some(i => i.id === 'gi_group1'), false);
});

test('taking away never goes below the chosen intention and setting a box changes only that intention', () => {
  const { M, pick } = world(), d = '2026-12-31';
  pick('a'); M.salawatAdd(d, 30); M.salawatAdd(d, -100);
  assert.equal(M.entry(d, 'h_salawat').v, 0);
  M.salawatSetBucket(d, 200); pick('b'); M.salawatSetBucket(d, 40); M.salawatSetBucket(d, 10);
  assert.equal(M.entry(d, 'h_salawat').v, 210);
  assert.deepEqual(J(M.entry(d, 'h_salawat').by), { a: 200, b: 10 });
});

test('the breakdown never exceeds the total, the restore validates it and manual edits keep it consistent', () => {
  const { M } = world();
  assert.deepEqual(J(M.trimBy({ a: 5, b: 9 }, 8)), { a: 5, b: 3 });
  assert.deepEqual(J(M.trimBy({ a: 5 }, undefined)), {});
  assert.match(code, /entry\.by!==undefined && !\(record\(entry\.by\)/);
  assert.match(code, /c\.settings\.salawatIntents\.length <= 12/);
  assert.match(code, /M\.setValue = \(d, id, v, by\) => \{ const r = orig\(d, id, v, by\)/, 'the prayer wrapper passes the breakdown on');
});

test('the Today card and the dhikr counter both offer the intention chooser', () => {
  assert.match(code, /\$\{sal \? M\.intentChips\(date\) : ''\}/);
  assert.match(code, /\$\{isSal\(c\.item\) \? M\.intentChips\(M\.todayKey\(\)\) : ''\}/);
  assert.match(code, /M\.salawatAdd\(today, dir\)/);
});
