'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
test('money and to-do are general-mode tools, off for the religious mode', () => {
  assert.match(code, /general: \{[^}]*money: 1, todo: 1/);
  assert.match(code, /religious: \{[^}]*money: 0, todo: 0/);
  assert.match(code, /money: \{ label: 'دخل و خرج'[^}]*parent: 'tools'/);
  assert.match(code, /todo: \{ label: 'کارهای روزانه'[^}]*parent: 'tools'/);
  assert.match(code, /\['click', 'input', 'change', 'submit'\]/);
});
test('money sum and strikethrough style', () => {
  const m = code.match(/M\.moneySum = [^\n]+/)[0];
  const M = {}; new Function('M', m)(M);
  assert.deepEqual(M.moneySum([{ k: 'in', a: 100 }, { k: 'out', a: 30 }]), { in: 100, out: 30 });
  assert.match(fs.readFileSync(__dirname + '/app.css', 'utf8'), /line-through/);
});
