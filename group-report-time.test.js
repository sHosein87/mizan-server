'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { validSnapshot } = require('./index');

const app = fs.readFileSync(__dirname + '/app.js', 'utf8');

test('registration time is kept separately from the sync modification timestamp', () => {
  assert.match(app, /entry\.t = stamp;\s*if \(key === 'v'\)/);
  assert.match(app, /Number\(entry\?\.at\)/);
  assert.match(app, /Number\(entry\?\.at\)/);
  assert.match(app, /days\[d\]\.e\[id\] = \{ \.\.\.days\[d\]\.e\[id\], t: now \}/);
  assert.match(app, /events\[date\] = records/);
});

test('server accepts timestamped group prayer events and timestamped shared extras', () => {
  const date = new Date().toISOString().slice(0, 10), now = Date.now();
  const input = {
    v: 1,
    prayer: {
      days: { [date]: [1, 0, 0, 0, 0, 0, 0, 0, 0] },
      events: { [date]: [[now, 0], [now + 1, 2]] },
      legacy: { [date]: 1 }
    },
    extras: [{ n: 'ذکر', t: 'counter', d: { [date]: 4 }, ev: { [date]: [[now, 4]] }, base: { [date]: 0 } }]
  };
  const result = validSnapshot(input);
  assert.deepEqual(result.prayer.events[date], input.prayer.events[date]);
  assert.deepEqual(result.prayer.legacy, input.prayer.legacy);
  assert.deepEqual(result.extras[0].ev, input.extras[0].ev);
  assert.deepEqual(result.extras[0].base, input.extras[0].base);
});

