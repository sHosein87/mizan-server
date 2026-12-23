'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), http = require('node:http'), zlib = require('node:zlib');
const { createApp } = require('./index');
const { memory } = require('./storage');
const data = JSON.parse(fs.readFileSync(__dirname + '/quran.json', 'utf8'));
const app = fs.readFileSync(__dirname + '/app.js', 'utf8');
const sec = app.slice(app.indexOf('/* MIZAN — Quran reader'), app.indexOf('/* MIZAN — family group'));
const M = { esc: s => String(s) };
vm.runInNewContext(sec, { M, localStorage: { getItem: () => null, setItem() {} }, fetch() {}, document: {}, window: {}, setTimeout, clearTimeout, console });
const plain = v => JSON.parse(JSON.stringify(v));

test('quran.json holds the complete text: 114 surahs, 6236 ayahs, known per-surah counts', () => {
  assert.equal(data.v, 1); assert.equal(data.s.length, 114);
  const counts = data.s.map(c => c[2].length);
  assert.equal(counts.reduce((a, b) => a + b, 0), 6236);
  const known = { 1: 7, 2: 286, 3: 200, 4: 176, 9: 129, 18: 110, 19: 98, 36: 83, 55: 78, 67: 30, 103: 3, 108: 3, 112: 4, 113: 5, 114: 6 };
  for (const [s, n] of Object.entries(known)) assert.equal(counts[s - 1], n, 'surah ' + s);
  assert.ok(data.s.every(c => typeof c[0] === 'string' && c[0] && ['meccan', 'medinan'].includes(c[1]) && c[2].every(t => typeof t === 'string' && t.length > 1)));
  assert.equal(data.s[0][2][0].replace(/\s/g, '').length, 'بِسۡمِٱللَّهِٱلرَّحۡمَٰنِٱلرَّحِيمِ'.length, 'al-Fatiha ayah 1 is the bismillah');
});
test('text only uses Arabic letters and Quranic marks the Amiri Quran font can draw; legacy open-tanween code points are re-encoded', () => {
  const all = data.s.flatMap(c => [c[0], ...c[2]]).join('');
  const bad = [...new Set([...all])].filter(ch => !/[\u0600-\u06FF\u08F0-\u08F2\u2009 ]/.test(ch));
  assert.deepEqual(bad, []);
  assert.doesNotMatch(all, /[\u0656\u0657\u065E]/);
  assert.match(all, /[\u08F0\u08F1\u08F2]/);
});
test('juz table is ascending and every start is a real ayah', () => {
  const J = plain(M.quranJuz);
  assert.equal(J.length, 30); assert.deepEqual(J[0], [1, 1]);
  J.forEach(([s, a], i) => { assert.ok(a >= 1 && a <= data.s[s - 1][2].length, 'juz ' + (i + 1)); if (i) assert.ok(s > J[i - 1][0] || (s === J[i - 1][0] && a > J[i - 1][1])); });
  assert.equal(M.quranJuzOf(1, 7), 1); assert.equal(M.quranJuzOf(2, 141), 1); assert.equal(M.quranJuzOf(2, 142), 2); assert.equal(M.quranJuzOf(2, 253), 3);
  assert.equal(M.quranJuzOf(78, 1), 30); assert.equal(M.quranJuzOf(114, 6), 30);
  assert.equal(M.quranNames.length, 114);
});
test('search folds vowel marks and the letter variants people type', () => {
  const n = M.quranNorm;
  assert.equal(n('ٱلرَّحۡمَٰنِ'), 'الرحمن'); assert.equal(n('الرحمن'), 'الرحمن');
  assert.equal(n('مُوسَىٰ'), n('موسی')); assert.equal(n('كتاب'), n('کتاب')); assert.equal(n('أَحَدٌ'), n('احد'));
  const hits = data.s.flatMap((c, i) => c[2].map((t, j) => [i + 1, j + 1, n(t)])).filter(x => x[2].includes(n('قل هو الله احد')));
  assert.deepEqual(hits.map(x => x.slice(0, 2)), [[112, 1]]);
});

function get(port, path, headers = {}) {
  return new Promise((ok, no) => http.get({ host: '127.0.0.1', port, path, headers }, res => {
    const c = []; res.on('data', d => c.push(d)); res.on('end', () => ok({ s: res.statusCode, h: res.headers, b: Buffer.concat(c) }));
  }).on('error', no));
}
test('server serves the Quran text and font (compressed text, revalidated), kept out of the SW precache', async () => {
  const server = createApp(memory(), Promise.resolve(), { noScheduler: true, push: { enabled: () => false } });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try {
    const port = server.address().port;
    const q = await get(port, '/quran.json', { 'accept-encoding': 'gzip' });
    assert.equal(q.s, 200); assert.match(q.h['content-type'], /application\/json/); assert.equal(q.h['content-encoding'], 'gzip');
    assert.deepEqual(JSON.parse(zlib.gunzipSync(q.b)), data);
    assert.equal((await get(port, '/quran.json', { 'if-none-match': q.h.etag, 'accept-encoding': 'gzip' })).s, 304);
    const f = await get(port, '/fonts/amiri-quran-arabic.woff2');
    assert.equal(f.s, 200); assert.equal(f.h['content-type'], 'font/woff2'); assert.equal(f.h['content-encoding'], undefined); assert.equal(f.b.subarray(0, 4).toString(), 'wOF2');
    assert.equal((await get(port, '/fonts/../index.js')).s, 404);
    assert.equal((await get(port, '/tools/build-quran.cjs')).s, 404);
  } finally { server.close(); server.closeAllConnections?.(); }
  const sw = fs.readFileSync(__dirname + '/sw.js', 'utf8');
  assert.deepEqual(plain(vm.runInNewContext(sw.match(/LAZY = (\[[^\]]*\])/)[1])), ['/quran.json', '/fonts/amiri-quran-arabic.woff2']);
  assert.doesNotMatch(sw.match(/const FILES = (\[[^\]]*\])/)[1], /quran|fonts/);
  assert.match(sw, /const KEEP = 'quran-v1'/);
  assert.ok(!'quran-v1'.startsWith('mizan-'), 'activate must not delete it');
});
