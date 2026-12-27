'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const code = fs.readFileSync(__dirname + '/app.js', 'utf8');
const a = code.indexOf('M.streak = (item, date)'), b = code.indexOf('M.streakBadge');
const end = code.indexOf('};', code.indexOf('return `<span class="streak" title="روزهای', b)) + 2;
const src = code.slice(a, end);
function make(days, today = '2026-01-10') {
  const M = { fa: String, todayKey: () => today, isRest: () => false, keepsOnRest: () => false,
    addDays: (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); },
    value: (d) => days[d], evaluate: (i, v) => ({ state: v === 's_ontime' ? 'full' : 'partial' }),
    status: (i, id) => i.statuses.find(s => s.id === id) };
  vm.runInNewContext('const st=()=>({});' + src.replace(/^/, ''), { M });
  return M;
}
const item = { id: 'p', type: 'status', statuses: [{ id: 's_ontime', kind: 'ontime' }, { id: 's_first', kind: 'delay_ok' }, { id: 's_lazy', kind: 'delay_lazy' }, { id: 's_missed', kind: 'missed' }, { id: 's_qdone', kind: 'qaza_done' }] };
test('first opportunity continues the streak; lazy breaks it', () => {
  const M = make({ '2026-01-10': 's_ontime', '2026-01-09': 's_first', '2026-01-08': 's_ontime', '2026-01-07': 's_lazy', '2026-01-06': 's_ontime' });
  assert.equal(M.streak(item, '2026-01-10'), 3);
});
test('sad badge after two lazy days, neutral for qaza', () => {
  let M = make({ '2026-01-10': 's_lazy', '2026-01-09': 's_lazy' });
  assert.match(M.moodBadge(item, '2026-01-10'), /😞 2/);
  M = make({ '2026-01-10': 's_lazy', '2026-01-09': 's_ontime' });
  assert.equal(M.moodBadge(item, '2026-01-10'), '');
  M = make({ '2026-01-10': 's_missed' });
  assert.match(M.moodBadge(item, '2026-01-10'), /😐/);
});