test('old daily snapshots remain valid and malformed event timestamps are rejected', () => {
  const date = new Date().toISOString().slice(0, 10);
  const old = { v: 1, prayer: { days: { [date]: [1, 0, 0, 0, 0, 0, 0, 0] } } };
  assert.deepEqual(validSnapshot(old).prayer.days[date], [1, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(validSnapshot({ v: 1, prayer: { days: {}, events: { [date]: [['now', 0]] } } }), null);
  assert.equal(validSnapshot({ v: 1, prayer: { days: {}, events: { [date]: [[Date.now(), 9]] } } }), null);
  assert.equal(validSnapshot({ v: 1, prayer: { days: {}, events: {} }, extras: [{ n: 'ذکر', t: 'counter', d: { [date]: 2 }, ev: { [date]: [['bad', 2]] }, base: { [date]: 0 } }] }), null);
});

test('counter and duration edits retain timestamped deltas and untimed legacy baselines', () => {
  const start = app.indexOf('  function patchEntry(');
  const end = app.indexOf('  /** Per-intention breakdown', start);
  assert.ok(start >= 0 && end > start);
  const source = app.slice(start, end) + '\nthis.patchEntry = patchEntry;';
  const state = { days: {} };
  const M = {
    item: id => ({ type: id === 'duration' ? 'duration' : 'counter' }),
    trimBy: (by, total) => { let left = Number.isFinite(total) ? total : 0; const out = {}; for (const [k,n] of Object.entries(by||{})) { const x=Math.min(n,left); if(x>0){out[k]=x;left-=x;} } return out; },
    saveDays: () => true
  };
  const context = { state, M };
  vm.runInNewContext(source, context);
  context.patchEntry('2027-01-01','counter','v',5);
  context.patchEntry('2027-01-01','counter','v',8);
  const fresh = state.days['2027-01-01'].e.counter;
  assert.equal(fresh.deltaBase,0);
  assert.equal(fresh.deltas.reduce((sum,pair)=>sum+pair[1],0),8);
  assert.ok(fresh.deltas.every(pair=>Number.isSafeInteger(pair[0])));
  state.days['2027-01-01'].e.legacy={v:10};
  context.patchEntry('2027-01-01','legacy','v',12);
  assert.equal(state.days['2027-01-01'].e.legacy.deltaBase,10);
  assert.equal(state.days['2027-01-01'].e.legacy.deltas.reduce((sum,pair)=>sum+pair[1],0),2);
  context.patchEntry('2027-01-01','duration','v',3);
  assert.equal(state.days['2027-01-01'].e.duration.deltaBase,0);
  assert.equal(state.days['2027-01-01'].e.duration.deltas.reduce((sum,pair)=>sum+pair[1],0),3);
  context.patchEntry('2027-01-01','h_salawat','v',5,{intentA:5});
  context.patchEntry('2027-01-01','h_salawat','v',8,{intentA:8});
  assert.equal(state.days['2027-01-01'].e.h_salawat.intentDeltas.intentA.reduce((sum,pair)=>sum+pair[1],0),8);
});

test('Fajr is the logical day boundary and counter/duration deltas are filtered by event time', () => {
  const startAt = app.indexOf('  const localDayStart = key =>');
  const endAt = app.indexOf('  function timedAgg(', startAt);
  assert.ok(startAt >= 0 && endAt > startAt);
  const source = app.slice(startAt, endAt) + '\nthis.timedPrayer = timedPrayer; this.timedValues = timedValues; this.logicalDayStart = logicalDayStart; this.prayerDateKeyAt = prayerDateKeyAt; this.isFullReportDay = isFullReportDay;';
  const M = {
    state: { config: { settings: { dayStart: 0 } } },
    addDays: (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); },
    ptTimes: date => { const [y,m,d] = date.split('-').map(Number); return { fajr: new Date(y,m-1,d,6,0,0,0) }; },
    minutes: value => { const [h,m] = value.split(':').map(Number); return h*60+m; }
  };
  const context = { M };
  vm.runInNewContext(source, context);
  const date = '2027-01-01', next = '2027-01-02', start = context.logicalDayStart(date), end = context.logicalDayStart(next)-1;
  assert.equal(context.prayerDateKeyAt(new Date(2027,0,2,5,59,59).getTime()), date);
  assert.equal(context.prayerDateKeyAt(new Date(2027,0,2,6,0,0).getTime()), next);
  assert.equal(context.isFullReportDay(date,start,end), true);
  assert.equal(context.isFullReportDay(date,start+12*3600000,end), false);
  const member = { snapshot: { prayer: { days: { [date]: [1,1,0,0,0,0,0,0,0] }, events: { [date]: [[start+11*3600000,0],[start+13*3600000,1]] } } } };
  const partial = context.timedPrayer(member,start+12*3600000,end);
  assert.equal(partial.ontime,0); assert.equal(partial.first,1);
  const full = context.timedPrayer(member,start,end);
  assert.equal(full.ontime,1); assert.equal(full.first,2);
  const counter = context.timedValues({t:'counter',d:{[date]:12},ev:{[date]:[[start+9*3600000,7],[start+18*3600000,5]]},base:{[date]:0}},start+12*3600000,end);
  assert.equal(counter.values.length,1); assert.equal(counter.values[0][0],date); assert.equal(counter.values[0][1],5); assert.equal(counter.unknown,0);
  const legacy = context.timedValues({t:'duration',d:{[date]:17},ev:{[date]:[[start+18*3600000,7]]},base:{[date]:10}},start+12*3600000,end);
  assert.equal(legacy.values.length,1); assert.equal(legacy.values[0][0],date); assert.equal(legacy.values[0][1],7); assert.equal(legacy.unknown,1);
  const outside = context.timedValues({t:'counter',d:{[next]:4},ev:{[next]:[[start+18*3600000,4]]},base:{[next]:10}},start,end);
  assert.equal(outside.values.length,0); assert.equal(outside.unknown,0);
});
test('logical prayer day is determined by Fajr independently of the configured storage dayStart', () => {
  const start = app.indexOf('  M.prayerDayKey = (now = Date.now()) =>');
  const end = app.indexOf('  function snapshot', start);
  assert.ok(start >= 0 && end > start);
  const source = app.slice(start,end) + '\nthis.prayerDayKey = M.prayerDayKey;';
  const M = {
    ptTimes: date => { const [y,m,d]=date.split('-').map(Number); return {fajr:new Date(y,m-1,d,6,0,0,0)}; },
    addDays: (date,n) => { const d=new Date(date+'T12:00:00'); d.setDate(d.getDate()+n); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); },
    todayKey: () => 'storage-day'
  };
  const context={M};
  vm.runInNewContext(source,context);
  assert.equal(context.prayerDayKey(new Date(2027,0,2,5,0,0).getTime()),'2027-01-01');
  assert.equal(context.prayerDayKey(new Date(2027,0,2,6,0,0).getTime()),'2027-01-02');
});

test('historical manual prayer entries suppress automatic qaza on their original stored date', () => {
  assert.match(app, /byStorageDate\.get\(date\)\?\.has\(item\.id\)/);
  assert.match(app, /if \(historicalOverride && !found\) return;/);
});

test('prayer-day key rolls over at Fajr and automatic qaza is timestamped just before the next Fajr', () => {
  const start = app.indexOf('  M.prayerDayKey = (now = Date.now()) =>');
  const end = app.indexOf('  function snapshot', start);
  assert.ok(start >= 0 && end > start);
  const source = app.slice(start,end) + '\nthis.prayerDayKey = M.prayerDayKey;';
  const M = {
    ptTimes: date => { const [y,m,d]=date.split('-').map(Number); return {fajr:new Date(y,m-1,d,6,0,0,0)}; },
    addDays: (date,n) => { const d=new Date(date+'T12:00:00'); d.setDate(d.getDate()+n); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); },
    todayKey: () => 'fallback'
  };
  const context={M};
  vm.runInNewContext(source,context);
  assert.equal(context.prayerDayKey(new Date(2027,0,2,5,59,59).getTime()),'2027-01-01');
  assert.equal(context.prayerDayKey(new Date(2027,0,2,6,0,0).getTime()),'2027-01-02');
  assert.match(app,/nextFajr - 1/);
});
