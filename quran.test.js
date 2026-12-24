'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), http = require('node:http'), zlib = require('node:zlib');
const { createApp } = require('./index');
const { memory } = require('./storage');
const data = JSON.parse(fs.readFileSync(__dirname + '/quran.json', 'utf8'));
const app = fs.readFileSync(__dirname + '/app.js', 'utf8');
const sec = app.slice(app.indexOf('/* MIZAN — Quran reader'), app.indexOf('/* MIZAN — family group'));
const M = { esc: s => String(s) };
vm.runInNewContext(sec, { M, localStorage: { getItem: () => null, setItem() {} }, fetch() {}, document: { addEventListener() {} }, window: {}, setTimeout, clearTimeout, console });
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

test('604-page table: ordered, valid ayahs, known anchors, consistent with the juz table', () => {
  const P = plain(M.quranPages);
  assert.equal(P.length, 604); assert.deepEqual(P[0], [1, 1]); assert.deepEqual(P[1], [2, 1]); assert.deepEqual(P[2], [2, 6]);
  P.forEach(([s, a], i) => { assert.ok(a >= 1 && a <= data.s[s - 1][2].length, 'page ' + (i + 1)); if (i) assert.ok(s * 1000 + a > P[i - 1][0] * 1000 + P[i - 1][1], 'order ' + (i + 1)); });
  assert.deepEqual(P.slice(-3), [[106, 1], [109, 1], [112, 1]]);
  assert.equal(M.quranPageOf(1, 1), 1); assert.equal(M.quranPageOf(2, 5), 2); assert.equal(M.quranPageOf(2, 6), 3); assert.equal(M.quranPageOf(114, 6), 604); assert.equal(M.quranPageOf(112, 1), 604);
  plain(M.quranJuz).forEach(([s, a], i) => { if (i) assert.ok(M.quranPageOf(s, a) > M.quranPageOf(...plain(M.quranJuz)[i - 1]), 'juz pages ' + (i + 1)); });
  assert.equal(M.quranPageOf(2, 142), 22); assert.equal(M.quranPageOf(78, 1), 582);
});
test('obligatory sajda ayahs exist', () => {
  assert.deepEqual([...M.quranSajda].sort(), ['32:15', '41:38', '53:62', '96:19']);
  for (const r of M.quranSajda) { const [s, a] = r.split(':').map(Number); assert.ok(a <= data.s[s - 1][2].length); }
});
test('khatm plan: daily target, pages left, progress and completion', () => {
  const p = { days: 30, start: '2026-01-01', base: 1, at: [1, 1] }, plan = M.quranPlan;
  let r = plan(p, '2026-01-01', [1, 1]);
  assert.equal(r.day, 1); assert.equal(r.target, 21); assert.equal(r.left, 21); assert.equal(r.pct, 0); assert.equal(r.done, false);
  r = plan(p, '2026-01-01', plain(M.quranPages)[20]); assert.equal(r.left, 1); // on page 21: that page is still unfinished
  r = plan(p, '2026-01-01', plain(M.quranPages)[21]); assert.equal(r.left, 0); // page 22 reached: day 1 target page 21 is done
  r = plan(p, '2026-01-30', [1, 1]); assert.equal(r.day, 30); assert.equal(r.target, 604); assert.equal(r.late, false);
  r = plan(p, '2026-03-01', [1, 1]); assert.equal(r.day, 30); assert.equal(r.late, true);
  r = plan(p, '2025-12-25', [1, 1]); assert.equal(r.day, 1); // clock set back: never below day 1
  r = plan(p, '2026-01-10', [114, 6]); assert.equal(r.done, true); assert.equal(r.pct, 100); assert.equal(r.left, 0);
  r = plan({ days: 10, start: '2026-01-01', base: 301, at: [1, 1] }, '2026-01-10', [1, 1]);
  assert.equal(r.target, 604);
});
test('ayah of the day: refs valid, text identical to quran.json, one per day, rotates', () => {
  const dailySrc = app.slice(app.indexOf('const AYAT = ['), app.indexOf('M.AYAT = AYAT;'));
  const ctx = {}; vm.runInNewContext(dailySrc + ';this.out = AYAT;', ctx);
  const A = plain(ctx.out);
  assert.ok(A.length >= 20); assert.equal(new Set(A.map(x => x[0] + ':' + x[1])).size, A.length);
  for (const [s, a, t] of A) assert.equal(t, data.s[s - 1][2][a - 1], s + ':' + a);
  assert.match(app, /M\.quranDay = date => AYAT\[/);
});
test('quran settings (bookmarks, position, plan) are written into the synced account settings', () => {
  const store = {}, cfg = { settings: {} }, saved = [];
  const M2 = { esc: s => String(s), state: { config: cfg }, saveConfig: () => saved.push(JSON.stringify(cfg.settings.quran)) };
  const timers = [];
  vm.runInNewContext(sec, { M: M2, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, fetch() {}, document: { addEventListener() {} }, window: {},
    setTimeout: f => timers.push(f) && timers.length, clearTimeout() {}, console });
  M2.quranOpen = undefined;
  assert.ok(sec.includes("const SYNCED = ['marks', 'last', 'plan']"));
  assert.ok(sec.includes('cfg.quran = {') && sec.includes('flushT = setTimeout(flush, 4000)') && sec.includes("document.visibilityState === 'hidden'"));
});

test('Persian translation (Khorramshahi): same shape as the Arabic text, complete, plain text', () => {
  const fa = JSON.parse(fs.readFileSync(__dirname + '/fa-khorramshahi.json', 'utf8'));
  assert.equal(fa.v, 1); assert.equal(fa.t.length, 114);
  fa.t.forEach((r, i) => { assert.equal(r.length, data.s[i][2].length, 'surah ' + (i + 1)); r.forEach(x => { assert.equal(typeof x, 'string'); assert.ok(x.trim().length > 1 && x === x.trim()); }); });
  assert.equal(fa.t.flat().length, 6236);
  assert.equal(fa.t[0][0], 'به نام خداوند بخشنده مهربان'); assert.match(fa.t[111][0], /^بگو او خداوند یگانه است/);
  assert.ok(!fa.t.flat().some(x => /[<>&]/.test(x) || /[A-Za-z0-9]/.test(x)), 'no markup or latin letters/digits');
  assert.match(app, /fetch\('fa-khorramshahi\.json'\)/);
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
    const tr = await get(port, '/fa-khorramshahi.json', { 'accept-encoding': 'gzip' });
    assert.equal(tr.s, 200); assert.equal(tr.h['content-encoding'], 'gzip'); assert.equal(JSON.parse(zlib.gunzipSync(tr.b)).t.length, 114);
    const f = await get(port, '/fonts/amiri-quran-arabic.woff2');
    assert.equal(f.s, 200); assert.equal(f.h['content-type'], 'font/woff2'); assert.equal(f.h['content-encoding'], undefined); assert.equal(f.b.subarray(0, 4).toString(), 'wOF2');
    assert.equal((await get(port, '/fonts/../index.js')).s, 404);
    assert.equal((await get(port, '/tools/build-quran.cjs')).s, 404);
  } finally { server.close(); server.closeAllConnections?.(); }
  const sw = fs.readFileSync(__dirname + '/sw.js', 'utf8');
  assert.deepEqual(plain(vm.runInNewContext(sw.match(/LAZY = (\[[^\]]*\])/)[1])), ['/quran.json', '/fonts/amiri-quran-arabic.woff2', '/fa-khorramshahi.json', '/duas.json']);
  assert.doesNotMatch(sw.match(/const FILES = (\[[^\]]*\])/)[1], /quran|fonts/);
  assert.match(sw, /const KEEP = 'quran-v1'/);
  assert.ok(!'quran-v1'.startsWith('mizan-'), 'activate must not delete it');
});

