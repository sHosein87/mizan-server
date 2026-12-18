'use strict';
// Each row is projected from ONE membership, never from parallel arrays of names and scores.
const {isDate} = require('./dates');
const day = (date, delta) => new Date(Date.parse(date) + delta * 86400000).toISOString().slice(0,10);
function nameKey(s) {
  return String(s).normalize('NFC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]+/g,' ').trim();
}
function prayerVisible(kind, rules) {
  return kind !== 'general' && (!rules?.crit?.length || rules.showPrayer === true || rules.crit.some(c=>c.k==='prayer'));
}
function windowSum(entries, start, end) {
  let total = null;
  for (const [d,v] of Object.entries(entries)) {
    if (d>=start && d<=end && Number.isFinite(v) && v>=0) total=(total??0)+v;
  }
  return total;
}
function project(snapshot, kind, rules, today) {
  if (!snapshot) return null;
  if (!prayerVisible(kind,rules)) snapshot.prayer = {days:{}};
  const goal = rules?.goal;
  const end = rules?.range?.e && rules.range.e < today ? rules.range.e : today;
  const extras = snapshot.extras || [];
  const counts = new Map();
  for (const x of extras) {
    x.n=nameKey(x.n);
    const key=x.t+'|'+x.n;
    counts.set(key,(counts.get(key)||0)+1);
  }
  // An ambiguous duplicate cannot be assigned to a goal by array order.
  snapshot.extras=extras.filter(x=>counts.get(x.t+'|'+x.n)===1);
  snapshot.ambiguous=extras.length!==snapshot.extras.length;
  for (const x of snapshot.extras) {
    delete x.gs;
    if (x.t!=='counter') continue;
    x.totals={end};
    for (const n of [1,7,30,40]) x.totals[n]=windowSum(x.d,day(end,1-n),end);
    if (goal && x.n===nameKey(goal.n)) {
      const until=goal.e && goal.e<today ? goal.e : today;
      const start=snapshot.since || day(today,-39);
      const old=x.carry;
      const needsOlder=goal.s<start;
      const known=old && old.s===goal.s && old.e===goal.e && old.before===start;
      if (!needsOlder || known) {
        const current=windowSum(x.d,goal.s>start ? goal.s : start,until);
        if (current!=null || (needsOlder && old.value>0)) x.gs=(current??0)+(needsOlder ? old.value : 0);
      } else x.incomplete=true;
    }
    delete x.carry;
  }
  return snapshot;
}
function board(list, kind, rules, date) {
  const today=isDate(date) ? date : new Date().toISOString().slice(0,10);
  return list.map(row=>({
    id:row.id, name:row.name, updatedAt:row.updated_at ? new Date(row.updated_at).toISOString() : null,
    snapshot:project(row.snapshot ? JSON.parse(row.snapshot) : null,kind,rules,today)
  }));
}
module.exports={board,project,nameKey,prayerVisible};
