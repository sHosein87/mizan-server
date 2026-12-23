'use strict';
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const app = fs.readFileSync(__dirname + '/app.js', 'utf8');
const sec = app.slice(app.indexOf('/* MIZAN — qibla, Bayt'), app.indexOf('/* MIZAN — family group'));
function boot() {
  const store = new Map(), sheets = [];
  const M = { esc: s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), fa: x => String(x), ptLoc: () => ({ lat: 35.7, lng: 51.4, name: 'تهران' }),
    sheet: (t, h) => sheets.push([t, h]), render() {}, $: () => null };
  vm.runInNewContext(sec, { M, localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }, document: { addEventListener() {} }, window: { addEventListener() {} }, navigator: {}, setTimeout() {}, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {}, console, Math, Number, JSON, Array, Object, Promise });
  return { M, sheets, store };
}
const chips = html => [...html.matchAll(/class="q-chip[^"]*" role="tab" data-q="(\w+)"/g)].map(m => m[1]);
test('only qibla, Reza and Hussain show at first; «بیشتر» reveals every place', async () => {
  const { M, store } = boot(); const root = {};
  M.renderQibla(root);
  assert.deepEqual(chips(root.innerHTML), ['qibla', 'reza', 'hussain']);
  assert.match(root.innerHTML, /data-q="more"[^>]*aria-expanded="false"/);
  await M.qiblaEvents.click({ target: { closest: () => ({ dataset: { q: 'more' } }) } });
  M.renderQibla(root);
  assert.deepEqual(chips(root.innerHTML), ['qibla', 'quds', 'reza', 'hussain', 'masoumeh', 'ali', 'medina', 'baqi', 'kazimayn', 'samarra']);
  await M.qiblaEvents.click({ target: { closest: () => ({ dataset: { q: 'more' } }) } });
  store.set('mizan-qibla', 'samarra'); M.renderQibla(root);
  assert.deepEqual(chips(root.innerHTML), ['qibla', 'reza', 'hussain', 'samarra'], 'a chosen place stays visible while collapsed');
});
test('each shrine greets every imam buried there', async () => {
  const { M, sheets, store } = boot(); const root = {};
  const open = async id => { store.set('mizan-qibla', id); sheets.length = 0; await M.qiblaEvents.click({ target: { closest: () => ({ dataset: { q: 'salam' } }) } }); return sheets[0][1]; };
  const kaz = await open('kazimayn'); assert.match(kaz, /امام کاظم/); assert.match(kaz, /امام جواد/);
  const sam = await open('samarra'); assert.match(sam, /امام هادی/); assert.match(sam, /امام عسکری/);
  const baq = await open('baqi'); for (const n of ['امام حسن', 'امام سجاد', 'امام باقر', 'امام صادق']) assert.match(baq, new RegExp(n));
  const rez = await open('reza'); assert.match(rez, /سلام ساده/); assert.match(rez, /سلام مخصوص/);
  const hus = await open('hussain'); assert.doesNotMatch(hus, /data-salam=/);
});