test('duas.json: 66 bilingual texts, Arabic letters in recitations, no Persian letter forms or markup, served and cached for offline use', () => {
  const duas = JSON.parse(fs.readFileSync(__dirname + '/duas.json', 'utf8'));
  assert.equal(duas.v, 2); assert.equal(duas.d.length, 66);
  assert.equal(new Set(duas.d.map(x => x.id)).size, 66);
  assert.equal(duas.d.filter(x=>x.cat==='ziyarat').length,15);
  assert.deepEqual(duas.d.filter(x=>x.cat==='ramadan').map(x=>x.ram),Array.from({length:30},(_,i)=>i+1));
  assert.deepEqual(duas.d.filter(x=>x.cat==='week').map(x=>x.day),[0,1,2,3,4,5,6]);
  assert.equal(duas.d.flatMap(x=>x.segs).length,412);
  for (const x of duas.d) {
    assert.ok(x.t && x.s && x.n, x.id);
    const rec = x.segs.filter(s => s[0] === 'd').map(s => s[1]).join(' ');
    assert.ok(rec.length > (duas.d.indexOf(x)<10 ? 700 : 30), x.id + ' has text');
    assert.ok(Number.isInteger(x.ch) && x.blocks.length && x.blocks.every(Number.isInteger));
    assert.ok(x.segs.every(s=>s.length===3 && s[2].trim().length>4 && /[آ-ی]/.test(s[2]) && s[1]!==s[2] && !/[<>]/.test(s[2])),x.id+' Persian');
    assert.ok(x.segs.every(s => (s[0] === 'd' || s[0] === 'n') && typeof s[1] === 'string' && s[1].trim() === s[1] && s[1].length > 3));
    assert.doesNotMatch(x.segs.map(s => s[1]).join(''), /[\u06CC\u06A9<>&]/, x.id + ' keeps Persian letters or markup');
    assert.doesNotMatch(rec, /ا[\u064B-\u0652]?\u0652[\u064E\u064F\u0650]|ا[\u064E\u064F\u0650]\u0652/, x.id + ' alef+sukun hamza typing');
    assert.match(rec, /[\u064E\u064F\u0650]/, x.id + ' is vowelled');
  }
  const bare = s => s.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا'), segs = id => duas.d.find(x => x.id === id).segs.map(s => bare(s[1])).join(' ');
  assert.match(segs('kumayl'), /^اللهم اني اسالك برحمتك التي وسعت كل شيء/);
  assert.match(segs('faraj'), /^الهي عظم البلاء، وبرح الخفاء/);
  assert.match(segs('ashura'), /^السلام عليك يا ابا عبدالله/);
  assert.match(segs('iftitah'), /^اللهم اني افتتح الثناء بحمدك/);
  assert.match(segs('nudba'), /^الحمد لله رب العالمين وصلى الله على سيدنا محمد/);
  assert.match(segs('jamia'), /^السلام عليكم يا اهل بيت النبوة/);
  assert.match(segs('aminullah'), /^السلام عليك يا امين الله في ارضه/);
  assert.match(app, /duas: \{ label: 'ادعیه و زیارات'/);
  assert.match(fs.readFileSync(__dirname + '/sw.js', 'utf8'), /'\/duas\.json'/);
});

test('The Persian alignment file covers every paragraph in the published edition',()=>{
  const db = require('./duas.json');
  const translations = new Map();
  let current;
  for (const l of fs.readFileSync(__dirname+'/tools/duas-fa.txt','utf8').trim().split(/\r?\n/)){
    if (l.startsWith('@')) translations.set(l.slice(1),current=[]);
    else if(l) current.push([l.startsWith('!')?'n':'d',l.split('|')[1]]);
  }
  assert.equal(translations.size,db.d.length);
  for(const x of db.d)assert.deepEqual(x.segs.map(([k,a,f])=>[k,f]),translations.get(x.id),x.id);
  const abu=db.d.find(x=>x.id==='abuhamza');
  assert.match(M.quranNorm(abu.segs.at(-1)[1]),/لن يصيبني الا ما كتبت لي/);
  assert.equal(abu.segs[1][0],'n');
  assert.equal(db.d.find(x=>x.id==='ashura').segs.filter(([k])=>k==='n').length,4);
});
test('Reader retries a stale file, restores only valid bookmarks, handles blocked storage, and searches both languages', async()=>{
  const db=require('./duas.json'), root={}, results={};
  let calls=0;
  const settings={duas:{marks:[['faraj',3],['bad',5],null],fav:['absent'],last:{id:'faraj',n:44},plan:{id:'bad'}}};
  const m={esc:String,fa:String,en:String,weekday:()=>6,todayKey:()=>'2026-01-02',toHijri:()=>({hm:9,hd:7}),
    state:{config:{settings}},view:'duas',icon:()=>'',render:()=>m.renderDuas(root)};
  const document={querySelector:q=>q==='[data-d-results]'?results:null,querySelectorAll:()=>[],addEventListener(){},removeEventListener(){}};
  vm.runInNewContext(sec,{M:m,document,window:{addEventListener(){},removeEventListener(){},scrollTo(){},scrollY:0},
    setTimeout,clearTimeout,localStorage:{getItem(){throw Error();},setItem(){throw Error();}},
    fetch:async()=>({ok:true,json:async()=>++calls===1?{v:1,d:[]}:db})});
  const click=(du,opts={})=>m.duasEvents.click({target:{closest:()=>({dataset:{du,...opts}})}});
  const search=value=>m.duasEvents.input({target:{matches:()=>true,value}});
  const tick=()=>new Promise(r=>setImmediate(r));
  m.render();await tick();assert.match(root.innerHTML,/data-du="retry"/);
  await click('retry');await tick();assert.equal(calls,2);
  assert.doesNotMatch(root.innerHTML,/card d-resume/);
  assert.match(root.innerHTML,/d-picks[^]*data-id="ram7"/);
  search('إلهِي عَظُم البلاء');assert.match(results.innerHTML,/data-id="faraj" data-n="1"/);
  search('درماندگان در کمین یاری');assert.match(results.innerHTML,/data-id="abuhamza" data-n="[2-9]\d*"/);
  search('');await click('filter',{filter:'marks'});
  assert.equal((root.innerHTML.match(/card d-item/g)||[]).length,1);
  await click('open',{id:'faraj',n:1});
  assert.equal((root.innerHTML.match(/class="q-tr"/g)||[]).length,3);
  await click('favorite');await click('tr');
  assert.doesNotMatch(root.innerHTML,/class="q-tr"/);
  assert.deepEqual(plain(settings.duas.fav),['faraj']);
  assert.deepEqual(plain(settings.duas.last),{id:'faraj',n:1});
  assert.equal(settings.duas.plan,null);
  assert.equal('tr' in settings.duas,false);
  m.duasLeave();
});
