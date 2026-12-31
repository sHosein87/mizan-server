'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('./index');
const { memory } = require('./storage');
const { project } = require('./group-board');

test('group personal goal counts only the selected salawat intention, without changing shared totals', () => {
  const snapshot = { v:1, since:'2026-12-30', prayer:{days:{}}, extras:[{
    n:'صلوات', t:'counter', d:{'2026-12-30':100,'2026-12-31':200},
    pi:{'2026-12-30':20,'2026-12-31':30}
  }] };
  const rules = { pgoal:{ n:'صلوات', t:45, s:'2026-12-30', m:'total', i:'group-intent-1', in:'نیت گروه' } };
  const result = project(snapshot,'religious',rules,'2026-12-31');
  const row = result.extras[0];
  assert.equal(row.ps,50);
  assert.deepEqual(row.d,{'2026-12-30':100,'2026-12-31':200});
  assert.equal(row.pi,undefined,'per-intention daily values are internal and are not returned to group members');
});

test('daily group intention goal uses the selected intention rather than total salawat', () => {
  const snapshot = { v:1, since:'2026-12-31', prayer:{days:{}}, extras:[{
    n:'صلوات', t:'counter', d:{'2026-12-31':500}, pi:{'2026-12-31':24}
  }] };
  const rules = { pgoal:{ n:'صلوات', t:20, s:'2026-12-31', m:'day', i:'group-intent-1', in:'نیت گروه' } };
  const row = project(snapshot,'religious',rules,'2026-12-31').extras[0];
  assert.deepEqual(row.pd,{ok:1,of:1});
});

test('server accepts and preserves a valid group intention goal and its per-day breakdown', async t => {
  const server = createApp(memory(), Promise.resolve(), { noScheduler:true, push:{enabled:()=>false} });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  const call=async(path,method,payload,status=200)=>{
    const res=await fetch(base+'/api/'+path+'?_m='+method,{method:'POST',body:JSON.stringify(payload)});
    const data=await res.json(); assert.equal(res.status,status,data.error); return data;
  };
  const owner=await call('groups','POST',{displayName:'مدیر',name:'گروه نیت',kind:'religious'});
  const auth=m=>({id:m.memberId,token:m.token});
  const today=new Date().toISOString().slice(0,10);
  const pgoal={n:'صلوات',t:50,s:today,m:'total',i:'group-intent-1',in:'سلامتی امام زمان'};
  const respectfulIntent='اهدای ثواب صلوات به ساحت مقدس امام حسین (ع)، امام سجاد (ع)، امام زمان (عج) و حضرت ابوالفضل العباس (ع)';
  assert.ok(respectfulIntent.length>30 && respectfulIntent.length<=200);
  const longGoal={...pgoal,in:respectfulIntent};
  await call('group','PUT',{auth:auth(owner),pgoal:longGoal});
  const member=await call('join','POST',{code:owner.code,displayName:'عضو'});
  await call('me','PUT',{auth:auth(member),snapshot:{
    v:1,since:today,prayer:{days:{}},
    extras:[{n:'صلوات',t:'counter',d:{[today]:100},pi:{[today]:30}}]
  }});
  const group=await call('group','GET',{auth:auth(owner),today});
  assert.equal(group.rules.pgoal.i,pgoal.i);
  const row=group.members.find(x=>x.id===member.memberId).snapshot.extras[0];
  assert.equal(row.ps,30);
  assert.equal(row.totals[1],100);
  assert.equal(row.pi,undefined);
  await call('group','PUT',{auth:auth(owner),pgoal:{...pgoal,i:'bad id'}},400);
});
