'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const js = fs.readFileSync(__dirname + '/app.js', 'utf8');
const css = fs.readFileSync(__dirname + '/app.css', 'utf8');

test('group goal intention is always shown in full (no expandable preview)', () => {
  assert.match(js, /const intent = typeof g\.in === 'string' \? g\.in\.trim\(\) : ''/);
  assert.match(js, /<p class="g-goal-intent"><span>نیت تعیین‌شده:<\/span> \$\{E\(intent\)\}<\/p>/);
  assert.doesNotMatch(js, /g-goal-intent-expandable/);
  assert.doesNotMatch(css, /g-goal-intent-expandable/);
});

test('group table does not render the old column overflow helper message', () => {
  assert.match(js, /const rotateHint = ''/);
  assert.doesNotMatch(js, /ستون‌ها زیادند و یک‌جا جا نمی‌شوند/);
});
