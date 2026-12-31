'use strict';
// Functional regressions for restore, records, group reports, feedback and readers.
// Use the app's real model and an isolated loopback group server.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { createApp } = require('./index.js');
const { memory } = require('./storage.js');
const code = fs.readFileSync(path.join(__dirname,'app.js'), 'utf8');
const TODAY = '2026-12-29';
function part(from, to, source = code) {
  const a = source.indexOf(from), b = source.indexOf(to, a + 1);
  assert.ok(a >= 0 && b > a, 'Update test boundaries for ' + from);
  return source.slice(a, b);
}
const section = (a, b) => part('/* MIZAN — ' + a, '/* MIZAN — ' + b);
function storage() {
  const map = new Map();
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) };
}
async function client() {
  const ctx = vm.createContext({
    window: {}, self: {}, document: {}, navigator: {}, localStorage: storage(), console, URL, Intl,
    setInterval() {}, setTimeout() {}, clearTimeout() {}, addEventListener() {}
  });
  vm.runInContext(section('core utilities', 'colour themes') + section('data model', 'shared UI')
    + section('daily money', 'bootstrap and routing'), ctx);
  const M = ctx.window.M;
  await M.load();
  Object.assign(M, { todayKey: () => TODAY, icon: () => '', render() {} });
  return { M, ctx };
}
const root = () => ({ querySelector: () => ({}) });
const rows = () => [['2026-12-20',10000], [TODAY,20000], ['2027-01-01',40000]]
  .map(([d,a],i) => ({ id:'m'+i, k:'out', d,a, c:'خرید', n:'' }));
async function sample() {
  const { M } = await client();
  const s = M.state.config.settings;
  s.money = { tx: rows() };
  s.todo = { items:[{id:'t1',t:'کار نمونه',done:false}] };
  await M.setValue(TODAY, 'h_salawat', 250);
  return JSON.stringify(M.exportData());
}
for (const op of ['replaceAll', 'mergeData']) {
  test('B1 ' + op + ' restores records in a fresh profile', async () => {
    const { M } = await client();
    const d = M.parseBackup(await sample());
    assert.equal(await M[op](d.config, d.days), true);
    const s = M.state.config.settings;
    assert.deepEqual([M.value(TODAY,'h_salawat'), s.money?.tx?.length ?? 0, s.todo?.items?.length ?? 0], [250,3,1]);
  });
}
for (const [kind, key, render] of [['money','tx','renderMoney'], ['todo','items','renderTodo']]) {
  test('B2 malformed ' + kind + ' is rejected or safely normalized before restore', async () => {
    const { M } = await client();
    const b = JSON.parse(await sample());
    b.config.settings[kind][key] = {};
    let data;
    try { data = M.parseBackup(JSON.stringify(b)); } catch { return; }
    if (await M.replaceAll(data.config, data.days)) assert.doesNotThrow(() => M[render](root()));
  });
}
function submitMoney(M, input) {
  const target = { a:{value:input}, n:{value:''}, c:{value:'خرید'} };
  M.moneyEvents.submit({ preventDefault() {}, target });
}
test('M1 default money date follows the app at rollover', async () => {
  const { M } = await client();
  M.renderMoney(root());
  M.todayKey = () => '2026-12-30';
  M.renderMoney(root());
  submitMoney(M,'۱۰۰٬۰۰۰');
  assert.equal(M.state.config.settings.money.tx.at(-1).d, M.todayKey());
});
test('M2 monthly expense matches the displayed Jalali month', async () => {
  const { M } = await client(), out = root();
  M.todayKey = () => '2027-01-05';
  M.state.config.settings.money = { tx: rows() };
  M.renderMoney(out);
  const summary = out.innerHTML.split('جمع این ماه').pop();
  assert.match(summary, /۶۰٬۰۰۰/);
});
test('M3 an invalid amount must not silently turn into a larger amount', async () => {
  const { M } = await client();
  M.renderMoney(root());
  submitMoney(M,'۱۲٫۵');
  assert.notEqual(M.state.config.settings.money.tx.at(-1)?.a, 125);
});
async function penalty() {
  const { M, ctx } = await client();
  M.state.config.items = M.state.config.items.filter(i => ['p_fajr','h_penalty'].includes(i.id));
  M.state.config.createdAt = TODAY;
  const it = M.item('h_penalty');
  it.penalty = { lazy: 500, qaza: 4000 }; // fixed larger rates so the partial / remaining cash amounts below stay meaningful (the default target is now 1000)
  await M.setValue(TODAY, 'p_fajr','s_missed');
  assert.equal(M.targetFor(it, TODAY), 4500);
  vm.runInContext(section('daily dashboard', 'monthly and 40-day reports').replace('  function openPay(item, date)', '  M.testOpenPay = openPay; function openPay(item, date)'), ctx);
  return { M, ctx, it };
}
test('P1 a cash-covered item counts as recorded in daily and period reports', async () => {
  const { M, it } = await penalty();
  await M.setPay(TODAY, it.id, 225000);
  assert.equal(M.evaluate(it, undefined, 0, TODAY).state, 'full');
  const line = M.periodStats(TODAY,TODAY).items.find(x => x.item.id === it.id).series[0];
  assert.deepEqual([M.dayStats(TODAY).coverage, line.state, M.unrecordedItems(TODAY).length], [1,'full',0]);
});
test('P1 one salawat out of 4500 remains partial in a report', async () => {
  const { M, it } = await penalty();
  await M.setValue(TODAY, it.id, 1);
  assert.equal(M.evaluate(it, 1, 0, TODAY).state, 'partial');
  assert.equal(M.periodStats(TODAY,TODAY).items.find(x => x.item.id === it.id).series[0].state, 'partial');
});
test('P2 remaining amount shown after an earlier partial payment', async () => {
  const { M, it } = await penalty();
  await M.setPay(TODAY, it.id, 50000);
  let html;
  M.sheet = (_, h) => { html = h; };
  M.testOpenPay(it,TODAY);
  const amount = html.match(/data-v="(\d+)">پرداخت همهٔ باقی‌مانده/)?.[1];
  assert.equal(amount, '175000');
});

