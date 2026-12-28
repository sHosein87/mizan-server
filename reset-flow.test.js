'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
test('wipe-all signs out first, clears device keys and reopens the first-run guide', () => {
  const a = code.indexOf("act === 'wipe'"), body = code.slice(a, a + 2200);
  assert.ok(body.indexOf('M.sync.leave(false)') > 0 && body.indexOf('M.sync.leave(false)') < body.indexOf('M.replaceAll'), 'sign out before replacing data, so empty data is never synced up');
  assert.match(body, /startsWith\('mizan-'\)/);
  assert.match(body, /mizan-fresh/);
  assert.match(body, /location\.reload\(\)/);
  assert.match(code, /again = localStorage\.getItem\('mizan-fresh'\) === '1'/);
  assert.match(code, /busy: \(\) => busy, leave,/);
});
