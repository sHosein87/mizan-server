#!/usr/bin/env node
'use strict';
/* Load a backup made by backup.js into a PostgreSQL database.
 *   DATABASE_URL=postgres://... node restore.js mizan-backup.ndjson
 * The file is verified completely first. Nothing is overwritten or deleted: rows whose primary key already exists are skipped,
 * so restoring into an empty database recreates everything and restoring into a live one only fills gaps.
 * Login sessions are not part of a backup; people sign in again. */
const fs = require('node:fs'), zlib = require('node:zlib'), readline = require('node:readline');
const { verify } = require('./backup');

async function restore(store, file, log = () => {}) {
  const expected = await verify(file);
  await store.init();
  const run=()=>loadRows(store,file,expected);
  const result=store.kind==='postgres' && store.atomic ? await store.atomic('restore',run) : await run();
  log(expected,result.inserted);
  return result;
}
async function loadRows(store,file,expected) {
  let input = fs.createReadStream(file);
  if (file.endsWith('.gz')) input = input.pipe(zlib.createGunzip());
  const done = {}, batch = []; let table = null;
  const flush = async () => { if (batch.length) { done[table] = (done[table] || 0) + await store.importRows(table, batch.splice(0)); } };
  for await (const line of readline.createInterface({ input, crlfDelay: Infinity })) {
    if (!line) continue;
    const o = JSON.parse(line);
    if (!o.t) continue;
    if (o.t !== table || batch.length >= 200) { await flush(); table = o.t; }
    batch.push(o.r);
  }
  await flush();
  return { expected, inserted: done };
}

module.exports = { restore };
if (require.main === module) {
  const file = process.argv[2];
  if (!file || !process.env.DATABASE_URL) { console.error('usage: DATABASE_URL=postgres://... node restore.js <backup-file>'); process.exit(2); }
  const { Pool } = require('pg'), { postgres } = require('./storage');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'off' ? false : undefined });
  restore(postgres(pool), file).then(r => { console.log('rows in backup:', JSON.stringify(r.expected)); console.log('inserted:', JSON.stringify(r.inserted)); return pool.end(); },
    e => { console.error('restore failed:', e.message); process.exit(1); });
}