// The server is bound to a random loopback port with temporary in-memory data only.
async function family(t) {
  const server = createApp(memory(), Promise.resolve(), {noScheduler:true, push:{enabled:()=>false}});
  await new Promise(r => server.listen(0,'127.0.0.1',r));
  t.after(() => { server.close(); server.closeAllConnections(); });
  const base = 'http://127.0.0.1:' + server.address().port;
  const localFetch = (url, options) => {
    assert.equal(new URL(url).origin, base);
    return fetch(url, {...options, redirect:'error'});
  };
  const call = async (endpoint, method, body) => {
    const res = await localFetch(base+'/api/'+endpoint+'?_m='+method, {method:'POST',body:JSON.stringify(body)});
    assert.equal(res.status, 200);
    return res.json();
  };
  const auth = m => ({id:m.memberId,token:m.token});
  const { M, ctx } = await client(), localStorage = ctx.localStorage;
  const owner = await call('groups','POST',{displayName:'مدیر',name:'نمونه',kind:'religious'});
  // Use the server's current day for integration fixtures, independent of the runner's timezone.
  const today = new Date().toISOString().slice(0,10);
  M.todayKey = () => today;
  const start = M.addDays(today,-20), end = M.addDays(today,-14);
  await call('group','PUT',{auth:auth(owner),rules:[{k:'counter',n:'صلوات',g:100,w:100}],range:{s:start,e:end}});
  for (const [name,old,recent] of [['الف',7200,72000],['ب',72000,7200]]) {
    const who = await call('join','POST',{code:owner.code,displayName:name});
    await call('me','PUT',{ auth:auth(who), snapshot:{ v:1, prayer:{days:{}},
      extras:[{n:'صلوات',t:'counter',d:{[end]:old,[today]:recent}}] } });
  }
  localStorage.setItem('mizan-group',JSON.stringify({...auth(owner),server:base,code:owner.code,kind:'religious',share:{}}));
  const screen = {clientWidth:252}, listeners = {}, out = {querySelector:()=>null};
  let report;
  Object.assign(M,{ globalStart:()=>start, render(){M.renderGroup(out)}, overlayOpen:()=>false,
    sheet:(_,h)=>{report=h}, view:'group' });
  M.state.config = {settings:{},items:[]};
  // Surface the existing refresh and report entry points without changing their bodies.
  const source = section('family group:', 'Iran provinces').replace('  M.groupEvents = {',
    '  M.fetchBoard=refresh; M.openReport=reportSheet; M.groupEvents = {');
  vm.runInNewContext(source, {M,localStorage,addEventListener:(k,f)=>{listeners[k]=f},
    document:{querySelector:()=>screen,addEventListener(){}},location:new URL(base),navigator:{onLine:true},
    fetch:localFetch,AbortController,URL,setTimeout,clearTimeout,console});
  await M.fetchBoard();
  M.render();
  const plain = s => s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  return { M, screen, listeners, mode:()=>out.innerHTML.match(/class="g-inner [^"]*"/)?.[0],
    table:()=>plain(out.innerHTML.split('class="g-table"').pop().split('</button>')[0]),
    week:(days=7)=>{M.openReport(days);return plain(report)},
    latest:()=>M.groupEvents.click({target:{closest:()=>({dataset:{g:'period',n:'7'}})}}) };
}
test('G1 control: fixed table and explicit latest week rank the correct members', async t => {
  const group = await family(t);
  assert.match(group.table(), /۱ ب ۱۰۰ ۷۲٬۰۰۰/);
  await group.latest();
  assert.match(group.table(), /۱ الف ۱۰۰ ۷۲٬۰۰۰/);
  assert.match(group.week(), /۱\. الف ۱۰۰ امتیاز · ۷۲٬۰۰۰/);
});
test('G1 weekly and monthly reports ignore the selected table period', async t => {
  const group = await family(t);
  const a = group.week();
  await group.latest();
  const b = group.week();
  assert.match(a, /۷ روز اخیر/);
  assert.equal(a, b);
  await group.M.groupEvents.click({target:{closest:()=>({dataset:{g:'period',n:'0'}})}});
  const month = group.week(30);
  assert.match(month, /۷۹٬۲۰۰/);
  assert.equal(group.week(), a);
  assert.match(group.table(), /۱ ب ۱۰۰ ۷۲٬۰۰۰/);
});
test('G2 resizing across the fit threshold should match a fresh draw', async t => {
  const g = await family(t);
  assert.match(g.mode(), /compact/);
  g.screen.clientWidth = 244;
  g.listeners.resize();
  await new Promise(r=>setTimeout(r,350));
  const afterResize = g.mode();
  g.M.render();
  assert.equal(afterResize, g.mode());
});
test('F1 a rejected message must not appear as sent', async () => {
  const { ctx, M } = await client();
  const events = {};
  ctx.addEventListener = (k,f) => {events[k]=f};
  ctx.navigator.onLine = true;
  ctx.localStorage.setItem('mizan-fb',JSON.stringify([{id:'0123456789abcdef',kind:'bug',text:'test',sent:false}]));
  let posts=0;
  ctx.fetch = async () => {posts++;return {ok:false,status:400}};
  vm.runInContext(section('feedback:', 'admin devices:'),ctx);
  await events.online();
  assert.equal(posts, 1);
  let html;
  M.sheet = (_, h) => {html=h};
  M.fbOpen();
  assert.ok(html.includes('test'));
  assert.equal(html.includes('ارسال شد'),false);
});
test('F2 queued offline messages should not disappear at the history limit', async () => {
  const {ctx,M} = await client();
  ctx.navigator.onLine = false;
  ctx.crypto = require('node:crypto').webcrypto;
  vm.runInContext(section('feedback:', 'admin devices:'),ctx);
  let form;
  M.sheet = (title,html,bind) => {
    form={}; bind({querySelector:q=>q==='form'?form:null},()=>{});
  };
  for (let n=0;n<51;n++) {
    M.fbOpen();
    form.onsubmit({preventDefault(){},target:{text:{value:'test'+n},kind:{value:'bug'},contact:{value:''}}});
  }
  const saved = JSON.parse(ctx.localStorage.getItem('mizan-fb'));
  assert.ok(saved.some(m=>m.text==='test0'), 'Oldest unacknowledged message disappeared');
});
test('R1 tapping the text pauses auto-scroll without requiring a drag', async () => {
  const {ctx,M} = await client();
  const events = {};
  const element = {setAttribute(){},classList:{toggle(){}},querySelector:()=>({setAttribute(){}})};
  ctx.document.createElement = () => element;
  ctx.document.body = {appendChild(){}};
  ctx.requestAnimationFrame = () => 1;
  ctx.cancelAnimationFrame = () => {};
  ctx.window.scrollY = 0;
  ctx.document.addEventListener = ctx.addEventListener = (k,f) => (events[k] ||= []).push(f);
  vm.runInContext(section('reader auto-scroll:', 'daily money'),ctx);
  M.autoScroll.show();
  assert.equal(M.autoScroll.state().run,true);
  for (const type of ['pointerdown','touchstart','touchend','pointerup','click']) {
    for(const fn of events[type]||[]) fn({type,target:{closest:()=>null}});
  }
  assert.equal(M.autoScroll.state().run,false);
});

