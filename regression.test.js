'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { validRange, validSnapshot, createApp } = require('./index');
const { memory } = require('./storage');
const html = fs.readFileSync(__dirname + '/app.js', 'utf8');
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
  new vm.Script(html);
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
  snap.extras[0].d['2026-01-02'] = false; // Explicitly marked skipped, a valid time entry.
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

const sectionOf=(start,end)=>html.slice(html.indexOf('/* MIZAN — '+start),html.indexOf('/* MIZAN — '+end));
test('group API and table retain identity and totals for 72,000 vs 7,200, even at the score cap',async t=>{
  const server=createApp(memory(),Promise.resolve(),{noScheduler:true,push:{enabled:()=>false}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  const call=async(path,method,payload)=>{
    const res=await fetch(base+'/api/'+path+'?_m='+method,{method:'POST',body:JSON.stringify(payload)});
    const data=await res.json();
    assert.equal(res.status,200,data.error);
    return data;
  };
  const auth=m=>({id:m.memberId,token:m.token});
  const owner=await call('groups','POST',{displayName:'مدیر',name:'نمونه',kind:'general'});
  const {M,localStorage}=client();
  const today='2026-12-19',start=M.addDays(today,-9);
  const goal={n:'صلوات',s:start,t:100000};
  await call('group','PUT',{auth:auth(owner),rules:[{k:'counter',n:goal.n,g:100,w:100}],goal,range:{s:start,e:today}});
  const people=[];
  for(const [name,value] of [['مادر',720],['پسرعمه',7200]]){
    const who=await call('join','POST',{code:owner.code,displayName:name});
    people.push(who);
    const d=Object.fromEntries(M.range(start,today).map(date=>[date,value]));
    d[M.addDays(start,-1)]=999;
    await call('me','PUT',{auth:auth(who),snapshot:{v:1,prayer:{days:{[today]:[1,0,0,0,0,0,0,0]}},extras:[{n:goal.n,t:'counter',gs:45,d}]}});
  }
  const group=await call('group','GET',{auth:auth(owner),today});
  assert.equal(group.members.find(x=>x.id===people[1].memberId).snapshot.extras[0].gs,72000);
  assert.deepEqual(group.members.find(x=>x.id===people[0].memberId).snapshot.prayer.days,{});
  assert.equal(group.rules.range.s,start);
  localStorage.setItem('mizan-group',JSON.stringify({...auth(owner),server:base,code:owner.code,kind:'general',share:{}}));
  Object.assign(M,{todayKey:()=>today,globalStart:()=>start,icon:()=>'',render(){},overlayOpen:()=>false});
  M.state.config={settings:{},items:[]};
  const source=sectionOf('family group:','Iran provinces').replace('  M.groupEvents = {','  M.fetchBoard=refresh; M.groupEvents = {');
  vm.runInNewContext(source,{M,localStorage,addEventListener(){},location:new URL(base),navigator:{onLine:true},fetch,AbortController,URL,setTimeout,clearTimeout,console});
  await M.fetchBoard();
  const root={querySelector:()=>null};
  M.renderGroup(root);
  const rows=root.innerHTML.match(/<button class="g-row [\s\S]*?<\/button>/g);
  assert.match(rows[0],/پسرعمه[\s\S]*۷۲٬۰۰۰/);
  assert.match(rows[1],/مادر[\s\S]*۷٬۲۰۰/);
  assert.match(root.innerHTML,/۷۹٬۲۰۰/);
  assert.doesNotMatch(root.innerHTML,/consent|نپذیرفته/);
  await M.groupEvents.click({target:{closest:()=>({dataset:{g:'period',n:'1'}})}});
  M.renderGroup(root);
  assert.match(root.innerHTML,/<button class="g-row [^>]+>[^]*?پسرعمه[^]*?۷٬۲۰۰/);
  assert.match(root.innerHTML,/۷۹٬۲۰۰/);
});

test('long goals use only matching earlier history and reject ambiguous labels',()=>{
  const {project}=require('./group-board');
  const goal={n:'کار',s:'2025-01-01',e:null},since='2026-01-01';
  const extra={n:'كار',t:'counter',d:{[since]:5},carry:{s:goal.s,e:null,before:since,value:125}};
  const run=(extras,g=goal)=>project(validSnapshot({v:1,since,prayer:{days:{}},extras}),'general',{goal:g},since);
  assert.equal(run([extra]).extras[0].gs,130);
  assert.equal(run([extra],{...goal,s:'2025-03-01'}).extras[0].gs,undefined);
  assert.equal(run([extra,{...extra,n:'کار'}]).extras.length,0);
  assert.equal(run([{...extra,d:{[since]:0},carry:undefined}],{...goal,s:since}).extras[0].gs,0);
});

test('first use offers direct login, restore, opt-in account creation or local tracking',async()=>{
  for(const path of ['login','restore','register','local']) {
    const {M}=client(), events={}, actions=[];
    const el={addEventListener:(k,fn)=>events[k]=fn,setAttribute(){},remove(){}};
    const document={createElement:()=>el,body:{appendChild(){},classList:{add(){},remove(){}}},addEventListener(){},querySelector:()=>({click:()=>actions.push('restore')})};
    M.state.config={items:[],categories:[],settings:{}};
    Object.assign(M,{icon:()=>'',render(){},renderNav(){},saveConfig:async()=>true,toast(){},go(){},sync:{state:()=>null,openLogin:()=>actions.push('login'),openRegister:()=>actions.push('register')}});
    vm.runInNewContext(sectionOf('profile:','qibla,'),{M,document});
    M.onboard({fresh:true});
    const click=(o,v)=>events.click({target:{closest:()=>({dataset:{o,v}})}});
    if(path==='login'||path==='restore')await click(path);
    else{
      await click(path==='register'?'account':'next');await click('mode','religious');await click('next');await click('next');
      if(path==='local'){assert.doesNotMatch(el.innerHTML,/ساخت حساب و همگام‌سازی/,'offline start: no account nagging at the end');await click('next');assert.equal(M.state.config.settings.profile.mode,'religious');assert.deepEqual(actions,[]);continue;}
      assert.match(el.innerHTML,/ساخت حساب و همگام‌سازی/);
      await click(path==='local'?'local':'next');
      assert.equal(M.state.config.settings.profile.mode,'religious');
    }
    assert.deepEqual(actions,path==='local'?[]:[path]);
  }
});

test('memberships have independent prayer and counter visibility, conflicts keep the local identity',()=>{
  const {M,localStorage}=client();
  const base={server:'https://example.test',code:'ABCD1234',token:'fixture',kind:'religious',share:{items:{counter:true}}};
  localStorage.setItem('mizan-group',JSON.stringify({...base,id:'local'}));
  const source=sectionOf('family group:','Iran provinces').replace('  M.groupEvents = {','  M.snapshotForTest=snapshot; M.groupEvents = {');
  vm.runInNewContext(source,{M,localStorage,addEventListener(){},location:new URL(base.server),URL});
  const day='2026-12-19';
  Object.assign(M,{todayKey:()=>day,globalStart:()=>day,expected:(_,d)=>d===day,value:(_,id)=>id==='counter'?42:true});
  M.state.config={settings:{},items:[{prayer:true,id:'p',type:'bool'},{id:'counter',type:'counter',name:'صلوات'}]};
  const a=M.snapshotForTest(base), b=M.snapshotForTest({...base,kind:'general',share:{}});
  assert.equal(a.prayer.days[day][0],1);
  assert.equal(a.extras[0].d[day],42);
  assert.equal(Object.keys(b.prayer.days).length,0);
  assert.equal(b.extras.length,0);
  assert.equal(M.groupSync.merge({list:[{...base,id:'other'}]}),false);
  assert.equal(M.groupSync.export().list[0].id,'local');
});

test('failed purge leaves both the definition and history intact',async()=>{
  const {M,localStorage}=client();await M.load();
  await M.setValue('2026-01-01','h_brush',true);
  localStorage.setItem=()=>{throw Error('full')};M.toast=()=>{};
  assert.equal(await M.purgeItem('h_brush'),false);
  assert.ok(M.item('h_brush'));assert.equal(M.value('2026-01-01','h_brush'),true);
});
test('stale fallback tab does not overwrite a newer snapshot',async()=>{
  const {M,localStorage}=client();await M.load();
  localStorage.setItem('mizan-data-v1','{"other":true}');
  assert.equal(await M.saveConfig(),false);
  assert.equal(localStorage.getItem('mizan-data-v1'),'{"other":true}');
});
test('invalid known activity values are rejected before restore',async()=>{
  const {M}=client();await M.load();
  const data=M.exportData();
  for(const [id,v] of [['h_brush',3],['h_salawat',-1],['_fast','invalid'],['p_fajr','unknown']]){
    data.days={'2026-01-01':{e:{[id]:{v}}}};
    assert.throws(()=>M.parseBackup(JSON.stringify(data)),/مقدار نامعتبر/);
  }
});

test('sync enforces UTF-8 byte limits and reports actual multibyte usage', async t => {
  const store = memory();
  const server = createApp(store,Promise.resolve(),{noScheduler:true,push:{enabled:()=>false}});
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  t.after(() => server.close());
  const post = (path,body) => fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,{method:'POST',body:JSON.stringify(body)});
  const acct = await (await post('acct/register',{user:'utfbytes',proof:'b'.repeat(64)})).json();
  const push = items => post('sync/push',{acct,items});
  const accepted = 'س'.repeat(80 * 1024);
  assert.equal(Buffer.byteLength(accepted,'utf8'),160 * 1024);
  assert.equal((await push([{k:'cfg',v:accepted,ver:0}])).status,200);
  assert.equal((await store.usage('utfbytes')).bytes,160 * 1024);
  assert.equal((await store.stats('utfbytes')).bytes,160 * 1024);
  assert.equal((await store.blobInfo('utfbytes',['cfg'])).get('cfg').size,160 * 1024);
  const oversized = 'س'.repeat(80 * 1024 + 1);
  assert.equal((await push([{k:'grp',v:oversized,ver:0}])).status,400);
  assert.equal((await store.usage('utfbytes')).keys,1);
});

test('sync dirty markers continue after reload and never reuse a persisted in-flight marker', () => {
  const { M, localStorage } = client();
  localStorage.setItem('mizan-sync', JSON.stringify({
    server: 'https://example.test', user: 'sample', token: 'token',
    key: 'AA==', cursor: 0, ver: {}, dirty: { cfg: 1 }, first: false, last: 0
  }));
  const ctx = {
    M, localStorage, crypto: require('node:crypto').webcrypto,
    TextEncoder, TextDecoder, Uint8Array,
    setTimeout: () => 1, clearTimeout() {},
    console: { error() {} }
  };
  vm.runInNewContext(sectionOf('optional account:', 'native installer updates'), ctx);
  M.syncChanged({ config: true });
  assert.equal(M.sync.state().dirty.cfg, 2);
});


test('group snapshots calculate past unrecorded prayers as replaceable automatic qaza',()=>{
  const {M,localStorage}=client();
  const past='2026-12-29', today='2026-12-31';
  const statuses=[
    {id:'s_ontime',kind:'ontime'},{id:'s_first',kind:'delay_ok'},{id:'s_lazy',kind:'delay_lazy'},
    {id:'s_qdone',kind:'qaza_done'},{id:'s_missed',kind:'missed'}
  ];
  M.state.config={settings:{},items:[{id:'p_fajr',name:'صبح',prayer:true,type:'status',statuses}]};
  const values={[past]:undefined,[today]:'s_ontime'};
  Object.assign(M,{todayKey:()=>today,globalStart:()=>past,range:()=>[past,today],addDays:(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10),expected:()=>true,value:(d)=>values[d],status:(item,id)=>statuses.find(x=>x.id===id),num:String,fa:String,esc:s=>s});
  localStorage.setItem('mizan-group',JSON.stringify({token:'fixture',kind:'religious',share:{}}));
  const source=sectionOf('family group:','Iran provinces').replace('  M.groupEvents = {','  M.snapshotForTest=snapshot; M.groupEvents = {');
  vm.runInNewContext(source,{M,localStorage,addEventListener(){},location:new URL('https://example.test'),navigator:{onLine:true},URL,setTimeout,clearTimeout,console});
  let snap=M.snapshotForTest();
  assert.equal(snap.prayer.days[past][8],1);
  assert.equal(snap.prayer.days[today][0],1);
  // A manual record entered days later replaces the derived automatic qaza in the next snapshot.
  values[past]='s_lazy';
  snap=M.snapshotForTest();
  assert.equal(snap.prayer.days[past][2],1);
  assert.equal(snap.prayer.days[past][8],0);
});

test('group prayer weighting makes one qaza equal three lazy delays',()=>{
  const {M,localStorage}=client();
  const source=sectionOf('family group:','Iran provinces').replace('  M.groupEvents = {','  M.tallyForTest=tally; M.groupEvents = {');
  Object.assign(M,{todayKey:()=> '2026-12-31',addDays:(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10),range:(from,to)=>[to]});
  localStorage.setItem('mizan-group',JSON.stringify({token:'fixture',kind:'religious'}));
  vm.runInNewContext(source,{M,localStorage,addEventListener(){},location:new URL('https://example.test'),navigator:{onLine:true},URL,setTimeout,clearTimeout,console});
  const make=(a)=>({snapshot:{prayer:{days:{'2026-12-31':a}}}});
  const qaza=M.tallyForTest(make([5,0,0,0,1,0,0,0,0]),1);
  const lazy=M.tallyForTest(make([5,0,3,0,0,0,0,0,0]),1);
  assert.equal(qaza.rate,lazy.rate);
  assert.equal(qaza.weightedPenalty,lazy.weightedPenalty);
});

test('individual goal members sort by nearest distance to the target without rank labels',()=>{
  const {M,localStorage}=client();
  const source=sectionOf('family group:','Iran provinces').replace('  M.groupEvents = {','  M.pgoalForTest=(list,g)=>{G.group={rules:{pgoal:g}};return pgoalSection(list)}; M.groupEvents = {');
  Object.assign(M,{fa:String,num:String,esc:s=>s,fmtDate:()=> 'تاریخ',diffDays:()=>0});
  localStorage.setItem('mizan-group',JSON.stringify({token:'fixture',kind:'religious'}));
  vm.runInNewContext(source,{M,localStorage,addEventListener(){},location:new URL('https://example.test'),navigator:{onLine:true},URL,setTimeout,clearTimeout,console});
  const list=[{id:'far',name:'دور',snapshot:{extras:[{t:'counter',n:'صلوات',ps:40}]}},{id:'near',name:'نزدیک',snapshot:{extras:[{t:'counter',n:'صلوات',ps:95}]}},{id:'over',name:'کمی بیشتر',snapshot:{extras:[{t:'counter',n:'صلوات',ps:110}]}}];
  const html=M.pgoalForTest(list,{n:'صلوات',t:100,s:'2026-12-01',m:'total'});
  assert.ok(html.indexOf('نزدیک')<html.indexOf('کمی بیشتر'));
  assert.ok(html.indexOf('کمی بیشتر')<html.indexOf('دور'));
  assert.doesNotMatch(html,/نفر اول|نفر دوم|نفر سوم/);
});



test('group snapshot API accepts automatic-qaza counts and upgrades legacy arrays',()=>{
  const date=new Date(Date.now()+14*3600000).toISOString().slice(0,10);
  const legacy=validSnapshot({v:1,prayer:{days:{[date]:[1,0,0,0,0,0,0,0]}}});
  assert.equal(legacy.prayer.days[date].length,9);
  assert.equal(legacy.prayer.days[date][8],0);
  const current=validSnapshot({v:1,prayer:{days:{[date]:[1,0,0,0,0,0,0,0,1]}}});
  assert.equal(current.prayer.days[date][8],1);
});


test('a prayer not yet due today is excluded, then becomes pending without becoming qaza before day end',()=>{
  const {M}=client();
  M.state.config={settings:{dayStart:0,restDays:{}},items:[]};
  M.value=()=>undefined;
  M.notYetDue=()=>true;
  const source=sectionOf('all statistics are derived from recorded data only. Pure functions.','shared UI');
  vm.runInNewContext(source,{M});
  const prayer={id:'p_maghrib',prayer:true,type:'status'};
  const today='2026-12-31';
  assert.equal(M.expected(prayer,today,today,today),false);
  M.notYetDue=()=>false;
  assert.equal(M.expected(prayer,today,today,today),true);
});
