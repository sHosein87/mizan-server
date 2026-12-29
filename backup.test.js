'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), zlib = require('node:zlib'), http = require('node:http');
const { createApp } = require('./index');
const { memory } = require('./storage');
const { backup, verify } = require('./backup');
const { restore } = require('./restore');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mizan-bk-'));
process.env.ADMIN_KEY = 'test-admin-key';

async function withApp(fn) {
  const store = memory();
  await store.addAccount({ user: 'ali', salt: 's1', hash: 'h1' });
  await store.addSession('tokenhash-secret', 'ali');
  await store.putBlob('ali', 'd:2026-01-01', 'ENC1', 0, 5);
  await store.putBlob('ali', 'p:profile', 'ENC2', 0, 6);
  await store.createGroup('ABC234', 'خانواده', null); await store.setOwner('ABC234', 'm1');
  await store.addMember({ id: 'm1', code: 'ABC234', name: 'علی', tokenHash: 'mt1' });
  await store.setSnapshot('m1', '{"x":1}'); await store.kvSet('sug:ABC234', 'v');
  const server = createApp(store, Promise.resolve(), { noScheduler: true, push: { enabled: () => false } });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await fn(store, 'http://127.0.0.1:' + server.address().port); } finally { server.close(); server.closeAllConnections?.(); }
}
const lines = f => fs.readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse);

test('backup needs the admin key and never includes sessions', () => withApp(async (store, base) => {
  await assert.rejects(backup(base, path.join(tmp, 'bad.ndjson'), 'wrong'), /403/);
  assert.equal(fs.existsSync(path.join(tmp, 'bad.ndjson')), false);
  assert.equal(fs.existsSync(path.join(tmp, 'bad.ndjson.part')), false);
  const out = path.join(tmp, 'ok.ndjson');
  const counts = await backup(base, out, 'test-admin-key');
  assert.deepEqual(counts, { mz_kv: 1, mz_groups: 1, mz_members: 1, mz_accounts: 1, mz_blobs: 2 });
  const rows = lines(out);
  assert.equal(rows[0].mizan_backup, 1); assert.equal(rows.at(-1).end, true);
  assert.ok(!fs.readFileSync(out, 'utf8').includes('tokenhash-secret'), 'session token hashes are not exported');
  const by = t => rows.filter(x => x.t === t).map(x => x.r);
  assert.deepEqual(by('mz_accounts'), [{ acct: 'ali', salt: 's1', hash: 'h1', created_at: null }]);
  assert.equal(by('mz_members')[0].token_hash, 'mt1'); assert.equal(by('mz_members')[0].snapshot, '{"x":1}');
  assert.deepEqual(by('mz_blobs').map(b => b.k), ['d:2026-01-01', 'p:profile']);
  assert.equal(by('mz_groups')[0].owner, 'm1');
}));

test('large tables are paged without loss or duplicates, and gzip works', () => withApp(async (store, base) => {
  for (let i = 0; i < 1203; i++) await store.putBlob('ali', 'x:' + String(i).padStart(5, '0'), 'v' + i, 0, i);
  const out = path.join(tmp, 'big.ndjson'), counts = await backup(base, out, 'test-admin-key');
  assert.equal(counts.mz_blobs, 1205);
  const keys = lines(out).filter(x => x.t === 'mz_blobs').map(x => x.r.k);
  assert.equal(new Set(keys).size, 1205);
  assert.deepEqual(keys, [...keys].sort());
  const gz = await new Promise((ok, no) => {
    const req = http.request(base + '/api/admin/backup?_m=GET', { method: 'POST', headers: { 'accept-encoding': 'gzip', 'content-type': 'text/plain' } }, res => {
      const c = []; res.on('data', d => c.push(d)); res.on('end', () => ok({ h: res.headers, b: Buffer.concat(c) }));
    }); req.on('error', no); req.end(JSON.stringify({ key: 'test-admin-key' }));
  });
  assert.equal(gz.h['content-encoding'], 'gzip');
  fs.writeFileSync(path.join(tmp, 'big.ndjson.gz'), gz.b);
  assert.deepEqual(await verify(path.join(tmp, 'big.ndjson.gz')), counts);
}));

