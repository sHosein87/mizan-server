'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { memory } = require('./storage');

test('memory store preserves group creation timestamps in overview and backups', async () => {
  const store = memory();
  const before = Date.now();
  await store.createGroup('ABCDEFGH', 'Test group', 'general');
  const after = Date.now();

  const overview = await store.overview();
  assert.equal(overview.length, 1);
  const created = Date.parse(overview[0].created);
  assert.ok(Number.isFinite(created));
  assert.ok(created >= before && created <= after);

  const backup = await store.exportPage('mz_groups', null, 10);
  assert.equal(backup.rows.length, 1);
  assert.equal(backup.rows[0].created_at, overview[0].created);
});
