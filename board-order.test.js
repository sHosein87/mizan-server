'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
test("the manager's default ranking is normalised like the manual choice (same kind, goal from the group best)", () => {
  const a = code.indexOf('const rulesOf = () => {');
  assert.ok(a > 0);
  const body = code.slice(a, code.indexOf('function critFrac', a));
  assert.match(body, /alt\.t|k: alt\.t/, 'follows the shared kind when the saved kind does not match');
  assert.match(body, /o\.g = best > 0 \? best : 1/, 'a missing goal falls back to the group best, as the manual view does');
});
