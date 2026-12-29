'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
test('group table: columns fit the window (wide, compact) before scrolling; rotate hint only when it would help', () => {
  assert.match(code, /const tier = width =>/);
  assert.match(code, /\/ k >= 64\) return 'wide'/);
  assert.match(code, /\/ k >= 52 \? 'compact' : 'scroll'/);
  assert.match(code, /tier\(globalThis\.innerHeight - 24\) !== 'scroll'/, 'rotate only if the landscape width would fit them');
  assert.match(code, /گوشی را افقی کن/);
  assert.match(code, /addEventListener\?\.\('resize'/, 'rotation or resizing re-fits');
  assert.match(fs.readFileSync(__dirname + '/app.css', 'utf8'), /\.g-inner\.fit\{width:100%/);
  assert.doesNotMatch(fs.readFileSync(__dirname + '/native/android/AndroidManifest.xml', 'utf8'), /screenOrientation/, 'the Android app is not locked to portrait');
  assert.doesNotMatch(fs.readFileSync(__dirname + '/manifest.webmanifest', 'utf8'), /"orientation"/);
});
