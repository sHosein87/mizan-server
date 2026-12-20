'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs');
const { APP_CSP } = require('./index');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8'), js = fs.readFileSync(__dirname + '/app.js', 'utf8');
const dir = name => (APP_CSP.split('; ').find(d => d.startsWith(name + ' ')) || '');

test('the page policy blocks inline script, plugins and base tampering, and keeps framing off', () => {
  assert.equal(dir('script-src'), "script-src 'self'");
  assert.equal(dir('object-src'), "object-src 'none'"); assert.equal(dir('base-uri'), "base-uri 'none'");
  assert.equal(dir('frame-ancestors'), "frame-ancestors 'none'"); assert.equal(dir('default-src'), "default-src 'self'");
  assert.ok(!/unsafe-eval|unsafe-inline/.test(dir('script-src')));
});

test('the code the policy relies on stays true: no inline script, handlers, javascript: URLs or eval', () => {
  assert.equal((html.match(/<script\b(?![^>]*\bsrc=)/g) || []).length, 0, 'no inline <script> in index.html');
  assert.equal((html.match(/\son[a-z]+\s*=/gi) || []).length, 0, 'no inline handlers in index.html');
  assert.equal((js.match(/\son[a-z]+\s*=\s*["'`]/gi) || []).length, 0, 'no inline handlers in markup built by app.js');
  assert.equal((js.match(/javascript:/gi) || []).length, 0);
  assert.equal((js.match(/\beval\s*\(|new Function\s*\(|setTimeout\s*\(\s*['"`]|setInterval\s*\(\s*['"`]/g) || []).length, 0);
  assert.equal((js.match(/createElement\(['"]script['"]\)/g) || []).length, 0);
});

test('every external host the app talks to is covered by connect-src', () => {
  assert.match(dir('connect-src'), /'self'/); assert.match(dir('connect-src'), / https:/);
  const hosts = new Set([...js.matchAll(/fetch\(\s*['"`](https?:\/\/[^'"`/]+)/g)].map(m => m[1]));
  for (const h of hosts) assert.ok(h.startsWith('https://'), h + ' must be https');
});
