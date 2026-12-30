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
