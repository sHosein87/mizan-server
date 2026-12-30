'use strict';
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const app = fs.readFileSync(__dirname+'/app.js','utf8');
const section = (start,end) => app.slice(app.indexOf('/* MIZAN — '+start),end ? app.indexOf('/* MIZAN — '+end) : undefined);
const plain = v => JSON.parse(JSON.stringify(v));
async function boot(map=new Map(), width=360) {
  const localStorage = {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const root={dataset:{},style:{removeProperty(){},setProperty(){}}};
  const ctx={window:{},self:{},navigator:{},URL,Intl,localStorage,console:{error(){}},setTimeout(){},clearTimeout(){},setInterval(){},
    document:{documentElement:root,querySelector(){return null;},addEventListener(){}},
    matchMedia:q=>({matches:width<=parseInt(q.split(':')[1]),addEventListener(){}}),
    getComputedStyle:()=>({getPropertyValue:()=>''}),addEventListener(){},scrollTo(){}};
  vm.runInNewContext(section('core utilities','shared UI')+section('daily dashboard','monthly and 40-day reports')+
    section('backup, restore','dhikr counter')+section('device appearance.'),ctx);
  const M=ctx.window.M;
  await M.load();
  const host={addEventListener(){}};
  Object.assign(M,{icon:()=>'',heatClass:()=>'',modLabel:()=>'عمومی',toast(){},renderNav(){},render(){},
    $:()=>host,$$:()=>[],dailyCard:()=>'daily',ptCard:()=>'<section id="pt">وقت</section>',
    navChoices:()=>['today','data','calm','group','tools','reports','tasbih','qibla','fasting','quran','duas'].map(k=>[k,{label:k}])});
  M.look.init();
  return {M,L:M.look,root};
}
test('legacy orders survive startup, card edits are per-mode and activity controls leave the editor',async()=>{
  const map=new Map([['mizan-home-layout',JSON.stringify({aside:['daily','pt','summary'],main:[]})]]);
  const {M,L}=await boot(map), host={};
  M.renderDay(host);
  assert.doesNotMatch(host.innerHTML,/data-lay=|چیدمان صفحه/);
  assert.match(host.innerHTML,/data-act="status"/);
  assert.equal(M.ui.lastLayout.aside[0],'daily');
  M.ui.layoutEdit=true;M.renderDay(host);
  assert.match(host.innerHTML,/data-grip/);assert.doesNotMatch(host.innerHTML,/data-act="status"|data-nav=/);
  L.toggleCard('pt','hide');L.toggleCard('summary','pin');L.toggleCard('daily','size');
  M.ui.layoutEdit=false;M.renderDay(host);
  assert.match(host.innerHTML,/home-small/);assert.match(host.innerHTML,/home-slot home-regular\s+" hidden/);
  assert.equal(host.innerHTML.indexOf('id="summary"')<host.innerHTML.indexOf('home-small'),true);
  M.ui.fullDay=true;M.renderDay(host);
  assert.doesNotMatch(host.innerHTML,/home-slot/);
  const again=await boot(map);again.M.renderDay(host);
  assert.equal(again.M.ui.lastLayout.aside[0],'daily');
  assert.deepEqual(plain(again.L.prefs.simple.hidden),['pt']);
  assert.deepEqual(plain(again.L.prefs.full.hidden),[]);
});
test('dragging between columns places the card once and leaves the source layout intact',async()=>{
  const {L}=await boot();
  const before={aside:['pt','summary'],main:['daily','note']};
  assert.deepEqual(plain(L.drop(before,'summary','daily',true)),{aside:['pt'],main:['daily','summary','note']});
  assert.deepEqual(plain(L.drop(before,'daily','pt',false)),{aside:['daily','pt','summary'],main:['note']});
  assert.equal(L.drop(before,'pt','absent',false),before);
  assert.deepEqual(before.aside,['pt','summary']);
});
test('presets, reset, undo and named layouts change only display state',async()=>{
  const map=new Map(),{M,L}=await boot(map);
  M.state.config.settings.dayStart=4;M.state.days['2026-03-20']={e:{one:'private'}};
  const original=JSON.stringify(M.state);
  M.writeHome({aside:['pt','daily'],main:['summary']});
  const old=plain(L.snapshot());
  M.prompt=(t,v,save)=>save('my design');
  await L.action({look:'save',kind:'layout'});
  for(const id of ['pro','minimal','large','spirit','eco']){
    await L.action({look:'preset',id});
    assert.equal(JSON.stringify(M.state),original);
    await L.action({look:'undo'});assert.deepEqual(plain(L.snapshot()),old);
  }
  await L.action({look:'preset',id:'pro'});
  await L.action({look:'use',kind:'layout',index:0});
  assert.deepEqual(plain(L.snapshot().home),old.home);assert.equal(M.ui.fullDay,false);
  M.confirm=async()=>true;
  await L.action({look:'reset'});
  assert.equal(JSON.stringify(M.state),original);
  assert.ok(map.get('mizan-designs-v1').includes('my design'));
  assert.equal(M.theme().theme,'mizan');
  assert.deepEqual(plain(L.snapshot().home.simple.aside),[]);
});
test('style transfer omits account, labels, coordinates, history and unrecognized fields',async()=>{
  const {M,L}=await boot(new Map([['mizan-theme',JSON.stringify({mode:'dark',theme:'mizan',secret:'private'})]]));
  M.state.config.settings.pt={lat:33.12345,lng:60.999};
  M.state.config.categories[0].name='private';
  M.state.days['2026-03-20']={e:{record:'private'}};
  M.writeHome({aside:['pt','summary'],main:['cat:c_prayer']});
  const raw=JSON.stringify(L.snapshot());
  assert.doesNotMatch(raw,/private|33\.12345|record|secret/);
  assert.deepEqual(plain(L.parse(raw)),JSON.parse(raw));
  for (const bad of ['{','{}','[]','null',JSON.stringify(M.state),' '.repeat(262145)])assert.throws(()=>L.parse(bad));
  const obj=JSON.parse(raw);
  Object.assign(obj.prefs,{scale:800,font:'bad',dark:{bg:'url(bad)',surface:'#303030',accent:'#ffffff'},
    hidden:['data','today','reports','reports'],nav:['tools','tools','bad'],jalali:false,hijri:false,gregorian:false});
  obj.home.simple.aside.push('<bad>');obj.prefs.simple.pins=['<bad>'];obj.theme.mode='bad';obj.fx.anim='bad';
  const restored=L.parse(JSON.stringify(obj));
  assert.doesNotMatch(JSON.stringify(restored),/bad/);
  assert.equal(restored.prefs.dark,null);assert.equal(restored.prefs.scale,100);
  assert.ok(restored.prefs.jalali);assert.deepEqual(plain(restored.prefs.hidden),['reports','duas']);
  assert.equal(new Set(restored.prefs.nav).size,11);
});
test('narrow screens retain settings and today with additional shortcuts, available modules only',async()=>{
  for (const w of [320,380,1280]){
    const {L,M}=await boot(new Map([['mizan-look-v1',JSON.stringify({hidden:[],nav:['qibla','tasbih']})]]),w);
    const ids=L.nav().map(([k])=>k);
    assert.ok(ids.includes('today') && ids.includes('data'));
    assert.equal(ids.length+Number(L.extra.length>0),w===320?5:w===380?6:10);
    assert.equal(new Set([...ids,...L.extra.map(([k])=>k)]).size,10);
    M.navChoices=()=>[['today',{}],['data',{}]];
    assert.equal(L.nav().length,2);assert.equal(L.extra.length,0);
  }
});
test('solar mode uses actual civil date, handles missing sunset and custom overnight intervals',async()=>{
  const {L,M}=await boot(new Map([['mizan-look-v1',JSON.stringify({lightAt:'18:30',darkAt:'04:00',clock:'12'})]]));
  const at=h=>new Date(2026,1,1,h);
  assert.equal(L.modeAt('time',at(19)),'light');assert.equal(L.modeAt('time',at(4)),'dark');
  assert.equal(L.modeAt('sun',at(2)),'light');
  M.ptLoc=()=>({lat:30,lng:40});
  M.prayerTimes=k=>{assert.equal(k,'2026-02-01');return {sunrise:at(6),sunset:at(17)};};
  assert.equal(L.modeAt('sun',at(6)),'light');assert.equal(L.modeAt('sun',at(17)),'dark');
  M.prayerTimes=()=>({sunrise:at(6),sunset:new Date(NaN)});
  assert.equal(L.modeAt('sun',at(19)),'light');
  assert.match(L.clock(at(0)),/۱۲:۰۰ ق/);assert.match(L.clock(at(13)),/۱:۰۰ ب/);
});
test('arbitrary custom palettes preserve text and primary button contrast',async()=>{
  const {L}=await boot();
  const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  for(const dark of [true,false])for(const bg of ['#ff00aa','#000000','#ffffff','#0000ff','#888888'])for(const accent of ['#ffffff','#777777','#ffaaff','#000000']){
    const v=L.paletteVars({bg,accent,surface:accent},dark);
    assert.ok(ratio(v['on-primary'],v['primary-bg'])>=4.5);
    for(const ink of [v.text,v.muted,v.cyan])for(const fill of [v.bg,v.surface,v.surface2])assert.ok(ratio(ink,fill)>=4.5);
  }
});
test('appearance hub renders nine routes and places editor only under settings',async()=>{
  const {L,M}=await boot(),host={};
  M.renderData(host);
  assert.equal((host.innerHTML.match(/class="look-link"/g)||[]).length,9);
  for(const k of ['home','colors','type','nav','date','fx','files']){
    L.section=k; M.renderData(host);
    assert.match(host.innerHTML,/class="look-head"/);
    assert.equal(host.innerHTML.includes('data-look="edit"'),k==='home');
  }
});

test('quick styles keep the chosen light/dark mode, except the black «eco» style',async()=>{
  const {M,L}=await boot(new Map());
  M.setTheme({mode:'light'});
  for(const id of ['minimal','spirit','pro','large']){await L.action({look:'preset',id});assert.equal(M.theme().mode,'light',id);await L.action({look:'undo'});}
  await L.action({look:'preset',id:'eco'});assert.equal(M.theme().mode,'dark');
});
test('a failing storage warns once, not on every slider tick',async()=>{
  const map=new Map(),{M,L}=await boot(map);
  let n=0;M.toast=()=>{n++;};
  map.set=()=>{throw new Error('quota');};
  const slider=v=>({dataset:{pref:'scale'},type:'range',value:String(v),closest:()=>({querySelector:()=>({})})});
  for(const v of [105,110,115,120])assert.equal(L.input(slider(v)),true);
  assert.equal(n,1);
  assert.equal(L.prefs.scale,120);
});

test('quick styles keep the chosen colour theme and palette',async()=>{
  const {M,L}=await boot(new Map());
  M.setTheme?.({theme:'forest'});
  const before=M.theme().theme;
  for(const id of ['minimal','spirit','pro','large','eco']){await L.action({look:'preset',id});assert.equal(M.theme().theme,before,id+' must not change the theme');}
});

test('chosen colours are kept exactly and only the ink adapts',async()=>{
  const {L}=await boot();
  const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  const v=L.paletteVars({bg:'#ff0000',surface:'#ff0000',accent:'#7a10c6'},false);
  assert.equal(v.bg,'#ff0000');assert.equal(v.surface,'#ff0000');assert.equal(v.blue,'#7a10c6');
  assert.ok(ratio(v.text,v.bg)>=4.5);assert.ok(ratio(v.text,v.surface)>=4.5);
  assert.equal(L.paletteVars({bg:'#ff0000',surface:'#ffffff',accent:'#ffffff'},false).bg,'#ff0000');
});

test('first colour change creates a named skin, later ones update it, presets keep it',async()=>{
  const map=new Map(),{M,L}=await boot(map);
  M.setTheme({mode:'light'});
  let asked=null;M.prompt=(t,v,save)=>{asked=[t,v];save('پوستهٔ سرخ من');};
  assert.equal(L.input({dataset:{color:'bg'},value:'#ff0000'}),true);
  assert.deepEqual(asked[0],'نام پوستهٔ تازه');
  assert.equal(L.prefs.light.bg,'#ff0000');
  assert.equal(M.theme().my,'پوستهٔ سرخ من');
  assert.ok(map.get('mizan-designs-v1').includes('پوستهٔ سرخ من'));
  assert.equal(asked.length,2);                       // the name prompt is a single event, not one per colour tick
  L.input({dataset:{color:'accent'},value:'#7a10c6'});
  const saved=JSON.parse(map.get('mizan-designs-v1')).color;
  assert.equal(saved.length,1);assert.equal(saved[0].value.light.accent,'#7a10c6');
  await L.action({look:'preset',id:'large'});
  assert.equal(L.prefs.light.bg,'#ff0000');assert.equal(L.prefs.light.accent,'#7a10c6');
  assert.equal(M.theme().my,'پوستهٔ سرخ من');
  await L.action({look:'preset',id:'minimal'});
  assert.equal(L.prefs.light.bg,'#ff0000');
});

test('a saved skin can be applied again, renamed and deleted; three is the limit',async()=>{
  const skin=(name,bg)=>({name,value:{theme:{theme:'mizan',mode:'dark'},dark:{bg,surface:bg,accent:'#22d3ee'},light:null}});
  const map=new Map([['mizan-designs-v1',JSON.stringify({color:[skin('یکی','#111111'),skin('دو','#222222'),skin('سه','#333333')]})]]);
  const {M,L,root}=await boot(map);
  root.dataset.mode='light';
  const notes=[];M.toast=t=>notes.push(t);
  let asked=0;M.prompt=()=>{asked++;};
  L.input({dataset:{color:'bg'},value:'#ff0000'});
  assert.equal(asked,0);assert.equal(JSON.parse(map.get('mizan-designs-v1')).color.length,3);
  assert.match(notes.join(' '),/۳ پوستهٔ دلخواه/);
  await L.action({look:'skin-use',index:'0'});
  assert.equal(M.theme().my,'یکی');assert.equal(L.prefs.dark.bg,'#111111');
  M.prompt=(t,v,save)=>save('تازه');
  await L.action({look:'skin-rename',index:'0'});
  assert.equal(JSON.parse(map.get('mizan-designs-v1')).color[0].name,'تازه');
  M.confirm=async()=>true;
  await L.action({look:'skin-forget',index:'0'});
  assert.equal(JSON.parse(map.get('mizan-designs-v1')).color.length,2);
});

test('prayer status colours follow the theme unless the person picked one',async()=>{
  const {M}=await boot();
  const st=M.defaultStatuses();
  assert.equal(M.statusColor(st.find(s=>s.id==='s_ontime')),'var(--s-full)');
  assert.equal(M.statusColor(st.find(s=>s.id==='s_first')),'var(--s-partial)');
  assert.equal(M.statusColor(st.find(s=>s.id==='s_qdone')),'var(--s-qdone)');
  assert.equal(M.statusColor({...st[0],color:'#123456'}),'#123456');
  const own={id:'s_x',kind:'other',color:'#abcdef'};
  assert.equal(M.statusColor(own),'#abcdef');
});
