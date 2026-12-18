'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { validRange, validSnapshot, createApp } = require('./index');
const { memory } = require('./storage');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const sw = fs.readFileSync(__dirname + '/sw.js', 'utf8');
function client() {
  const localStorage = {
    getItem(k) { return this[k] ?? null; },
    setItem(k, v) { this[k] = v; },
    removeItem(k) { delete this[k]; }
  };
  const ctx = { window: {}, self: {}, navigator: {}, localStorage, console: { error() {} } };
  const section = (start, end) => html.slice(html.indexOf('/* MIZAN — ' + start), html.indexOf('/* MIZAN — ' + end));
  vm.runInNewContext(section('core utilities','colour themes') + section('data model','shared UI'), ctx);
  return { M: ctx.window.M, localStorage };
}
test('app and worker compile and agree on version and icon', () => {
  new vm.Script(html.split('<script>')[1].split('</script>')[0]);
  new vm.Script(sw);
  assert.ok(sw.includes('mizan-' + client().M.VERSION + '-'));
  for (const code of [html, sw]) {
    assert.ok(code.includes("icon: 'icon-192.png'"));
    assert.ok(!code.includes('icons/icon-192.png'));
  }
});
test('calendar dates and chronological ranges', () => {
  assert.ok(validRange({s:'2024-02-29'}));
  for (const s of ['2025-02-29','2026-04-31','2026-00-01',null]) assert.equal(validRange({s}), null);
  assert.equal(validRange({s:'2026-01-02',e:'2026-01-01'}), null);
});
test('snapshot rejects invalid maps and out-of-range times', () => {
  const snap = {v:1,prayer:{days:null}};
  assert.equal(validSnapshot(snap), null);
  snap.prayer.days = {};
  snap.extras = [{t:'time',d:{'2026-01-01':'24:00'}}];
  assert.equal(validSnapshot(snap), null);
  snap.extras[0].d['2026-01-01'] = '23:59';
  assert.ok(validSnapshot(snap));
});
test('logical day follows the local clock across both DST changes', () => {
  const old = process.env.TZ;
  try {
    process.env.TZ = 'America/New_York';
    const { M } = client();
    assert.equal(M.today(3,new Date('2026-03-08T03:30:00-04:00')), '2026-03-08');
    assert.equal(M.today(3,new Date('2026-11-01T02:30:00-05:00')), '2026-10-31');
  } finally { if (old) process.env.TZ = old; else delete process.env.TZ; }
});
test('unknown move leaves the list intact', () => {
  const list = [{id:'a'}];
  assert.equal(client().M.move(list,'missing',1),false);
  assert.deepEqual(list,[{id:'a'}]);
});
test('backup round trip and invalid records', async () => {
  const {M} = client();
  await M.load();
  await M.setNote('2024-02-29','_note','آزمون');
  const data = M.exportData();
  assert.equal(M.parseBackup(JSON.stringify(data)).days['2024-02-29'].e._note.n,'آزمون');
  for (const days of [[],{'2025-02-29':{e:{}}},{'2024-02-29':{e:[]}},{'2024-02-29':{e:{a:null}}}])
    assert.throws(() => M.parseBackup(JSON.stringify({...data,days})));
});
test('failed restore preserves prior state, journal and sync queue', async () => {
  const {M,localStorage} = client();
  await M.load();
  await M.setValue('2026-01-01','h_brush',true);
  localStorage['mizan-journal:config'] = 'pending';
  localStorage.setItem = () => { throw Error('full'); };
  let calls = 0;
  M.tomb = M.syncChanged = () => calls++;
  assert.equal(await M.replaceAll(M.defaultConfig(),{}),false);
  assert.equal(M.value('2026-01-01','h_brush'),true);
  assert.equal(localStorage['mizan-journal:config'],'pending');
  assert.equal(calls,0);
});
test('restore queues the newly imported days and survives reload', async () => {
  const {M} = client();
  await M.load();
  let queued;
  M.syncChanged = info => { if (info.all) queued = Object.keys(M.state.days); };
  assert.ok(await M.replaceAll(M.defaultConfig(),{'2026-01-01':{e:{h_brush:{v:true}}}}));
  assert.deepEqual(queued,['2026-01-01']);
  await M.load();
  assert.equal(M.value('2026-01-01','h_brush'),true);
});
test('local HTTP server handles non-object JSON as a client error', async t => {
  const server = createApp(memory(),Promise.resolve(),{noScheduler:true,push:{enabled:()=>false}});
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  for (const body of ['null','[]','false'])
    assert.equal((await fetch(base+'/api/acct/register',{method:'POST',body})).status,400);
  assert.equal((await (await fetch(base+'/api/health')).json()).db,true);
});
test('sync counts replacements by net growth and validates batches before writing', async t => {
  const store = memory();
  const server = createApp(store,Promise.resolve(),{noScheduler:true,push:{enabled:()=>false}});
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  t.after(() => server.close());
  const post = (path,body) => fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,{method:'POST',body:JSON.stringify(body)});
  const acct = await (await post('acct/register',{user:'sample',proof:'a'.repeat(64)})).json();
  const push = items => post('sync/push',{acct,items});
  const cfg = {k:'cfg',v:'abcd',ver:0};
  assert.equal((await push([cfg,{...cfg,k:'d:2026-02-31'}])).status,400);
  assert.equal((await store.usage('sample')).keys,0);
  assert.equal((await push([cfg])).status,200);
  assert.deepEqual((await (await push([cfg])).json()).conflicts,['cfg']);
  store.usage = async () => ({keys:1,bytes:16*1024*1024});
  assert.equal((await push([{...cfg,v:'abcde',ver:1}])).status,413);
  assert.equal((await push([{...cfg,v:'a',ver:1},{k:'grp',v:'xyz',ver:0}])).status,200);
  assert.equal((await (await post('sync/pull',{acct,since:0})).json()).items.length,2);
});
