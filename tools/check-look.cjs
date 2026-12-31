'use strict';
// Browser smoke test on a throwaway in-memory app, before the release branch advances.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { createApp } = require('../index');
const { memory } = require('../storage');
async function exercise(browser, origin, width) {
  const page = await browser.newPage({ viewport:{width,height:860}, serviceWorkers:'block', reducedMotion:'reduce' });
  page.setDefaultTimeout(7500);
  const errors = [];
  page.on('pageerror', e => { errors.push(e.message); console.error(e.stack); });
  await page.route('**/*', r => r.request().url().startsWith(origin+'/') ? r.continue() : r.abort());
  const click = q => page.locator(q).click();
  const open = async id => {
    await click('#nav [data-go="data"]');
    await click('[data-page="'+id+'"]');
    await page.waitForSelector('.look-head');
    await fits(id);
  };
  async function fits(id) {
    // A click can auto-scroll to a clipped target. Check the visible bounds first.
    const clipped = await page.locator('#nav').evaluate(nav => {
      const area=nav.getBoundingClientRect();
      return [...nav.querySelectorAll('button')].filter(button => {
        const r=button.getBoundingClientRect();
        return r.height<40 || r.top<area.top-1 || r.bottom>area.bottom+1 ||
          r.left<area.left-1 || r.right>area.right+1 || r.bottom>innerHeight+1 || r.top<0;
      }).map(button=>button.getAttribute('aria-label'));
    });
    assert.deepEqual(clipped,[],id+' at '+width+'px has clipped navigation: '+clipped);
    const overflow = await page.evaluate(() => {
      const w=document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth <= w+1) return [];
      return [...document.querySelectorAll('body *')].filter(e => {
        const r=e.getBoundingClientRect();
        return r.right>w+1 || r.left < -1;
      }).map(e=>[e.tagName,e.className?.baseVal||String(e.className)]).slice(0,8);
    });
    assert.deepEqual(overflow,[],id+' at '+width+'px overflowed: '+JSON.stringify(overflow));
  }
  await page.goto(origin+'/');
  await page.waitForSelector('#summary');
  await fits('today');
  assert.equal(await page.locator('[data-lay]').count(),0);
  await click('#nav [data-go="data"]');
  await page.waitForSelector('.look-hub');
  await fits('hub');
  assert.equal(await page.locator('.look-link').count(),9);
  await click('[data-id="large"][data-look="preset"]');
  await fits('large');
  await click('[data-look="undo"]');
  await open('home');
  await click('[data-look="edit"]');
  assert.equal(await page.locator('[data-act="status"]').count(),0);
  await fits('editor');
  const first = () => page.locator('[data-blk]').first().getAttribute('data-blk');
  assert.equal(await first(),'summary');
  await click('[data-lay="down"][data-id="summary"]');
  assert.notEqual(await first(),'summary');
  await click('[data-lay="hide"][data-id="pt"]');
  await click('[data-lay="done"]');
  await click('[data-look="save"][data-kind="layout"]');
  await page.fill('input[name="v"]','تست');
  await click('.sheet form button');
  await page.waitForSelector('[data-look="use"]');
  // M.sheet closes via a delayed history.back(); wait for that navigation
  // entry to be removed before starting the next navigation or reloading.
  await page.waitForFunction(() => history.state?.mizan !== 1);
  await click('#nav [data-go="today"]');
  await page.waitForSelector('#summary');
  assert.equal(await page.locator('#pt').isVisible(),false);
  await page.reload();
  await page.waitForSelector('#summary');
  assert.equal(await page.locator('#pt').isVisible(),false);
  await open('colors');
  await click('[data-theme-mode="light"]');
  await page.waitForSelector('html[data-mode="light"]');
  await page.locator('input[data-color="accent"]').evaluate(el=>{
    el.value='#586bde';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
  });
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--primary-bg').trim()),'#586bde');
  // The first custom colour now creates a named personal skin and asks for its name.
  // Accept the prefilled name so the modal does not block the next navigation step.
  const skinName = page.locator('.overlay.dialog input[name="v"]');
  if (await skinName.count()) {
    await click('.overlay.dialog form button');
    await page.waitForSelector('.overlay.dialog', { state:'detached' });
  }
  await open('type');
  await page.selectOption('[data-pref="weight"]','600');
  await open('nav');
  await page.selectOption('[data-pref="side"]','left');
  await page.selectOption('[data-pref="bar"]','float');
  for(const id of ['tasbih','qibla','fasting'])await click('[data-pref="visible"][data-id="'+id+'"]');
  await fits('shortcuts');
  if(width<900){
    await click('[data-nav-extra]');
    await click('.sheet [data-go="qibla"]');
  }else await click('#nav [data-go="qibla"]');
  await page.waitForSelector('.qibla');
  for(const id of ['date','fx','profile','daily','files'])await open(id);
  const [file]=await Promise.all([page.waitForEvent('download'),click('[data-look="export"]')]);
  const path=await file.path();
  await page.locator('input[data-look-import]').setInputFiles(path);
  await click('.sheet [data-i="0"]');
  await page.waitForSelector('[data-look="undo"]');
  assert.equal(await page.evaluate(()=>window.M.look.prefs.weight),'600');
  // Open the actual tools tile and read the bilingual library on each viewport.
  await page.evaluate(()=>window.M.go('tools'));
  await click('.tool-tile[data-go="duas"]');
  await page.waitForSelector('[data-d-search]');
  await fits('library');
  assert.equal(await page.locator('.d-list .d-item').count(),67);
  await click('[data-filter=ramadan]');
  assert.equal(await page.locator('.d-list .d-item').count(),30);
  await click('[data-filter=all]');
  await page.fill('[data-d-search]','الهي عظم البلاء');
  await click('.d-list [data-id=faraj]');
  assert.equal(await page.locator('.d-reader .q-tr').count(),3);
  await click('[data-du=favorite]');
  await click('[data-du=tr]');
  assert.equal(await page.locator('.d-reader .q-tr').count(),0);
  await click('[data-du=options]');
  await page.check('.sheet input[name=tr]');
  await page.check('.sheet input[name=theme][value=paper]');
  await page.check('.sheet input[name=lh][value="2.8"]');
  await page.locator('.sheet input[name=size]').evaluate(el=>{
    el.value='200';el.dispatchEvent(new Event('input',{bubbles:true}));
  });
  const done = async selector=>{
    await click(selector);
    await page.waitForFunction(()=>history.state?.mizan!==1);
  };
  await done('.sheet [data-close]');
  await page.waitForSelector('.d-reader[data-qt=paper] .q-tr');
  assert.match(await page.locator('.d-reader').getAttribute('style'),/--ar-size:\s*3\.1rem/);
  await fits('large reader');
  await click('[data-du=plan]');
  await page.fill('.sheet input[name=n]','۲');
  await done('.sheet form button');
  await page.waitForSelector('.d-plan');
  await click('[data-du=part][data-n="2"]');
  await done('.sheet [data-du=mark]');
  await click('[data-du=part][data-n="2"]');
  await done('.sheet [data-du=progress]');
  assert.equal(await page.locator('.d-plan progress').getAttribute('value'),'2');
  await click('.d-reader .q-bar [data-du=back]');
  await page.fill('[data-d-search]','');
  await click('[data-filter=marks]');
  assert.equal(await page.locator('.d-list [data-id=faraj][data-n="2"]').count(),1);
  await click('[data-filter=fav]');
  assert.equal(await page.locator('.d-list [data-id=faraj]').count(),1);
  await click('[data-filter=all]');
  await page.fill('[data-d-search]','درماندگان در کمین یاری');
  await click('.d-list [data-id=abuhamza]');
  await page.waitForSelector('.d-hit');
  assert.match(await page.locator('.d-hit .q-tr').innerText(),/درماندگان در کمین یاری/);
  await fits('long text');
  if(width===390) {
    await click('.d-hit [data-du=part]');
    const [image] = await Promise.all([page.waitForEvent('download'),done('.sheet [data-du=image]')]);
    assert.match(image.suggestedFilename(),/^mizan-abuhamza-\d+\.png$/);
  }
  console.log('Duas checks passed at '+width+'px');

  // Quran uses the same reader toolbar and shared settings-sheet presentation.
  await page.evaluate(()=>window.M.go('quran'));
  await page.waitForSelector('.quran .q-row[data-qr="open"]');
  await click('.quran .q-row[data-qr="open"][data-s="1"]');
  await page.waitForSelector('.q-reader .q-sura');
  await click('.q-reader .q-bar [data-qr=view]');
  await page.check('.sheet input[name=qtr]');
  await page.check('.sheet input[name=qtheme][value=paper]');
  await page.check('.sheet input[name=qlh][value=loose]');
  await page.locator('.sheet input[name=qsize]').evaluate(el=>{
    el.value='160';el.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await done('.sheet [data-close]');
  await page.waitForSelector('.q-reader[data-qt=paper] .q-tr');
  assert.match(await page.locator('.q-reader').getAttribute('style'),/--q-size:\s*160%/);
  assert.match(await page.locator('.q-reader').getAttribute('style'),/--q-lh:\s*2\.8/);
  await fits('Quran reader');
  console.log('Quran reader settings passed at '+width+'px');

  // Exercise the real bubbling submit event, then check IndexedDB after a fresh load.
  if (width === 390) {
    await page.evaluate(() => {
      const M = window.M;
      M.state.config.settings.profile = {mode:'general', mods:{money:true, todo:true}};
      M.renderNav(); M.go('money');
    });
    await page.fill('[data-mn-form] [name=a]', '۱۰۰٬۰۰۰');
    await click('[data-mn-form] button[type=submit]');
    assert.equal(await page.locator('.money [data-mn=del]').count(), 1);
    await page.evaluate(() => window.M.go('todo'));
    await page.fill('[data-td-form] [name=t]', 'کار نمونه');
    await click('[data-td-form] button[type=submit]');
    assert.equal(await page.locator('.todo-row').count(), 1);
    await page.evaluate(() => window.M.waitForWrites());
    await page.reload();
    await page.waitForSelector('#view > *');
    const records = await page.evaluate(() => {
      const settings = window.M.state.config.settings;
      return [settings.money.tx.map(t=>t.a), settings.todo.items.map(t=>t.t)];
    });
    assert.deepEqual(records, [[100000], ['کار نمونه']]);
    console.log('Single submit and reload passed for money and tasks');
  }

  assert.deepEqual(errors,[]);
  console.log('Appearance checks passed at '+width+'px');
  await page.close();
}
// An existing install may have v1 in the offline Quran cache. Upgrade it, then
// reload with no network and ensure a translation can still be opened.
async function offline(browser, origin){
  const page=await browser.newPage();
  page.setDefaultTimeout(10000);
  try {
    await page.goto(origin+'/');
    await page.waitForSelector('#summary');
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await page.evaluate(async()=>{
      const c=await caches.open('quran-v1');
      await c.put('/duas.json',new Response('{"v":1,"d":[]}'));
      window.M.go('duas');
    });
    await page.waitForSelector('.d-list [data-id=kumayl]');
    await page.context().setOffline(true);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForSelector('#summary');
    await page.evaluate(()=>window.M.go('duas'));
    await page.click('.d-list [data-id=kumayl]');
    assert.equal(await page.locator('.d-reader .q-tr').count(),39);
    console.log('Offline bilingual reading passed after upgrading the old cache');
  } finally {await page.close();}
}

async function run(){
  const server=createApp(memory(),Promise.resolve(),{noScheduler:true,push:{enabled:()=>false}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',headless:true});
    for(const width of [320,390,1366])await exercise(browser,'http://127.0.0.1:'+server.address().port,width);
    await offline(browser,"http://127.0.0.1:"+server.address().port);
  } finally {await browser?.close();server.close();server.closeAllConnections();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
