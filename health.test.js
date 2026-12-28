'use strict';
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/app.js','utf8');
const section=(a,b)=>html.slice(html.indexOf('/* MIZAN — '+a),html.indexOf('/* MIZAN — '+b));
function model(){
  const localStorage={getItem(){return null},setItem(){},removeItem(){}};
  const ctx={window:{},self:{},navigator:{},URL,localStorage,console:{error(){}},setInterval(){},setTimeout(){},clearTimeout(){},document:{},addEventListener(){}};
  vm.runInNewContext(section('core utilities','colour themes')+section('data model','shared UI')+section('daily dashboard','monthly and 40-day reports'),ctx);
  return ctx.window.M;
}
test('quick registration uses daily reporting rules, including rest days and weekly habits',async()=>{
  const M=model();await M.load();const date=M.todayKey(), items=M.state.config.items;
  assert.ok(M.unrecordedItems(date).length);
  assert.equal(M.unrecordedItems(date).length,M.dayStats(date).none);
  const a=M.unrecordedItems(date)[0];
  const v=a.type==='status'?a.statuses[0].id:a.type==='bool'?false:a.type==='counter'||a.type==='duration'?0:a.type==='time'?false:'test';
  await M.setValue(date,a.id,v);
  assert.ok(!M.unrecordedItems(date).some(i=>i.id===a.id));
  items.find(i=>!i.prayer).weekly=3;
  M.state.config.settings.restDays={[date]:true};
  assert.ok(M.unrecordedItems(date).every(i=>M.keepsOnRest(i)));
  assert.equal(M.unrecordedItems(date).length,M.dayStats(date).none);
});
test('countdown checks the actual calendar day and rolls to tomorrow after isha',()=>{
  const M=model(), ctx={M,Date,setInterval(){},document:{},addEventListener(){}};
  let code=html.slice(html.indexOf('  /** Next scheduled prayer'),html.indexOf('  /* ---------- Data tab card ---------- */'));
  vm.runInNewContext('const E=M.esc, NAMES={fajr:"صبح",dhuhr:"ظهر",asr:"عصر",maghrib:"مغرب",isha:"عشا"};'+code,ctx);
  M.ptLoc=()=>({lat:30,lng:50});M.ptTimes=day=>Object.fromEntries([['fajr',5],['dhuhr',12],['asr',15],['maghrib',18],['isha',20]].map(([k,h])=>[k,new Date(day+'T'+String(h).padStart(2,'0')+':00:00')]));
  assert.equal(M.nextPrayer(new Date('2026-12-19T23:59:00')).day,'2026-12-20');
  assert.equal(M.nextPrayer(new Date('2026-12-20T04:30:00')).key,'fajr');
  assert.equal(M.prayerCountdown(61001,0),M.fa('00:01:02'));
  assert.equal(M.prayerCountdown(0,100),M.fa('00:00:00'));
});
function dashboard(){
  const M={esc:String,fa:String,fmtDate:String,today:()=> '2026-12-19',VERSION:'3.8.0',state:{config:{settings:{}},days:{}},view:'data',backend:()=> 'idb',saveStatus:{hasError:()=>false,lastSaved:()=>0},sync:{state:()=>null}};
  const ctx={M,navigator:{onLine:true},location:{origin:'https://test.invalid'},document:{getElementById:()=>null},addEventListener(){},setInterval(){},setTimeout,clearTimeout,URL,AbortController,fetch:async()=>({ok:true,json:async()=>({ok:true,ready:true,db:true,store:'postgres'})})};
  vm.runInNewContext(section('health dashboard','bootstrap and routing'),ctx);
  return ctx;
}
test('health does not treat network availability as a verified server or signed-in account',async()=>{
  const c=dashboard(),M=c.M;
  assert.match(M.healthRows(),/هنوز بررسی نشده/);
  assert.match(M.healthRows(),/فقط روی دستگاه/);
  c.fetch=async (url,options)=>{
    assert.equal(url,'https://test.invalid/api/health');
    assert.equal(options.credentials,'omit'); assert.equal(options.body,undefined);
    return {ok:true,json:async()=>({ok:true,ready:true,db:true,store:'memory'})};
  };
  await M.healthCheck();assert.match(M.healthRows(),/حافظهٔ موقت/);
  c.fetch=async()=>({ok:true,json:async()=>({ok:true,ready:true,db:false,store:'postgres'})});
  await M.healthCheck();assert.match(M.healthRows(),/آماده نیست/);
  c.fetch=async()=>({ok:true,json:async()=>({ok:true})});
  await M.healthCheck();assert.match(M.healthRows(),/پاسخ تأیید نشد/);
  c.navigator.onLine=false; c.fetch=async()=>{assert.fail('offline must not fetch');};
  await M.healthCheck();assert.match(M.healthRows(),/آفلاین/);
  M.backend=()=> 'none';assert.match(M.healthRows(),/غیرفعال/);
  M.sync.state=()=>({last:Date.now(),dirty:{x:1}});assert.match(M.healthRows(),/در انتظار ارسال/);
  M.localAlarms=true;M.androidReminderStatus=()=>({enabled:true,exact:false});assert.match(M.healthRows(),/زمان‌بندی دقیق غیرفعال/);
});
test('daily dashboard renders coverage, quick entries and keeps historical days navigable',async()=>{
  const M=model();await M.load();M.icon=()=>'';M.heatClass=()=>'';M.goalBar=()=>'';
  const root={innerHTML:''};M.renderDay(root);
  assert.match(root.innerHTML,/day-coverage/);
  assert.match(root.innerHTML,/data-quick-item=/);
  assert.match(root.innerHTML,/data-act="status"/);
  M.ui.date=M.addDays(M.todayKey(),-1);M.renderDay(root);
  assert.doesNotMatch(root.innerHTML,/data-quick-item=/);
  assert.match(root.innerHTML,/data-nav="1"/);
});
test('simple and full daily layouts preserve all activity controls and calendar navigation',async()=>{
  const M=model();await M.load();M.icon=()=>'';M.heatClass=()=>'';M.goalBar=()=>'';
  M.noteCard=()=>'<textarea id="dnote"></textarea>';M.dailyCard=()=>'<section class="daily"></section>';
  const root={innerHTML:''};M.renderDay(root);
  assert.match(root.innerHTML,/class="day day-simple"/);
  assert.match(root.innerHTML,/id="day-overview-details" class="day-disclose-body" hidden/);
  assert.match(root.innerHTML,/id="day-more-details" hidden/);
  assert.match(root.innerHTML,/class="day-date-compact"/);
  assert.match(root.innerHTML,/data-act="status"/);
  assert.match(root.innerHTML,/id="dnote"/);
  assert.equal((root.innerHTML.match(/id="dnote"/g)||[]).length,1);
  M.ui.overviewOpen=true; M.ui.moreOpen=true;M.renderDay(root);
  assert.doesNotMatch(root.innerHTML,/id="day-overview-details" class="day-disclose-body" hidden/);
  assert.doesNotMatch(root.innerHTML,/id="day-more-details" hidden/);
  M.ui.fullDay=true;M.renderDay(root);
  assert.match(root.innerHTML,/class="day day-full"/);
  assert.match(root.innerHTML,/class="datebar"/);
  assert.match(root.innerHTML,/id="day-quick-slot"/);
  assert.match(root.innerHTML,/data-act="status"/);
  assert.doesNotMatch(root.innerHTML,/id="day-more-details"/);
});
test('tools group navigation preserves child routes, module preferences and cleanup',()=>{
  let navHTML='', rootHTML='', crumb='', cleaned={tasbih:0,qibla:0,calm:0}, navButtons=[];
  const flags={tasbih:true,qibla:true,calm:false};
  const nav={set innerHTML(value){navHTML=value;navButtons=[...value.matchAll(/data-go="([^"]+)"/g)].map(m=>({dataset:{go:m[1]},classList:{toggle(_,on){this.on=!!on}},setAttribute(k,v){this[k]=v}}))}};
  const root={classList:{toggle(){},remove(){}},get innerHTML(){return rootHTML},set innerHTML(v){rootHTML=v;crumb='';},firstElementChild:{insertAdjacentHTML(_,v){crumb=v;}}};
  const M={mod:k=>!!flags[k],icon:k=>k,$:q=>q==='#nav'?nav:root,$$:()=>navButtons,
    renderDay:r=>r.innerHTML='today',renderTasbih:r=>r.innerHTML='tasbih',renderQibla:r=>r.innerHTML='qibla',
    tasbihLeave:()=>cleaned.tasbih++,qiblaLeave:()=>cleaned.qibla++,calmLeave:()=>cleaned.calm++};
  const routing=html.slice(html.indexOf('/* MIZAN — bootstrap and routing */'),html.indexOf('  async function start()'));
  vm.runInNewContext(routing+'})();',{M,setTimeout(){},scrollTo(){}});
  M.renderNav();assert.match(navHTML,/data-go="tools"/);assert.doesNotMatch(navHTML,/data-go="(tasbih|qibla)"/);
  M.go('tools');assert.match(rootHTML,/data-go="tasbih"/);assert.match(rootHTML,/data-go="qibla"/);
  M.go('tasbih');assert.equal(rootHTML,'tasbih');assert.match(crumb,/data-go="tools"/);
  assert.equal(navButtons.find(b=>b.dataset.go==='tools')['aria-current'],'page');
  const n=cleaned.tasbih;M.go('qibla');assert.equal(rootHTML,'qibla');assert.equal(cleaned.tasbih,n+1);
  flags.tasbih=false;M.go('tools');assert.doesNotMatch(rootHTML,/data-go="tasbih"/);assert.match(rootHTML,/data-go="qibla"/);
  flags.qibla=false;M.renderNav();assert.doesNotMatch(navHTML,/data-go="tools"/);assert.equal(M.view,'today');
  M.go('qibla');assert.equal(M.view,'today');M.go('constructor');assert.equal(M.view,'today');
});
test('next prayer skips an early performed prayer, not a missed record, and rolls to the next day',async()=>{
  const M=model();await M.load();
  const code=html.slice(html.indexOf('  /** Next scheduled prayer'),html.indexOf('  /* ---------- Data tab card ---------- */'));
  vm.runInNewContext('const E=M.esc,NAMES={fajr:"صبح",dhuhr:"ظهر",asr:"عصر",maghrib:"مغرب",isha:"عشا"};'+code,{M,Date,setInterval(){},document:{},addEventListener(){}});
  M.ptLoc=()=>({lat:30,lng:50});M.ptTimes=day=>Object.fromEntries([['fajr',5],['dhuhr',12],['asr',15],['maghrib',18],['isha',20]].map(([k,h])=>[k,new Date(day+'T'+String(h).padStart(2,'0')+':00:00')]));
  const day='2026-12-19',now=new Date(day+'T13:00:00');
  await M.setValue(day,'p_asr','s_ontime');
  assert.equal(M.nextPrayer(now).key,'maghrib');
  await M.setValue(day,'p_asr','s_missed');
  assert.equal(M.nextPrayer(now).key,'asr');
  for(const k of ['asr','maghrib','isha'])await M.setValue(day,'p_'+k,'s_ontime');
  assert.equal(M.nextPrayer(now).key,'fajr');assert.equal(M.nextPrayer(now).day,'2026-12-20');
});
test('group credentials can only be imported from encrypted backups; local tombstones are not imported',async()=>{
  const M=model();await M.load();
  const backup=M.exportData(), member={id:'a'.repeat(18),token:'b'.repeat(48),code:'ABCDEF12',server:'https://example.test',kind:'religious',share:{items:{h_salawat:true}},groupName:'My group'};
  backup.groups={list:[member,{...member,id:'bad'}],gone:['whatever']};backup.acct={user:'test',server:'https://example.test',password:'secret'};
  const plain=M.parseBackup(JSON.stringify(backup));assert.equal(plain.groups,null);assert.equal(plain.acct.password,undefined);
  const enc=M.parseBackup(JSON.stringify(backup),true);assert.equal(enc.groups.list.length,1);assert.equal(enc.groups.list[0].needsVerify,true);assert.equal(enc.groups.list[0].token,member.token);assert.equal(enc.groups.gone.length,0);
  assert.equal(enc.acct.password,'secret');
});
test('fasting is separate from today score, keeps one type per date, and projects opt-in numeric values',async()=>{
  const M=model();await M.load();M.mod=k=>k==='prayer';const today=M.today(0);
  vm.runInNewContext(section('fasting journal','bootstrap and routing'),{M});
  const old=M.dayStats(today);M.state.config.settings.fasting={owed:4,since:today};
  await M.setValue(today,'_fast','qada');
  assert.equal(M.fastingSummary().remaining,3);assert.equal(M.fastingSummary().qada,1);
  assert.equal(M.groupValue(today,M.fastingItems().find(i=>i.fasting==='qada')),1);
  assert.equal(M.dayStats(today).recorded,old.recorded);
  await M.setValue(today,'_fast','optional');assert.equal(M.fastingSummary().remaining,4);assert.equal(M.fastingSummary().optional,1);assert.equal(M.fastingSummary().qada,0);
  assert.equal(M.groupValue(today,M.fastingItems().find(i=>i.fasting==='qada')),undefined);
  await M.setValue(today,'_fast',undefined);assert.equal(M.fastingSummary().days.length,0);
  M.mod=()=>false;assert.equal(M.fastingItems().length,0);
});
test('installer checks use independent semantic versions and require a stable install asset',()=>{
  const M={};vm.runInNewContext(section('native installer updates','health dashboard'),{M,navigator:{userAgent:''}});
  assert.equal(M.compareInstaller('1.10.0','1.9'),1);assert.equal(M.compareInstaller('1.1','1.1.0'),0);
  const rows=[{tag_name:'windows-1.0.5',assets:[{name:'Mizan-Setup.exe'}]},{tag_name:'windows-1.0.6',assets:[{name:'SHA256SUMS.txt'}]},{tag_name:'windows-9.0.0',prerelease:true,assets:[{name:'Mizan-Setup.exe'}]},{tag_name:'android-1.1.0',assets:[{name:'Mizan.apk'}]},{tag_name:'android-1.2.0',draft:true,assets:[{name:'Mizan.apk'}]}];
  assert.equal(M.latestInstaller(rows,'windows').v,'1.0.5');assert.equal(M.latestInstaller(rows,'android').v,'1.1.0');
  assert.equal(M.latestInstaller([], 'windows'),null);
});
test('compass handles valid heading, stop, missing sensor readings and delayed permission after leaving',async()=>{
  const listeners=new Map(), timers=new Map(), hint={}, button={dataset:{q:'compass'},setAttribute(k,v){this[k]=v}};
  const M={view:'qibla',esc:String},window={addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k)};
  const document={querySelector:()=>button,getElementById:id=>id==='qlive'?hint:null};
  const DeviceOrientationEvent={};
  vm.runInNewContext(section('qibla, Bayt','family group'),{M,window,document,DeviceOrientationEvent,
    setTimeout:fn=>{timers.set(fn,fn);return fn;},clearTimeout:fn=>timers.delete(fn)});
  const click=()=>M.qiblaEvents.click({target:{closest:()=>button}});
  await click();assert.equal(button['aria-pressed'],'true');assert.equal(listeners.size,2);
  listeners.get('deviceorientation')({webkitCompassHeading:-1});assert.equal(timers.size,1);
  listeners.get('deviceorientationabsolute')({alpha:0,absolute:true});assert.equal(timers.size,0);
  await click();assert.equal(listeners.size,0);assert.equal(button['aria-pressed'],'false');
  await click();[...timers.values()][0]();assert.match(hint.textContent,/دریافت نشد/);assert.equal(listeners.size,0);
  let grant;DeviceOrientationEvent.requestPermission=()=>new Promise(resolve=>grant=resolve);
  const pending=click();M.view='tools';M.qiblaLeave();grant('granted');await pending;assert.equal(listeners.size,0);
});
test('native updater identifies both clients and copies only the matching installer URL',async()=>{
  for(const [kind,ua,asset] of [['windows','MizanShell/1.1 MizanDesktop/1.0.5','Mizan-Setup.exe'],['android','Android MizanShell/1.1 MizanAlarms/1','Mizan.apk']]){
    let copied='',body='',click;
    const M={view:'data',androidShell:kind==='android',esc:String,render(){},toast(){},sheet(title,html,setup){body=html;setup({querySelector:()=>({addEventListener:(e,f)=>{click=f},select(){}})});}},navigator={userAgent:ua,clipboard:{writeText:async url=>{copied=url}}};
    const ctx={M,navigator,AbortController,setTimeout,clearTimeout,fetch:async()=>({ok:true,json:async()=>[
      {tag_name:'windows-1.0.6',assets:[{name:'Mizan-Setup.exe'}]},
      {tag_name:'windows-1.0.7',assets:[{name:'unrelated.exe'}]},
      {tag_name:'android-1.1.1',assets:[{name:'Mizan.apk'}]}]})};
    vm.runInNewContext(section('native installer updates','health dashboard'),ctx);
    await M.checkInstaller();assert.match(M.installerCard(),/راهنما و لینک دریافت/);
    await M.copyInstaller();assert.match(body,/مرورگر/,'the sheet explains the steps first');await click();assert.equal(copied,'https://github.com/sHosein87/mizan-server/releases/download/'+kind+'-'+(kind==='windows'?'1.0.6':'1.1.1')+'/'+asset);
    ctx.fetch=async()=>({ok:false});await M.checkInstaller();assert.match(M.installerCard(),/بررسی ممکن نشد/);assert.doesNotMatch(M.installerCard(),/راهنما و لینک دریافت/);
  }
});

test('prayer choices match server times and never move the virtue windows',async()=>{
  const M=model();await M.load();M.mod=()=>true;M.icon=()=>'';
  vm.runInNewContext(html.slice(html.indexOf('/* MIZAN — prayer times, offline.'),html.indexOf('/* ---------- place search')), {M,Date,setInterval(){},document:{},navigator:{}});
  const l=M.state.config.settings.pt={lat:35.7,lng:51.4,noonDuration:7,asrMinutes:35,ishaMinutes:65};
  const day='2026-06-21', raw=M.ptTimes(day), win=M.virtueTimes(day);
  assert.equal(+win.asr[0],+raw.dhuhr+420000);
  assert.ok(raw.asr<win.asr[1] && win.asr[1]<raw.sunset);
  assert.equal(+win.isha[0],+raw.isha);
  assert.ok(Math.abs((win.isha[1]-raw.sunset)*3-(M.ptTimes('2026-06-22').fajr-raw.sunset))<4);
  for(const [mode,a,b] of [['standard',-1,-1],['paired',0,0],['custom',35,65],['vahid',7,-1]]){
    l.prayerMode=mode;
    const t=M.ptTimes(day),server=require('./prayertimes').times(day,l.lat,l.lng,Intl.DateTimeFormat().resolvedOptions().timeZone,M.prayerPlan(l));
    assert.equal(+t.asr,a<0?+raw.asr:+raw.dhuhr+a*60000);
    assert.equal(+t.isha,b<0?+raw.isha:+raw.maghrib+b*60000);
    for(const k in t) assert.ok(Math.abs(t[k]-server[k])<2,k);
    assert.deepEqual(M.virtueTimes(day),win);
    assert.match(M.ptCard(day),/طلوع.*غروب/);
    assert.match(M.ptSettings(),/فضیلت عصر/);
  }
  assert.equal(M.virtueTimes(day,{lat:69,lng:18}).isha,null);
  assert.equal(M.prayerPlan({prayerMode:'custom',asrMinutes:-5}).asrDelay,30);
});

test('expired goals exclude late counts and corrected totals clear stale completion',async()=>{
  const M=model();await M.load();M.toast=()=>{};
  vm.runInNewContext(section('big goals','daily dashboard'),{M});
  const day=M.todayKey(), start=M.addDays(day,-1);
  const item={id:'test',type:'counter',goal:{start,total:100,days:1}};
  M.state.config.items.push(item);
  await M.setValue(start,item.id,90); await M.setValue(day,item.id,10);
  assert.equal(M.goalInfo(item).done,false);
  await M.setValue(start,item.id,100);assert.equal(item.goal.doneAt,start);
  await M.setValue(start,item.id,95);assert.ok(!item.goal.doneAt);
});

test('preserve independent fasting and rest settings, sequence edits and removals',async()=>{
  const M=model();await M.load();
  const a={settings:{restDays:{a:true}},sequences:[{id:'one',updated:1},{id:'old'}]};
  const b={settings:{fasting:{owed:8},restUpdated:{a:2}},sequences:[{id:'one',updated:3},{id:'two'}],removedSeq:['old']};
  M.mergeExtras(a,b);
  assert.equal(a.settings.fasting.owed,8);assert.ok(!a.settings.restDays.a);
  assert.equal(a.sequences.length,2);assert.equal(a.sequences[0].updated,3);
});

test('first pending prayer can be scheduled past midnight, missing polar twilight is skipped',async()=>{
  const M=model();await M.load();
  vm.runInNewContext(html.slice(html.indexOf('/* MIZAN — prayer times, offline.'),html.indexOf('/* ---------- place search')), {M,Date,setInterval(){},document:{},navigator:{}});
  M.state.config.settings.pt={lat:69,lng:18};
  assert.ok(Number.isNaN(+M.ptTimes('2026-06-21').isha));
  M.ptTimes=day=>day==='2026-06-21'?{isha:new Date('2026-06-22T00:40:00')}:{fajr:new Date(day+'T04:30:00')};
  assert.equal(M.nextPrayer(new Date('2026-06-22T00:15:00')).key,'isha');
});

test('a failed day write or decode cannot advance the remote version or page cursor', async()=>{
  const M=model();await M.load();
  const S={cursor:0,dirty:{},ver:{},first:true},day='2026-12-19',key='d:'+day;
  const ctx={M,S,OVERLAP:0,tombs:{},saveT(){},dirty(k){S.dirty[k]=1},clone:structuredClone,stable:JSON.stringify,
    call:async()=>({items:[{s:10,k:key,ver:2}],more:false}),open:async()=>{throw Error('decode')}};
  vm.runInNewContext(html.slice(html.indexOf('  const tombsOf ='),html.indexOf('  /* ---------- change tracking'))+
    html.slice(html.indexOf('  function convertBrush'),html.indexOf('  async function push(say)')),ctx);
  await assert.rejects(ctx.pull(),/decode/);assert.equal(S.cursor,0);
  ctx.open=async()=>({e:{h_brush:{v:3,t:1}}});
  M.saveDays=async()=>false;
  await assert.rejects(ctx.pull(),/ذخیره/);assert.equal(S.cursor,0);assert.equal(S.ver[key],undefined);
  assert.equal(M.syncApplying,false);
  M.saveDays=async()=>true;
  await ctx.pull();assert.equal(S.cursor,10);assert.equal(S.ver[key],2);
  assert.equal(M.entry(day,'h_brush').count,3);assert.equal(M.value(day,'h_brush'),true);
});
test('401 on delete retains local account, expired logout still clears it',async()=>{
  const ctx={S:{user:'u'},busy:false,moving:false,tombs:{},saveS(){},saveT(){},net:()=>({api:async()=>{throw Object.assign(Error('expired'),{status:401})}})};
  const pos=html.indexOf('  async function leave(deleteAccount)');
  vm.runInNewContext(html.slice(pos,html.indexOf('  /* ---------- UI',pos)),ctx);
  await assert.rejects(ctx.leave(true),/expired/);assert.equal(ctx.S.user,'u');
  await ctx.leave(false);assert.equal(ctx.S,null);
});

test('Android backup cancellation never stamps success',async()=>{
  const M=model();await M.load();M.androidShell=true;
  const start=html.indexOf('  const done = async () => { M.state.config.settings.lastBackup');
  vm.runInNewContext(html.slice(start,html.indexOf('    const K = M.groupKit, f = K.field;',start))+'};',{M});
  M.download=async()=>false;assert.equal(await M.backupFlow(),false);
  assert.equal(M.state.config.settings.lastBackup,null);
  M.download=async()=>true;assert.equal(await M.backupFlow(),true);
  assert.equal(M.state.config.settings.lastBackup,M.todayKey());
});
test('a failed or oversized cloud backup cannot stamp today or prune older snapshots',async()=>{
  const M=model();await M.load();
  const S={}, calls=[];
  const ctx={M,S,gz:async()=>null,seal:async()=> 'a'.repeat(150001),call:async path=>{calls.push(path);return {}},saveS(){}};
  vm.runInNewContext(html.slice(html.indexOf('  async function makeSnapshot()'),html.indexOf('  async function snapshotsSheet()')),ctx);
  await ctx.makeSnapshot();assert.equal(S.snapDay,undefined);assert.equal(calls.length,0);
  ctx.seal=async()=>'small';await ctx.makeSnapshot();assert.equal(S.snapDay,undefined);assert.deepEqual(calls,['/api/sync/push']);
});

test('sharia midnight is halfway between sunset and the next dawn and is shown beside sunrise and sunset',async()=>{
  const M=model();await M.load();M.mod=()=>true;M.icon=()=>'';
  vm.runInNewContext(html.slice(html.indexOf('/* MIZAN — prayer times, offline.'),html.indexOf('/* ---------- place search')), {M,Date,setInterval(){},document:{},navigator:{}});
  M.state.config.settings.pt={lat:35.7,lng:51.4,noonDuration:7,asrMinutes:35,ishaMinutes:65};
  for(const day of ['2026-03-21','2026-06-21','2026-12-21']){
    const v=M.virtueTimes(day), dawn=M.virtueTimes(M.addDays(day,1)).sunrise&&M.ptTimes(M.addDays(day,1)).fajr;
    assert.ok(v.midnight instanceof Date,day);
    assert.ok(Math.abs(+v.midnight-(+v.sunset+ +dawn)/2)<2,'midpoint of sunset and next fajr '+day);
    assert.ok(v.sunset<v.midnight && v.midnight<dawn,day);
    assert.match(M.ptCard(day),/نیمه‌شب شرعی \S+/);
    assert.ok(!/نیمه‌شب شرعی —/.test(M.ptCard(day)),'a real time is shown '+day);
  }
  assert.equal(M.virtueTimes('2026-06-21',{lat:69,lng:18}).midnight,null,'no midnight when dawn or sunset cannot be computed');
});

test('installed apps are checked automatically at most once a day and told once per version',async()=>{
  const store={},sheets=[];
  const M={view:'today',androidShell:false,esc:String,render(){},toast(){},overlayOpen:()=>false,sheet(t,h){sheets.push(h);}},navigator={userAgent:'MizanShell/1.1 MizanDesktop/1.0.3',onLine:true};
  let calls=0;
  const ctx={M,navigator,AbortController,setTimeout,clearTimeout,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}},fetch:async()=>{calls++;return{ok:true,json:async()=>[{tag_name:'windows-1.0.6',assets:[{name:'Mizan-Setup.exe'}]}]};}};
  vm.runInNewContext(section('native installer updates','health dashboard'),ctx);
  await M.autoCheckInstaller();assert.equal(sheets.length,1);assert.match(sheets[0],/1\.0\.6/);
  await M.autoCheckInstaller();assert.equal(calls,1,'second call within a day does no request');
  store['mizan-inst-check']='0';await M.autoCheckInstaller();assert.equal(sheets.length,1,'the same version is announced only once');
});
