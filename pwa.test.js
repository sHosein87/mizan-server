'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const read = name => fs.readFileSync(__dirname + '/' + name, 'utf8');
const html = read('app.js');
const worker = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));
test('installable manifest, shortcuts and offline assets agree', () => {
  assert.equal(manifest.display,'standalone');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) {
    const png = fs.readFileSync(__dirname + '/' + icon.src);
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20),icon.sizes);
    assert.ok(worker.includes("'" + icon.src + "'"));
  }
  assert.ok(read('index.html').includes('rel="apple-touch-icon"'));
});
test('offline shell uses current cache and leaves API and update checks alone', async () => {
  const events = {};
  vm.runInNewContext(worker, {
    URL, location:{origin:'https://example.org'},
    self:{addEventListener:(name, fn)=>events[name]=fn},
    caches:{open:async key=>{
      assert.ok(key.includes(html.match(/M.VERSION = '([^']+)'/)[1]));
      return {match:async req=>req === 'index.html' ? 'fallback' : req.url.endsWith('?go=data') ? 'home' : null};
    }},
    fetch:async()=>{throw Error('offline');}
  });
  const visit = path => {
    let result;
    events.fetch({request:{method:'GET',mode:'navigate',url:'https://example.org/'+path},respondWith:promise=>result=promise});
    return result;
  };
  assert.equal(visit('api/health'),undefined);
  assert.equal(visit('sw.js?1'),undefined);
  assert.equal(await visit('?go=data'),'home');
  assert.equal(await visit('other'),'fallback');
});
function app() {
  const result = { reloads:0 };
  const ctx = {
    M:{VERSION:html.match(/M.VERSION = '([^']+)'/)[1],fa:String,toast:s=>result.message=s,backend:()=> 'idb',
      waitForWrites:async()=>{},saveStatus:{hasError:()=>false}},
    location:{protocol:'https:',reload:()=>result.reloads++},
    document:{getElementById:()=>null,querySelectorAll:()=>[]},
    navigator:{serviceWorker:{getRegistration:async()=>({update:async()=>{result.checked=true}})}}, fetch:async()=>({ok:true,text:async()=>worker}),
    setTimeout:(fn,ms)=>setTimeout(fn,ms).unref(),clearTimeout
  };
  vm.runInNewContext(html.slice(html.indexOf('  function updateUI('),html.indexOf('  /** After an update')),ctx);
  return {ctx,result,M:ctx.M};
}
test('one click waits for writes, coalesces taps and reloads a prepared update once', async () => {
  const {M,result}=app();
  M.updatePending=true;
  let saved=false;
  M.waitForWrites=async()=>{assert.equal(result.reloads,0);saved=true;};
  await Promise.all([M.checkUpdate(),M.checkUpdate()]);
  assert.equal(saved,true);
  assert.equal(result.reloads,1);
});
test('failed save prevents reload',async()=>{
  const {M,result,ctx}=app();
  M.updatePending=true;
  ctx.document.getElementById=id=>id==='updbar'?{}:null;
  M.saveStatus.hasError=()=>true;
  await M.checkUpdate();
  assert.equal(result.reloads,0);
  assert.match(result.message,/ذخیره/);
});
test('current version and offline check both stay open',async()=>{
  const {M,result,ctx}=app();
  await M.checkUpdate();
  assert.equal(result.checked,true);
  assert.match(result.message,/آخرین نسخه/);
  ctx.fetch=async()=>{throw Error('offline');};
  await M.checkUpdate();
  assert.match(result.message,/اینترنت/);
  assert.equal(result.reloads,0);
  assert.equal(M.updating,false);
});
test('manual update downloads before reload',async()=>{
  const {M,result,ctx}=app();
  M.VERSION='3.3.3';
  ctx.navigator.serviceWorker.register=async()=>({update:async()=>{M.updatePending=true;}});
  await M.checkUpdate();
  assert.equal(result.reloads,1);
});
test('install prompt is single-use, with iOS guidance and standalone detection',async()=>{
  const events={};
  let message, prompts=0;
  const ctx={M:{toast:s=>message=s,sheet:(_,s)=>message=s},
    navigator:{userAgent:'iPhone'},matchMedia:()=>({matches:false}),
    document:{querySelector:()=>null},addEventListener:(k,fn)=>events[k]=fn};
  vm.runInNewContext(html.slice(html.indexOf('  let installPrompt'),html.indexOf('  const fxHint')),ctx);
  events.beforeinstallprompt({preventDefault(){},async prompt(){prompts++;}});
  await ctx.installApp();
  await ctx.installApp();
  assert.equal(prompts,1);
  assert.match(message,/Add to Home Screen/);
  events.appinstalled();
  await ctx.installApp();
  assert.match(message,/نصب شده/);
});

