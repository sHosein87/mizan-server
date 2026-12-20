'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), zlib = require('node:zlib'), vm = require('node:vm');
const { createApp } = require('./index');
const { memory } = require('./storage');
const read = n => fs.readFileSync(__dirname + '/' + n);

test('index.html has no inline code and loads app.css and app.js', () => {
  const html = read('index.html').toString('utf8');
  assert.equal(html.includes('<style'), false);
  assert.equal((html.match(/<script/g) || []).length, 1);
  assert.match(html, /<link rel="stylesheet" href="app\.css">/);
  assert.match(html, /<script src="app\.js"><\/script>/);
  assert.ok(html.indexOf('app.css') < html.indexOf('</head>'), 'stylesheet is in <head>');
  assert.ok(html.indexOf('<script src="app.js">') > html.indexOf('<body'), 'script runs after the DOM above it');
});

test('app.js parses, keeps its version, and the service worker caches every app file', () => {
  const js = read('app.js').toString('utf8'), sw = read('sw.js').toString('utf8');
  new vm.Script(js);
  assert.match(js, /M\.VERSION = '([^']+)'/);
  assert.equal(js.includes('</script'), false);
  for (const f of ['index.html', 'app.css', 'app.js']) assert.ok(sw.includes(`'${f}'`), f + ' is in the offline list');
  assert.ok(sw.match(/const VERSION = '([^']+)'/)[1].includes(js.match(/M\.VERSION = '([^']+)'/)[1]));
});

test('server serves app.js and app.css with the right type, compression and ETag', async () => {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false } });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const get = (path, headers = {}) => new Promise((ok, no) => {
    http.get({ host: '127.0.0.1', port: server.address().port, path, headers }, res => {
      const c = []; res.on('data', d => c.push(d)); res.on('end', () => ok({ s: res.statusCode, h: res.headers, b: Buffer.concat(c) }));
    }).on('error', no);
  });
  try {
    for (const [p, type] of [['/app.js', 'text/javascript'], ['/app.css', 'text/css']]) {
      const r = await get(p, { 'accept-encoding': 'br' });
      assert.equal(r.s, 200); assert.ok(r.h['content-type'].startsWith(type)); assert.equal(r.h['content-encoding'], 'br');
      assert.deepEqual(zlib.brotliDecompressSync(r.b), read(p.slice(1)));
      assert.equal((await get(p, { 'accept-encoding': 'br', 'if-none-match': r.h.etag })).s, 304);
    }
  } finally { server.close(); server.closeAllConnections?.(); }
});
