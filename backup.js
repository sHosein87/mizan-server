#!/usr/bin/env node
'use strict';
/* Download a full backup of a running Mizan server.
 *   ADMIN_KEY=... node backup.js https://your-server.example [out-file]
 * Writes to "<out>.part" and renames only when the stream ended with its completion line and every row was counted,
 * so a cut connection never leaves something that looks like a good backup. The file holds password hashes and encrypted
 * data: keep it private (never commit it, never use a public CI artifact). */
const fs = require('node:fs'), zlib = require('node:zlib'), readline = require('node:readline');
const { pipeline } = require('node:stream/promises'), { Readable } = require('node:stream');

async function backup(base, outFile, key) {
  const res = await fetch(new URL('/api/admin/backup?_m=GET', base), { method: 'POST', headers: { 'content-type': 'text/plain', 'accept-encoding': 'identity' }, body: JSON.stringify({ key }) });
  if (!res.ok) throw new Error(`server answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const part = outFile + '.part';
  try {
    await pipeline(Readable.fromWeb(res.body), ...(outFile.endsWith('.gz') ? [zlib.createGzip()] : []), fs.createWriteStream(part, { mode: 0o600 }));
    const info = await verify(part);
    fs.renameSync(part, outFile);
    return info;
  } catch (e) {
    fs.rmSync(part, { force: true });
    throw e;
  }
}

/** Check a backup file (plain or .gz): header first, every row counted, completion line last. Returns the counts. */
async function verify(file) {
  let input = fs.createReadStream(file);
  if (file.replace(/\.part$/, '').endsWith('.gz')) input = input.pipe(zlib.createGunzip());
  const { BACKUP_TABLES, BACKUP_KEYS } = require('./storage');
  const seen = {}, primaryKeys = Object.fromEntries(BACKUP_TABLES.map(t => [t, new Set()]));
  let head = false, end = null, n = 0;
  for await (const line of readline.createInterface({ input, crlfDelay: Infinity })) {
    if (!line) continue;
    const o = JSON.parse(line); n++;
    if (end) throw new Error('data after the completion line');
    if (n === 1) { if (o.mizan_backup !== 1) throw new Error('not a Mizan backup'); head = true; continue; }
    if (o.end) { end = o.counts; continue; }
    if (!BACKUP_TABLES.includes(o.t) || !o.r || typeof o.r!=='object' || Array.isArray(o.r)) throw Error('invalid backup row or table');
    const key = BACKUP_KEYS[o.t].map(c => o.r[c]);
    if (key.some(v => typeof v !== 'string')) throw Error('invalid primary key in ' + o.t);
    const encoded = JSON.stringify(key);
    if (primaryKeys[o.t].has(encoded)) throw Error('duplicate primary key in ' + o.t);
    primaryKeys[o.t].add(encoded);
    seen[o.t] = (seen[o.t] || 0) + 1;
  }
  if (!head || !end) throw new Error('incomplete backup (no completion line)');
  if (typeof end!=='object' || Array.isArray(end) || Object.keys(end).some(t=>!BACKUP_TABLES.includes(t)) ||
      Object.keys(seen).some(t=>!Object.hasOwn(end,t))) throw Error('invalid backup table counts');
  for (const t of Object.keys(end)) if ((seen[t] || 0) !== end[t]) throw new Error(`row count mismatch in ${t}: file ${seen[t] || 0}, expected ${end[t]}`);
  return end;
}

module.exports = { backup, verify };
if (require.main === module) {
  const [base, out = `mizan-backup-${new Date().toISOString().slice(0, 10)}.ndjson`] = process.argv.slice(2);
  if (!base || !process.env.ADMIN_KEY) { console.error('usage: ADMIN_KEY=... node backup.js <server-url> [out-file]'); process.exit(2); }
  backup(base, out, process.env.ADMIN_KEY).then(c => console.log('saved', out, JSON.stringify(c)), e => { console.error('backup failed:', e.message); process.exit(1); });
}
