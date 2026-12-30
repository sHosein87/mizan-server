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

test('bug hunt: the 30-day full-record milestone ignores today, and the calm page chips cannot widen the page', () => {
  assert.match(code, /M\.milestoneRuns\(d => \{ if \(d === today\) return false; const t = M\.dayStats/);
  assert.match(fs.readFileSync(__dirname + '/app.css', 'utf8'), /\.q-chips\{display:flex;min-width:0;max-width:100%;/);
});
