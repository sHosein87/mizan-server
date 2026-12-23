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
  assert.deepEqual(errors,[]);
  console.log('Appearance checks passed at '+width+'px');
  await page.close();
}
async function run(){
  const server=createApp(memory(),Promise.resolve(),{noScheduler:true,push:{enabled:()=>false}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',headless:true});
    for(const width of [320,390,1366])await exercise(browser,'http://127.0.0.1:'+server.address().port,width);
  } finally {await browser?.close();server.close();server.closeAllConnections();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
