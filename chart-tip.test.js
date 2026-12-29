'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
test('chart read-out: touch tap/drag, mouse hover, keyboard; independent of the visual-effects setting', () => {
  assert.match(code, /addEventListener\?\.\('pointerdown', onBars\)/);
  assert.match(code, /e\.pointerType !== 'mouse' && !e\.buttons/, 'touch moves only count while pressed');
  assert.match(code, /'ArrowLeft', 'ArrowRight'/);
  assert.match(code, /data-bars-read/);
  const fn = code.slice(code.indexOf('const pickBar'), code.indexOf('function prayerSection'));
  assert.doesNotMatch(fn, /\bfx\b|reduced|effects/i, 'information, not decoration');
  assert.match(code, /i < \+svg\.dataset\.barsN/, 'future (empty) columns show nothing');
});
