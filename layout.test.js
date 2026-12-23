'use strict';
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
const section = (a, b) => code.slice(code.indexOf('/* MIZAN — ' + a), code.indexOf('/* MIZAN — ' + b));
function model() {
  const ctx = { window: {}, self: {}, navigator: {}, URL, Intl, console: { error() {} }, setInterval() {}, setTimeout() {}, clearTimeout() {}, document: {}, addEventListener() {},
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.runInNewContext(section('core utilities', 'colour themes') + section('data model', 'shared UI') + section('daily dashboard', 'monthly and 40-day reports'), ctx);
  const M = ctx.window.M, J = x => JSON.parse(JSON.stringify(x));   // results come from another realm; compare them as plain data
  return { arrangeLayout: (...a) => J(M.arrangeLayout(...a)), moveBlock: (...a) => J(M.moveBlock(...a)), sideBlock: (...a) => J(M.sideBlock(...a)) };
}
const def = () => ({ aside: ['summary', 'pt', 'daily', 'quick'], main: ['cat:a', 'cat:b', 'note'] });

test('with nothing saved the default order is used exactly, and the hadith card follows the prayer times', () => {
  const M = model(), d = def();
  assert.deepEqual(M.arrangeLayout(null, d), d);
  assert.deepEqual(M.arrangeLayout({ aside: [], main: [] }, d), d);
  assert.ok(d.aside.indexOf('daily') === d.aside.indexOf('pt') + 1);
  assert.match(code, /aside: \['summary', 'pt', 'daily'/, 'the shipped default keeps daily right after pt');
});

test('a saved order is honoured, unknown or duplicate ids are dropped and new blocks land after their default predecessor', () => {
  const M = model();
  const saved = { aside: ['pt', 'gone', 'summary', 'pt'], main: ['cat:b', 'note', 'cat:a'] };
  const r = M.arrangeLayout(saved, def());
  assert.deepEqual(r.aside, ['pt', 'daily', 'quick', 'summary'], 'unplaced blocks stay next to their default predecessor (daily after pt, quick after daily)');
  assert.equal(new Set([...r.aside, ...r.main]).size, r.aside.length + r.main.length, 'no duplicates');
  const d2 = def(); d2.main.push('cat:new');
  assert.ok(M.arrangeLayout(saved, d2).main.includes('cat:new'));
  const d3 = def(); d3.main = d3.main.filter(x => x !== 'cat:a');
  assert.ok(!M.arrangeLayout(saved, d3).main.includes('cat:a'), 'a block that no longer exists disappears');
});

test('moving a block one step swaps it within its column and crosses between columns at the ends', () => {
  const M = model(), l = def();
  assert.deepEqual(M.moveBlock(l, 'pt', -1).aside.slice(0, 2), ['pt', 'summary']);
  assert.deepEqual(M.moveBlock(l, 'pt', 1).aside.slice(1, 3), ['daily', 'pt']);
  assert.deepEqual(M.moveBlock(l, 'summary', -1), l, 'first of all stays');
  assert.deepEqual(M.moveBlock(l, 'note', 1), l, 'last of all stays');
  const down = M.moveBlock(l, 'quick', 1); assert.deepEqual(down.aside, ['summary', 'pt', 'daily']); assert.deepEqual(down.main, ['quick', 'cat:a', 'cat:b', 'note']);
  const up = M.moveBlock(l, 'cat:a', -1); assert.deepEqual(up.aside, ['summary', 'pt', 'daily', 'quick', 'cat:a']); assert.deepEqual(up.main, ['cat:b', 'note']);
  assert.deepEqual(M.moveBlock(l, 'nope', 1), l);
  assert.deepEqual(l, def(), 'input is never mutated');
});

test('moving a block to the other column keeps its position as far as possible', () => {
  const M = model(), l = def();
  const r = M.sideBlock(l, 'pt'); assert.deepEqual(r.aside, ['summary', 'daily', 'quick']); assert.deepEqual(r.main, ['cat:a', 'pt', 'cat:b', 'note']);
  const r2 = M.sideBlock(l, 'note'); assert.deepEqual(r2.main, ['cat:a', 'cat:b']); assert.deepEqual(r2.aside, ['summary', 'pt', 'note', 'daily', 'quick']);
  assert.deepEqual(M.sideBlock(l, 'nope'), l);
  // every move keeps all blocks exactly once
  let cur = l; const ids = [...l.aside, ...l.main].sort();
  for (let i = 0; i < 60; i++) { const id = ids[i % ids.length]; cur = i % 3 === 0 ? M.sideBlock(cur, id) : M.moveBlock(cur, id, i % 2 ? 1 : -1); assert.deepEqual([...cur.aside, ...cur.main].sort(), ids); }
});