test('restoring twice preserves local records and does not resurrect checked-off, deleted tasks', async () => {
  const { M } = await client();
  const b = M.parseBackup(await sample());
  M.state.config.settings.todo = {items:[{id:'keep',t:'کار محلی',done:false}]};
  for (let n=0; n<2; n++) {
    const before=JSON.stringify(M.state.config.settings);
    M.toolMergePreview(b.config);
    assert.equal(JSON.stringify(M.state.config.settings),before);
    assert.ok(await M.mergeData(b.config,b.days));
  }
  const s=M.state.config.settings;
  assert.equal(s.money.tx.length,3);
  assert.equal(s.todo.items.length,2);
  M.todoEvents.change({target:{closest:()=>({dataset:{id:'t1'},checked:true})}});
  M.todoEvents.click({target:{closest:()=>({dataset:{td:'clear'}})}});
  M.moneyEvents.click({target:{closest:()=>({dataset:{mn:'del',id:'m1'}})}});
  await M.waitForWrites();
  const again=M.parseBackup(JSON.stringify(M.exportData()));
  assert.ok(again.config.settings.todo.removed.t1);
  assert.ok(await M.mergeData(b.config,b.days));
  assert.equal(M.state.config.settings.todo.items.length,1);
  assert.equal(M.state.config.settings.todo.items[0].id,'keep');
  assert.equal(M.state.config.settings.money.tx.length,2);
});

