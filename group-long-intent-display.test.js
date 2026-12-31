'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const js = fs.readFileSync(__dirname + '/app.js', 'utf8');
const css = fs.readFileSync(__dirname + '/app.css', 'utf8');

test('group goal intention: short text stays visible; long text is clamped and can expand in place', () => {
  assert.match(js, /const intent = typeof g\.in === 'string' \? g\.in\.trim\(\) : ''/);
  assert.match(js, /intent\.length > 90/);
  assert.match(js, /<details class="g-goal-intent g-goal-intent-expandable">/);
  assert.match(js, /<span class="g-goal-intent-preview">\$\{E\(intent\)\}<\/span>/);
  assert.match(js, /<p>\$\{E\(intent\)\}<\/p>/);
  assert.match(css, /-webkit-line-clamp:3/);
  assert.match(css, /\.g-goal-intent-expandable\[open\].*بستن نیت/);
});

test('group table does not render the old column overflow helper message', () => {
  assert.match(js, /const rotateHint = ''/);
  assert.doesNotMatch(js, /ستون‌ها زیادند و یک‌جا جا نمی‌شوند/);
});
