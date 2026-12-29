'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
test('back button: screens are history entries, Today is the bottom, second back leaves', () => {
  assert.match(code, /M\.navInit = \(\) =>/);
  assert.match(code, /if \(!options\.fromHistory && view !== M\.view\) M\.navPush\?\.\(view\)/);
  assert.match(code, /s\?\.mizan === 'v'\) return void M\.go\?\.\(s\.v, \{ fromHistory: true \}\)/);
  assert.match(code, /برای خروج از برنامه، یک بار دیگر «بازگشت» را بزن/);
  assert.match(code, /await M\.load\(\);\s*M\.navInit\(\);/);
  assert.match(code, /history\.state\?\.mizan !== 1/, 'a sheet closed after navigating does not pop the new screen');
});
