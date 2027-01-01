'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { validSnapshot } = require('./index');

const app = fs.readFileSync(__dirname + '/app.js', 'utf8');

test('registration time is kept separately from the sync modification timestamp', () => {
  assert.match(app, /entry\.t = stamp; if \(key === 'v'\).*entry\.at = stamp/);
  assert.match(app, /Number\(entry\?\.at\)/);
  assert.match(app, /Number\(M\.entry\(date, item\.id\)\?\.at\)/);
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
    extras: [{ n: 'ذکر', t: 'counter', d: { [date]: 4 }, ts: { [date]: now } }]
  };
  const result = validSnapshot(input);
  assert.deepEqual(result.prayer.events[date], input.prayer.events[date]);
  assert.deepEqual(result.prayer.legacy, input.prayer.legacy);
  assert.deepEqual(result.extras[0].ts, input.extras[0].ts);
});

test('old daily snapshots remain valid and malformed event timestamps are rejected', () => {
  const date = new Date().toISOString().slice(0, 10);
  const old = { v: 1, prayer: { days: { [date]: [1, 0, 0, 0, 0, 0, 0, 0] } } };
  assert.deepEqual(validSnapshot(old).prayer.days[date], [1, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(validSnapshot({ v: 1, prayer: { days: {}, events: { [date]: [['now', 0]] } } }), null);
  assert.equal(validSnapshot({ v: 1, prayer: { days: {}, events: { [date]: [[Date.now(), 9]] } } }), null);
});

test('exact-time prayer reports filter partial days but retain complete legacy days', () => {
  const startAt = app.indexOf('  const localDayStart = key =>');
  const endAt = app.indexOf('  function timedAgg(', startAt);
  assert.ok(startAt >= 0 && endAt > startAt);
  const source = app.slice(startAt, endAt) + '\nthis.timedPrayer = timedPrayer; this.timedValues = timedValues; this.localDayStart = localDayStart; this.logicalDayStart = logicalDayStart;';
  const M = { state: { config: { settings: { dayStart: 0 } } }, addDays: (date, n) => {
    const d = new Date(date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
  } };
  const context = { M };
  vm.runInNewContext(source, context);
  const date = '2027-01-01', midnight = context.localDayStart(date);
  const member = { snapshot: { prayer: {
    days: { [date]: [1, 1, 0, 0, 0, 0, 0, 0, 0] },
    events: { [date]: [[midnight + 11 * 3600000, 0], [midnight + 13 * 3600000, 1]] }
  } } };
  const partial = context.timedPrayer(member, midnight + 12 * 3600000, midnight + 23 * 3600000);
  assert.equal(partial.ontime, 0);
  assert.equal(partial.first, 1);
  const full = context.timedPrayer(member, midnight, midnight + 86400000 - 1);
  assert.equal(full.ontime, 1);
  assert.equal(full.first, 2);
  const legacy = context.timedPrayer({ snapshot: { prayer: { days: { [date]: [1, 0, 0, 0, 0, 0, 0, 0, 0] } } } },
    midnight + 12 * 3600000, midnight + 23 * 3600000);
  assert.equal(legacy.unknown, 1);
  const counter = context.timedValues({ t: 'counter', d: { [date]: 12 }, ts: { [date]: midnight + 13 * 3600000 } },
    midnight + 12 * 3600000, midnight + 23 * 3600000);
  assert.equal(counter.values.length, 0, 'daily aggregates cannot be split using the last edit time');
  assert.equal(counter.unknown, 1);
  context.M.state.config.settings.dayStart = 4;
  assert.equal(context.logicalDayStart(date), midnight + 4 * 3600000);
});
