'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), crypto = require('node:crypto'), vm = require('node:vm');
const { createApp } = require('./index');
const { memory } = require('./storage');
const disk = fs.readFileSync(__dirname + '/sw.js', 'utf8');
const files = [...vm.runInNewContext(disk.match(/const FILES = (\[[^\]]*\])/)[1])];
const base = disk.match(/const VERSION = '([^']+)'/)[1];

async function swFromServer(headers = {}) {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false } });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try {
    return await new Promise((ok, no) => http.get({ host: '127.0.0.1', port: server.address().port, path: '/sw.js', headers }, res => {
      const c = []; res.on('data', d => c.push(d)); res.on('end', () => ok({ s: res.statusCode, h: res.headers, b: Buffer.concat(c).toString('utf8') }));
    }).on('error', no));
  } finally { server.close(); server.closeAllConnections?.(); }
}

test('sw.js is served with a hash of every other app file appended to VERSION; the rest is untouched', async () => {
  const names = ['app.css', 'app.js', 'icon-192.png', 'icon-512.png', 'index.html', 'manifest.webmanifest', 'maskable-512.png']; // sorted, as the server hashes them
  const h = crypto.createHash('sha256');
  for (const n of names) h.update(n).update('\0').update(fs.readFileSync(__dirname + '/' + n));
  const want = base + '-' + h.digest('hex').slice(0, 8);
  const r = await swFromServer();
  assert.equal(r.s, 200);
  assert.equal(r.b.match(/const VERSION = '([^']+)'/)[1], want);
  assert.equal(r.b.replace(want, base), disk, 'only the VERSION literal differs from the file on disk');
  assert.ok(r.b.match(/const VERSION = '([^']+)'/)[1].startsWith('mizan-' + fs.readFileSync(__dirname + '/app.js', 'utf8').match(/M\.VERSION = '([^']+)'/)[1]));
  assert.equal(r.h['cache-control'], 'no-cache');
  assert.equal((await swFromServer({ 'if-none-match': r.h.etag })).s, 304);
});

test('FILES in sw.js matches the files the server hashes, so nothing cached can change unnoticed', () => {
  assert.deepEqual(files.filter(f => f !== './').sort(), ['app.css', 'app.js', 'icon-192.png', 'icon-512.png', 'index.html', 'manifest.webmanifest', 'maskable-512.png']);
});
