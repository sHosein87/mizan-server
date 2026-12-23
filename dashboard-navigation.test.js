'use strict';
const fs = require('node:fs'), vm = require('node:vm');
const test = require('node:test'), assert = require('node:assert/strict');
const app = fs.readFileSync(__dirname + '/app.js', 'utf8');
const section = (start, end) => app.slice(app.indexOf('/* MIZAN — ' + start), app.indexOf('/* MIZAN — ' + end));

async function setup({ wide = false, store = new Map(), blocked = false } = {}) {
  const localStorage = {
    getItem: k => store.get(k) ?? null,
    setItem(k, v) { if (blocked) throw Error('QuotaExceededError'); store.set(k, v); },
    removeItem: k => store.delete(k)
  };
  const ctx = { localStorage, window: { removeEventListener() {} }, self: {}, navigator: {}, URL, Intl,
    document: { querySelector: () => null }, matchMedia: () => ({ matches: wide }),
    addEventListener() {}, setInterval() {}, setTimeout() {}, clearTimeout() {} };
  vm.runInNewContext(section('core utilities','colour themes') + section('data model','shared UI') +
    section('big goals','monthly and 40-day reports') + section('backup, restore','dhikr counter') +
    section('qibla, Bayt','family group') + section('prayer times, offline','real push notifications'), ctx);
  const M = ctx.window.M;
  await M.load();
  const root = {};
  Object.assign(M, { icon: () => '', heatClass: () => '', $: () => null, mod: () => true, toast() {},
    dailyCard: () => 'daily', render: () => M.renderDay(root) });
  M.todayKey = () => '2026-06-21';
  M.ui.layoutEdit = true;
  const click = dataset => M.dayEvents.click({ target: { closest: s =>
    s === (dataset.lay ? '[data-lay]' : '[data-act]') ? {dataset} : null } });
  const order = () => [...M.ui.lastLayout.aside, ...M.ui.lastLayout.main];
  return { M, root, order, click };
}

test('a missing dawn or sunset does not break the day or the prayer settings', async () => {
  const {M, root} = await setup();
  for (const [lat, lng] of [[52.52,13.4], [59.33,18.06], [69.65,18.96]]) {
    M.state.config.settings.pt = {lat, lng};
    assert.equal(M.virtueTimes(M.todayKey()).midnight, null);
    M.render();
    for (const html of [root.innerHTML, M.ptSettings()]) assert.match(html, /نیمه‌شب شرعی —/);
  }
  M.state.config.settings.pt = {lat:35.7, lng:51.4};
  M.render();
  assert.match(root.innerHTML, /نیمه‌شب شرعی [۰-۹]{2}:[۰-۹]{2}/);
});

test('both dashboard layouts inherit previous choices and new cards are movable independently', async () => {
  const store = new Map([['mizan-home-layout', JSON.stringify({aside:['daily','summary','pt'],main:[]})]]);
  const {M, order, click} = await setup({store});
  M.render();
  assert.equal(order()[0], 'daily');
  click({lay:'down',id:'daily'});
  const simple = order();
  click({act:'day-layout'});
  const at = order().indexOf('quick');
  assert.ok(at > 0);
  click({lay:'up',id:'quick'});
  assert.equal(order().indexOf('quick'), at-1);
  click({act:'day-layout'});
  assert.deepEqual(order(), simple);
  const again = await setup({store});
  again.M.render();
  assert.deepEqual(again.order(), simple);
  again.click({act:'day-layout'});
  assert.equal(again.order().indexOf('quick'), at-1);
  again.click({lay:'reset'});
  assert.equal(again.order()[0],'summary');
  again.click({act:'day-layout'});
  assert.deepEqual(again.order(),simple);
});

test('moving an adjacent card does not lose the saved position of a temporary card', async () => {
  const {M, order, click} = await setup();
  M.ui.fullDay = true;
  M.weeklyCard = () => 'week';
  M.render();
  click({lay:'up',id:'weekly'});
  const at = order().indexOf('weekly');
  M.weeklyCard = () => '';
  M.render();
  click({lay:'down',id:'summary'});
  assert.equal(order().indexOf('summary'),1);
  M.weeklyCard = () => 'week';
  M.render();
  assert.equal(order().indexOf('weekly'),at);
});

test('one arrow press moves one slot across the mobile column boundary in both directions', async () => {
  for (const lay of ['up','down']) {
    const {M, click, order} = await setup();
    M.render();
    const before = order(), last = M.ui.lastLayout.aside.length - 1;
    const id = before[lay === 'up' ? last+1 : last];
    click({lay,id});
    [before[last],before[last+1]] = [before[last+1],before[last]];
    assert.deepEqual(order(), before);
  }
  const {M,click} = await setup({wide:true});
  M.render();
  const id = M.ui.lastLayout.main[0];
  click({lay:'up',id});
  assert.equal(M.ui.lastLayout.aside.at(-1),id);
});

test('storage quota does not lock the settings tab or prevent in-session layout edits', async () => {
  const {M, order, click} = await setup({blocked:true, store:new Map([['mizan-settings-tab','look']])});
  for (const tab of ['alerts','account','look']) {
    M.setSettingsTab(tab);
    assert.equal(M.settingsTab(),tab);
  }
  M.render();
  click({lay:'down',id:'summary'});
  assert.equal(order()[1],'summary');
});

test('location shortcuts open the location picker, even in a Qibla-only profile', async () => {
  const {M,root} = await setup();
  M.state.config.settings.pt = {};
  M.renderQibla(root);
  for (const page of [root.innerHTML, ...[true,false].map(full => {
    M.ui.fullDay=full; return M.ptCard(M.todayKey());
  })]) assert.match(page, /data-stab="alerts" data-location/);
  M.mod = k => k === 'qibla';
  assert.match(M.ptSettings(), /data-pt="prov"/);
  M.state.config.settings.pt = {lat:35.7,lng:51.4};
  assert.match(M.ptSettings(), /data-pt="edit"/);
  assert.doesNotMatch(M.ptSettings(), /data-pt="adhan"/);
  M.mod = () => false;
  assert.equal(M.ptSettings(),'');
});

test('the web release has matching notes and service worker version', async () => {
  const {M} = await setup();
  assert.ok(M.CHANGELOG['3.12.0']?.length);
  assert.equal(Object.keys(M.CHANGELOG)[0], M.VERSION);
  assert.ok(M.CHANGELOG[M.VERSION]?.length);
  assert.ok(fs.readFileSync(__dirname+'/sw.js','utf8').includes('mizan-'+M.VERSION+'-'));
});
