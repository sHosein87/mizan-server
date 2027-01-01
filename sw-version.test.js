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


test('bilingual dua catalog refreshes online and falls back to its saved copy offline', async () => {
  const events = {};
  let saved = null, online = true, calls = 0;
  const response = { ok: true, clone() { return this; }, json: async () => ({ v: 2, d: [] }) };
  const cache = {
    match: async () => saved,
    put: async (_request, value) => { saved = value; }
  };
  vm.runInNewContext(disk, {
    URL, location: { origin: 'https://example.org' },
    self: { addEventListener: (name, fn) => { events[name] = fn; } },
    caches: { open: async name => { assert.equal(name, 'duas-v3'); return cache; } },
    fetch: async (_request, options) => {
      calls++;
      assert.equal(options.cache, 'no-store');
      if (!online) throw Error('offline');
      return response;
    },
    Response: { error: () => ({ error: true }) }
  });
  const request = { method: 'GET', url: 'https://example.org/duas.json?v=3' };
  const visit = () => {
    let result;
    events.fetch({ request, respondWith: promise => { result = promise; } });
    return result;
  };
  assert.equal(await visit(), response, 'online load returns the current catalog');
  assert.equal(saved, response, 'the valid bilingual catalog is saved for offline use');
  online = false;
  assert.equal(await visit(), saved, 'offline load uses the saved catalog');
  assert.equal(calls, 2);
});

test('service worker removes the obsolete dua cache when the new worker activates', async () => {
  const events = {}, deleted = [];
  vm.runInNewContext(disk, {
    self: { addEventListener: (name, fn) => { events[name] = fn; }, clients: { claim: async () => {} } },
    caches: {
      keys: async () => ['mizan-old', 'mizan-current', 'duas-v2', 'duas-v3', 'quran-v1'],
      delete: async key => { deleted.push(key); return true; }
    }
  });
  let activation;
  events.activate({ waitUntil: promise => { activation = promise; } });
  await activation;
  assert.deepEqual(deleted.sort(), ['duas-v2', 'mizan-old']);
});