test('two devices reconcile record edits and removals independently of the profile timestamp', async () => {
  const { M, ctx } = await client();
  Object.assign(ctx,{TextEncoder,TextDecoder});
  vm.runInContext(section('optional account:', 'native installer updates'),ctx);
  const a=M.defaultConfig(), b=M.defaultConfig();
  a.u=99; b.u=5;
  a.settings.todo={items:[{id:'t1',t:'A',done:false,updated:1}]};
  b.settings.todo={items:[{id:'t1',t:'A',done:true,updated:4},{id:'t2',t:'B',done:false}]};
  a.settings.money={tx:[rows()[0]],removed:{m1:120}};
  b.settings.money={tx:[rows()[1],rows()[2]]};
  for (const [l,r] of [[a,b],[b,a]]) {
    const result=M.sync.mergeConfig(l,r,false);
    assert.equal(result.settings.todo.items.length,2);
    assert.equal(result.settings.todo.items[0].done,true);
    assert.equal(result.settings.money.tx.map(t=>t.id).sort().join(','),'m0,m2');
    assert.equal(result.settings.money.removed.m1,120);
    assert.equal(JSON.stringify(M.sync.mergeConfig(result,r,false).settings), JSON.stringify(result.settings));
  }
});
test('non-integer amounts, malformed dates and duplicate record IDs are rejected before a restore', async () => {
  const { M } = await client(), source=await sample();
  for (const change of [
    s=>{s.money.tx[0].a=-1}, s=>{s.money.tx[0].d='2026-02-30'},
    s=>{s.money.tx[0].a=1.5}, s=>{s.todo.items[0].done='false'},
    s=>{s.todo.items.push(s.todo.items[0])}, s=>{s.money.tx[0].n=42}
  ]) {
    const b=JSON.parse(source); change(b.config.settings);
    assert.throws(()=>M.parseBackup(JSON.stringify(b)));
  }
});
test('quick payment adds the difference only once and preserves the already paid amount',async()=>{
  const {M,it}=await penalty();
  await M.setPay(TODAY,it.id,50000);
  let button;
  const input={value:'۵۰',focus(){}};
  M.sheet=(_,html,bind)=>{
    button={dataset:{v:html.match(/data-v="(\d+)"/)[1]}};
    bind({querySelector:q=>q==='[name=amt]'?input:{},querySelectorAll:()=>[button]},()=>{});
  };
  M.toast=()=>{};
  M.testOpenPay(it,TODAY);
  await button.onclick();
  assert.equal(M.penaltyPaid(TODAY,it).toman,225000);
  assert.equal(M.dayStats(TODAY).coverage,1);
});
test('milestones find the beginning of a long history once per scan',async()=>{
  const { M } = await client();
  M.mod=()=>true;
  for(const d of M.range(M.addDays(TODAY,-365),TODAY)) M.state.days[d]={e:{h_salawat:{v:10}}};
  const orig=M.globalStart;
  let scans=0;
  M.globalStart=()=>{scans++;return orig()};
  const defs=M.milestoneDefs();
  assert.ok(defs.find(x=>x.id==='salawat1000').date);
  assert.equal(scans,1);
  M.state.config.settings.milestones={on:false,got:{}};
  M.milestoneCheck();
  assert.equal(scans,1);
});
test('an acknowledgement for the oldest feedback preserves a new message arriving while in flight',async()=>{
  const {ctx}=await client(), events={}, sent=[];
  ctx.addEventListener=(k,f)=>{events[k]=f};
  ctx.navigator.onLine=true;
  const key='mizan-fb', first={id:'ab1234567890',text:'a',sent:false}, second={id:'cd1234567890',text:'b',sent:false};
  ctx.localStorage.setItem(key,JSON.stringify([first]));
  ctx.fetch=async(_,opts)=>{
    const {id}=JSON.parse(opts.body);
    sent.push(id);
    if(sent.length===1) ctx.localStorage.setItem(key,JSON.stringify([second,first]));
    if(sent.length>2) throw Error('duplicate send');
    return {ok:true,json:async()=>({ok:true,id})};
  };
  vm.runInContext(section('feedback:', 'admin devices:'),ctx);
  await events.online();
  assert.deepEqual(sent,[first.id,second.id]);
  const history=JSON.parse(ctx.localStorage.getItem(key));
  assert.equal(history.length,2);
  assert.ok(history.every(x=>x.sent));
});
test('in-app submit dispatch reaches the delegated tool handler and cancels native submission', async () => {
  const {M}=await client();
  let click, nativePrevented=false, submitted;
  const source = part('  /* Some previews and in-app viewers', '  /** Confirmation dialog');
  vm.runInNewContext(source, {Event,document:{addEventListener(type,listener) {
    if (type==='click') click=listener;
  }}});
  const form={a:{value:'۱۰۰٬۰۰۰'},c:{value:'خرید'},n:{value:''},
    dispatchEvent(e) {
      submitted=e;
      if (e.bubbles) {
        Object.defineProperty(e,'target',{value:form});
        M.moneyEvents.submit(e);
      }
    }};
  M.renderMoney(root());
  click({target:{closest:()=>({type:'submit', form})},preventDefault(){nativePrevented=true}});
  assert.ok(nativePrevented);
  assert.ok(submitted.bubbles && submitted.defaultPrevented);
  assert.equal(M.state.config.settings.money.tx.length,1);
  assert.equal(M.state.config.settings.money.tx[0].a,100000);
});
