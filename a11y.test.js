'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs');
const css = fs.readFileSync(__dirname + '/app.css', 'utf8'), js = fs.readFileSync(__dirname + '/app.js', 'utf8');

const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const prop = (block, name) => (block.match(new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{6})\\b')) || [])[1];

test('primary buttons meet 4.5:1 in every theme and mode', () => {
  const root = css.match(/:root\s*\{([^}]*)\}/)[1];
  const base = { onPrimary: prop(root, 'on-primary'), primaryBg: prop(root, 'primary-bg') };
  assert.ok(base.onPrimary && base.primaryBg);
  assert.ok(ratio(base.onPrimary, base.primaryBg) >= 4.5, 'default colours (before a theme is applied)');
  const blocks = [...css.matchAll(/^\[data-theme="([a-z0-9-]+)"\]\[data-mode="(dark|light)"\]\{([^}]*)\}/gm)];
  assert.equal(blocks.length, 20, 'ten themes, two modes');
  for (const [, theme, mode, body] of blocks) {
    // the default dark theme uses --primary-bg; every other theme uses its own --blue (see the override rule in app.css)
    const bg = theme === 'mizan' && mode === 'dark' ? (prop(body, 'primary-bg') || base.primaryBg) : prop(body, 'blue');
    const fg = prop(body, 'on-primary') || base.onPrimary;
    assert.ok(bg, theme + '/' + mode + ' has a primary colour');
    assert.ok(ratio(fg, bg) >= 4.5, `${theme}/${mode}: ${fg} on ${bg} = ${ratio(fg, bg).toFixed(2)}`);
  }
  assert.match(css, /\[data-theme\]:not\(\[data-theme="mizan"\]\[data-mode="dark"\]\)\{--primary-bg:var\(--blue\)\}/);
});

test('every <select> built by the app has an accessible name (aria-label, or inside a <label> that has text)', () => {
  const found = [...js.matchAll(/<select\b[^>]*>/g)];
  assert.ok(found.length > 20);
  for (const m of found) {
    if (/aria-label=|aria-labelledby=/.test(m[0])) continue;
    const before = js.slice(Math.max(0, m.index - 400), m.index), open = before.lastIndexOf('<label');
    assert.ok(open >= 0 && before.indexOf('</label>', open) < 0 && /<span>[^<]+/.test(before.slice(open)), 'unnamed select: ' + m[0] + ' near ' + before.slice(-80));
  }
});

test('headings in the page view are announced without skipped levels', () => {
  assert.match(js, /const levels = \{ H3: 2, H4: 3 \}/);
  assert.match(js, /new MutationObserver\(fixHeadings\)\.observe\(view/);
});