test('verify rejects truncated, tampered and foreign files', async () => {
  const w = (n, s) => { const f = path.join(tmp, n); fs.writeFileSync(f, s); return f; };
  const head = '{"mizan_backup":1}\n', row = '{"t":"mz_kv","r":{"k":"a","v":"b"}}\n';
  await assert.rejects(verify(w('t1', head + row)), /incomplete/);
  await assert.rejects(verify(w('t2', head + row + '{"end":true,"counts":{"mz_kv":2}}\n')), /count mismatch/);
  await assert.rejects(verify(w('t3', row + '{"end":true,"counts":{"mz_kv":1}}\n')), /not a Mizan backup/);
  await assert.rejects(verify(w('t4', head + '{"end":true,"counts":{}}\n' + row)), /after the completion/);
  assert.deepEqual(await verify(w('t5', head + row + '{"end":true,"counts":{"mz_kv":1}}\n')), { mz_kv: 1 });
});

test('restore verifies first, batches rows and only inserts through importRows', async () => {
  const f = path.join(tmp, 'r.ndjson'), calls = [];
  const rows = Array.from({ length: 450 }, (_, i) => JSON.stringify({ t: 'mz_kv', r: { k: 'k' + i, v: 'v' } }));
  fs.writeFileSync(f, ['{"mizan_backup":1}', ...rows, '{"t":"mz_groups","r":{"code":"C","name":"n"}}', '{"end":true,"counts":{"mz_kv":450,"mz_groups":1}}'].join('\n') + '\n');
  const store = { async init() { calls.push('init'); }, async importRows(t, r) { calls.push(t + ':' + r.length); return r.length - 1; } };
  const r = await restore(store, f);
  assert.deepEqual(calls, ['init', 'mz_kv:200', 'mz_kv:200', 'mz_kv:50', 'mz_groups:1']);
  assert.deepEqual(r.inserted, { mz_kv: 447, mz_groups: 0 });
  fs.writeFileSync(f, '{"mizan_backup":1}\n');
  const spy = { async init() { throw new Error('must not touch the database'); }, async importRows() {} };
  await assert.rejects(restore(spy, f), /incomplete/);
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('verify rejects duplicate primary keys, including composite keys', async () => {
  const w = (name, rows, counts) => {
    const file = path.join(tmp, name);
    fs.writeFileSync(file, [
      JSON.stringify({ mizan_backup: 1 }),
      ...rows.map(([t, r]) => JSON.stringify({ t, r })),
      JSON.stringify({ end: true, counts })
    ].join('\\n') + '\\n');
    return file;
  };
  const kv = { k: 'same', v: 'one' };
  await assert.rejects(verify(w('duplicate-kv.ndjson', [
    ['mz_kv', kv], ['mz_kv', { k: 'same', v: 'two' }]
  ], { mz_kv: 2 })), /duplicate primary key in mz_kv/);
  await assert.rejects(verify(w('duplicate-blob.ndjson', [
    ['mz_blobs', { acct: 'ali', k: 'd:2026-01-01', v: 'one', n: 3, ver: 1, s: 1 }],
    ['mz_blobs', { acct: 'ali', k: 'd:2026-01-01', v: 'two', n: 3, ver: 2, s: 2 }]
  ], { mz_blobs: 2 })), /duplicate primary key in mz_blobs/);
});

test('unknown and uncounted tables are rejected before import',async()=>{
  for(const table of ['mz_kv','other']){
    const f=path.join(tmp,'invalid-'+table);
    fs.writeFileSync(f,['{"mizan_backup":1}',JSON.stringify({t:table,r:{k:'a',v:'b'}}),'{"end":true,"counts":{}}'].join('\n'));
    await assert.rejects(verify(f),/table/);
  }
});

test('an output name ending in .gz is really gzip-compressed and verifies', () => withApp(async (store, base) => {
  const out = path.join(tmp, 'direct.ndjson.gz');
  const counts = await backup(base, out, 'test-admin-key');
  assert.equal(counts.mz_blobs, 2);
  assert.equal(JSON.parse(zlib.gunzipSync(fs.readFileSync(out)).toString('utf8').split('\n')[0]).mizan_backup, 1);
  assert.deepEqual(await verify(out), counts);
  assert.equal(fs.existsSync(out + '.part'), false);
}));

test('failed verification removes the temporary backup file', async () => {
  const out = path.join(tmp, 'invalid.ndjson.gz');
  const originalFetch = global.fetch;
  global.fetch = async () => new Response('not a backup\\n', { status: 200 });
  try {
    await assert.rejects(backup('http://example.test', out, 'test-admin-key'));
    assert.equal(fs.existsSync(out + '.part'), false);
    assert.equal(fs.existsSync(out), false);
  } finally {
    global.fetch = originalFetch;
  }
});
