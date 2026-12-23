'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync(__dirname + '/app.js', 'utf8');

test('Manage is folded into the single «تنظیمات» tab and old links still resolve', () => {
  assert.match(app, /manage: \{ label: 'فعالیت‌ها'[^}]*parent: 'data' \}/, 'manage is a child of data, so it has no nav entry of its own');
  assert.match(app, /data: \{ label: 'تنظیمات'/);
  // every old entry point still reaches the right place
  assert.match(app, /data-go="manage"/);
  assert.match(app, /class="banner" data-stab="account"/, 'backup banner lands on the account/data group');
  assert.match(app, /data-stab/);
});

test('data page is split into three groups and each card lives in exactly one', () => {
  const m = app.match(/const P = \{([\s\S]*?)\n    \};\n    root\.innerHTML = `<div class="datav">/);
  assert.ok(m, 'renderData builds per-group panels');
  const groups = Object.fromEntries([...m[1].matchAll(/^      (look|alerts|account): \(\) => `([\s\S]*?)`(?:,|$)/gm)].map(x => [x[1], x[2]]));
  assert.deepEqual(Object.keys(groups).sort(), ['account', 'alerts', 'look']);
  const where = k => Object.keys(groups).filter(g => groups[g].includes(k));
  for (const [k, g] of [['M.accountCard', 'account'], ['data-d="backup"', 'account'], ['data-d="wipe"', 'account'], ['data-d="serveradmin"', 'account'],
    ['M.remindCard', 'alerts'], ['M.ptSettings', 'alerts'], ['data-theme-mode', 'look'], ['data-d="daystart"', 'look'], ['data-d="hijrioffset"', 'look'], ['data-fx="anim"', 'look']])
    assert.deepEqual(where(k), [g], k + ' belongs only to ' + g);
});