function desktopReminders() {
  const values = new Map(), messages = [], date = '2026-12-19';
  const M = {
    desktop:true, todayKey:()=>date,today:()=>date,addDays:()=>date,
    unrecordedItems:()=>M.state.days[date].e.p_fajr?.v===undefined?[1]:[], fa:String, ptNames:{fajr:'صبح'},
    state:{config:{settings:{},items:[{id:'p_fajr'}]},days:{[date]:{e:{}}}},
    ptTimes:()=>Object.fromEntries(['fajr','dhuhr','asr','maghrib','isha'].map((k,i)=>[k,new Date(Date.now()+(i?3600000:-10000))]))
  };
  vm.runInNewContext(html.slice(html.indexOf('/* MIZAN — reminders and notices.'),html.indexOf('/* MIZAN — optional account:')), {
    M, localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},
    window:{chrome:{webview:{postMessage:text=>messages.push(text)}}},
    document:{hidden:true,addEventListener(){}},setTimeout(){},setInterval(){}
  });
  M.remindInit();
  return {M,messages,settings:M.state.config.settings,entries:M.state.days[date].e};
}
test('tray sends one daily reminder and suppresses repeat checks',async()=>{
  const {M,messages,settings}=desktopReminders();
  settings.remind={on:true,times:['00:00']};
  await M.desktopTick();await M.desktopTick();
  assert.equal(messages.length,1);
  assert.match(messages[0],/^mizan:notice:امروز/);
});
test('tray posts the due adhan once and skips future prayers',async()=>{
  const {M,messages,settings}=desktopReminders();
  settings.pt={adhan:true};
  await M.desktopTick();await M.desktopTick();
  assert.deepEqual(messages,['mizan:notice:وقت اذان صبح است.']);
});
test('tray skips late and daily alerts for recorded prayers',async()=>{
  const {M,messages,settings,entries}=desktopReminders();
  settings.pt={late:30};
  M.ptTimes=()=>Object.fromEntries(['fajr','dhuhr','asr','maghrib','isha'].map((k,i)=>[k,new Date(Date.now()+(i?3600000:-1810000))]));
  entries.p_fajr={v:'done'};
  settings.remind={on:true,times:['00:00']};
  await M.desktopTick();
  assert.equal(messages.length,0);
});

test('Android sync shares only scheduling data and disables duplicate web reminders',async()=>{
  const requests=[], date='2026-12-19', entries={p_fajr:{note:'private'},p_asr:{v:false}};
  const M={localAlarms:true,esc:String,todayKey:()=>date,unrecordedItems:()=>Object.values(entries).filter(e=>e.v===undefined),today:()=>date,addDays:(_,n)=>'2026-12-'+(19+n),
    ptLoc:()=>({lat:35.7,lng:51.4,adhan:true,late:30}),
    state:{config:{settings:{dayStart:3,remind:{on:true,times:['21:30']}},items:[{id:'p_fajr'},{id:'p_asr'}]},days:{[date]:{e:entries}}}};
  let tick;
  vm.runInNewContext(html.slice(html.indexOf('/* MIZAN — reminders and notices.'),html.indexOf('/* MIZAN — optional account:')), {
    M,window:{prompt:(msg,body)=>{assert.equal(msg,'mizan-reminders');requests.push(JSON.parse(body));return '{"enabled":true,"daily":true,"exact":false}';}},
    document:{hidden:false,addEventListener(){},getElementById(){return null;}},setTimeout(){},setInterval(fn){tick=fn;}
  });
  M.remindInit();
  const c=requests[0].config;
  assert.equal(c.days[1].mask,4);
  assert.equal(c.days[1].complete,false);
  assert.equal(c.times[0],'21:30');
  assert.equal(c.late,30);
  assert.ok(!JSON.stringify(c).includes('private'));
  assert.match(M.remindCard(),/android-exact/);
  entries.p_fajr.v='done';
  M.state.config.settings.remind.on=false;
  M.androidRefresh();
  assert.equal(requests[1].config.days[1].mask,5);
  assert.equal(requests[1].config.days[1].complete,true);
  assert.equal(requests[1].config.times.length,0);
  await tick();
  assert.equal(requests.length,2);
  await M.remindEvent({type:'click',target:{closest:()=>({dataset:{rem:'android-test'}})}});
  assert.equal(requests[2].action,'test');
});

test('same-version update still consults the active worker and reloads changed assets',async()=>{
  const {M,result,ctx}=app();
  ctx.navigator.serviceWorker.getRegistration=async()=>({update:async()=>{M.updatePending=true}});
  ctx.navigator.serviceWorker.register=async()=>({update:async()=>{}});
  await M.checkUpdate();assert.equal(result.reloads,1);
});
test('paired prayer fires once even when the first is recorded after delivery',async()=>{
  const {M,messages,settings,entries}=desktopReminders();
  M.ptNames={dhuhr:'ظهر',asr:'عصر'};settings.pt={adhan:true};
  const at=new Date(Date.now()-1000);
  M.ptTimes=()=>({dhuhr:at,asr:at,fajr:new Date(NaN),maghrib:at,isha:at});
  entries.p_maghrib=entries.p_isha={v:true};
  await M.desktopTick();entries.p_dhuhr={v:true};await M.desktopTick();
  assert.equal(messages.length,1);assert.match(messages[0],/ظهر و عصر/);
});
