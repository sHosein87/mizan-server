'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), zlib = require('node:zlib');
const { createApp } = require('./index');
const { memory } = require('./storage');

async function withServer(fn) {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false } });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const get = (path, headers = {}, method = 'GET') => new Promise((ok, no) => {
    const req = http.request({ host: '127.0.0.1', port: server.address().port, path, method, headers }, res => {
      const chunks = []; res.on('data', c => chunks.push(c)); res.on('end', () => ok({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    }); req.on('error', no); req.end();
  });
  try { await fn(get); } finally { server.close(); server.closeAllConnections?.(); }
}
const original = fs.readFileSync(__dirname + '/app.js');

test('app.js is compressed on request and decodes to the exact file', () => withServer(async get => {
  const br = await get('/app.js', { 'accept-encoding': 'gzip, deflate, br' });
  assert.equal(br.status, 200); assert.equal(br.headers['content-encoding'], 'br'); assert.equal(br.headers.vary, 'Accept-Encoding');
  assert.ok(br.body.length < original.length / 2, 'brotli at least halves the script');
  assert.deepEqual(zlib.brotliDecompressSync(br.body), original);
  const gz = await get('/app.js', { 'accept-encoding': 'gzip' });
  assert.equal(gz.headers['content-encoding'], 'gzip'); assert.deepEqual(zlib.gunzipSync(gz.body), original);
  const plain = await get('/app.js');
  assert.equal(plain.headers['content-encoding'], undefined); assert.deepEqual(plain.body, original);
  assert.equal(Number(plain.headers['content-length']), original.length);
}));

test('/ serves the small index.html untouched and uncompressed', () => withServer(async get => {
  const r = await get('/', { 'accept-encoding': 'br' });
  assert.equal(r.status, 200); assert.deepEqual(r.body, fs.readFileSync(__dirname + '/index.html'));
}));

test('ETag revalidation returns 304 per encoding, and a different encoding does not match', () => withServer(async get => {
  const first = await get('/app.js', { 'accept-encoding': 'gzip' }), tag = first.headers.etag;
  assert.ok(tag);
  const again = await get('/app.js', { 'accept-encoding': 'gzip', 'if-none-match': tag });
  assert.equal(again.status, 304); assert.equal(again.body.length, 0); assert.equal(again.headers['cache-control'], 'no-cache');
  assert.equal((await get('/app.js', { 'accept-encoding': 'gzip', 'if-none-match': 'W/' + tag })).status, 304);
  assert.equal((await get('/app.js', { 'if-none-match': tag })).status, 200, 'gzip ETag must not validate the identity body');
}));

test('HEAD has headers but no body; images are not compressed and stay cacheable; unknown paths fall through', () => withServer(async get => {
  const head = await get('/', { 'accept-encoding': 'gzip' }, 'HEAD');
  assert.equal(head.status, 200); assert.equal(head.body.length, 0); assert.ok(Number(head.headers['content-length']) > 0);
  const png = await get('/icon-192.png', { 'accept-encoding': 'gzip, br' });
  assert.equal(png.status, 200); assert.equal(png.headers['content-encoding'], undefined); assert.match(png.headers['cache-control'], /max-age=86400/);
  assert.equal((await get('/package.json')).status, 404, 'only allow-listed files are served');
  assert.equal((await get('/../index.js')).status, 404);
}));

test('security headers are on the app and nosniff is on the API', () => withServer(async get => {
  const h = (await get('/')).headers;
  assert.equal(h['x-frame-options'], 'DENY'); assert.match(h['content-security-policy'], /frame-ancestors 'none'/);
  assert.equal((await get('/app.js')).headers['content-security-policy'], "frame-ancestors 'none'", 'other files keep the plain header');
  assert.equal(h['x-content-type-options'], 'nosniff'); assert.equal(h['referrer-policy'], 'no-referrer');
  assert.match(h['strict-transport-security'], /max-age=\d+/); assert.match(h['permissions-policy'], /camera=\(\)/);
  assert.equal((await get('/sw.js')).headers['cache-control'], 'no-cache');
  const api = await get('/api/health');
  assert.equal(api.status, 200); assert.equal(api.headers['x-content-type-options'], 'nosniff');
}));
test('compression respects zero quality and prefers higher weights',()=>withServer(async get=>{
  const plain=await get('/app.js',{'accept-encoding':'br;q=0, gzip;q=0'});
  assert.equal(plain.headers['content-encoding'],undefined);
  const zipped=await get('/app.js',{'accept-encoding':'br;q=0.1, gzip;q=1'});
  assert.equal(zipped.headers['content-encoding'],'gzip');
}));
