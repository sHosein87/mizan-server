'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
test('simple report compares performance and coverage with the previous period', () => {
  assert.match(code, /const compareLine = \(t, before\) =>/);
  assert.match(code, /<\/section>\$\{compareLine\(t, prev\?\.total\)\}\$\{M\.milestoneCard\?\.\(\) \|\| ''\}\$\{hl\}/, 'shown in the simple view');
  assert.match(code, /دورهٔ قبل چیزی ثبت نشده بود؛ مقایسه‌ای نیست/, 'says so when there is nothing to compare');
  const fn = code.slice(code.indexOf('const compareLine'), code.indexOf('const tile = (label'));
  assert.match(fn, /Math\.round\(now \* 100\) - Math\.round\(old \* 100\)/, 'percentage points, so month lengths do not matter');
});
