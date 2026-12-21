'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createApp } = require('./index');
const { memory } = require('./storage');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');

async function boot(store = memory()) {
  const server = createApp(store, Promise.resolve(), { noScheduler: true, push: { enabled: () => false }, rateMult: 100 });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = async (method, path, who, payload) => {
    const headers = who ? { 'x-member': who.id, 'x-token': who.token } : {};
    const r = await fetch(base + '/api/' + path, { method, headers, body: method === 'GET' ? undefined : JSON.stringify(payload || {}) });
    return { status: r.status, body: await r.json() };
  };
  return { store, call, close: () => { server.close(); server.closeAllConnections?.(); } };
}
const make = async (call, name = 'Ali') => {
  const g = (await call('POST', 'groups', null, { name: 'G', displayName: name })).body;
  return { code: g.code, owner: { id: g.memberId, token: g.token } };
};

const {postgres}=require('./storage');
const {bestMember}=require('./index');
test('ownership follows membership order, never self-reported scores',()=>{
  assert.equal(bestMember([{id:'first'},{id:'second',snapshot:JSON.stringify({prayer:{days:{'2099-12-01':[5,0,0,0,0,0,0,0]}}})}]),'first');
});
for(const engine of ['memory',...(process.env.MIZAN_TEST_POSTGRES==='local-ci'?['postgres']:[])]){
  test(engine+' rollback, membership cleanup, validation and simultaneous updates',async t=>{
    const pool=engine==='postgres'?new (require('pg').Pool)({host:'127.0.0.1',database:'mizan_test',user:'postgres',password:'ci-only'}):null;
    const db=pool?postgres(pool):memory();
    t.after(async()=>{if(pool)await pool.end()});
    await db.init();
    const {call,close}=await boot(db);t.after(close);
    if(pool){
      await db.kvSet('snapshot','before');
      await db.atomic('backup',async()=>{
        assert.equal(await db.kvGet('snapshot'),'before');
        await pool.query("UPDATE mz_kv SET v='after' WHERE k='snapshot'");
        assert.equal(await db.kvGet('snapshot'),'before');
      });
      assert.equal(await db.kvGet('snapshot'),'after');
      await assert.rejects(db.atomic('restore',async()=>{
        await db.importRows('mz_kv',[{k:'rollback',v:'temporary'}]);
        throw Error('interrupted restore');
      }),/interrupted restore/);
      assert.equal(await db.kvGet('rollback'),null);
    }
    for(const action of ['kick','me']){
      const {owner,code}=await make(call);
      const join=()=>call('POST','join',null,{code,displayName:'Bob'});
      const replies=await Promise.all([join(),join()]);
      assert.deepEqual(replies.map(r=>r.status).sort(),[200,409]);
      const j=replies.find(r=>r.status===200).body;
      const b={id:j.memberId,token:j.token};
      const notes=JSON.stringify({[b.id]:{note:'test'},[owner.id]:{note:'keep'}});
      await db.kvSet('sug:'+code,notes);
      for(const [who,to] of [[owner,b],[b,owner]])assert.equal((await call('POST','group/cheer',who,{to:to.id})).status,200);
      assert.equal((await call('PUT','me',owner,{displayName:'New',snapshot:{v:999}})).status,400);
      assert.equal((await db.member(owner.id)).name,'Ali');
      assert.equal((await call('PUT','group',owner,{rules:null,dismiss:'all',name:''})).status,400);
      assert.equal((await db.group(code)).rules,null);
      assert.equal(await db.kvGet('sug:'+code),notes);
      assert.equal((await call('DELETE',action,action==='kick'?owner:b,{memberId:b.id})).status,200);
      assert.equal(await db.count(code),1);
      assert.equal(JSON.parse(await db.kvGet('sug:'+code))[owner.id].note,'keep');
      assert.ok(!JSON.stringify(await db.exportPage('mz_kv',null,100)).includes(b.id));
    }
    const acct=(await call('POST','acct/register',null,{user:'testuser',proof:'a'.repeat(64)})).body;
    assert.ok(acct.token);
    const rev=(await call('POST','sync/revision',null,{acct})).body;
    assert.equal(rev.count,0);
    for(const k of ['d:2026-01-02','d:2026-01-01']) await db.putBlob(acct.user,k,'v',0,99);
    assert.equal((await db.blobsSince(acct.user,99,1,'d:2026-01-01'))[0].k,'d:2026-01-02');
    assert.equal((await call('DELETE','acct',null,{acct,revision:rev.id})).status,409);
    assert.ok(await db.account(acct.user));
    const put=db.putBlob;
    db.putBlob=async (...args)=>{if(args[1]==='grp')throw Error('simulated write failure');return put(...args)};
    const items=['cfg','grp'].map(k=>({k,v:'test',ver:0}));
    assert.equal((await call('POST','sync/push',null,{acct,items})).status,500);
    assert.equal(await db.getBlob(acct.user,'cfg'),null);
    db.putBlob=put;
    await Promise.all([call('POST','sync/push',null,{acct,items}),call('DELETE','acct',null,{acct})]);
    assert.equal(await db.getBlob(acct.user,'cfg'),null);
    assert.equal(await db.account(acct.user),null);
  });
}

test('temporary push failure is retried once; paired reminders are not repeated',async()=>{
  const {createPush}=require('./push'),store=memory();
  const cfg={lat:35.7,lng:51.4,adhan:true,late:0,tz:'Asia/Tehran',asrDelay:0};
  const date='2026-06-21',at=require('./prayertimes').times(date,cfg.lat,cfg.lng,cfg.tz,cfg).dhuhr+2000;
  let attempts=0;
  const secret='x'.repeat(24);
  await store.kvSet('push:test',JSON.stringify({id:'test',sec:sha(secret),cfg,fired:[],sub:{}}));
  const push=createPush({store,limited:()=>false,send:async()=>{if(!attempts++)throw Error('offline')},
    loadLib:()=>({generateVAPIDKeys:()=>({}),setVapidDetails(){}})});
  assert.equal(await push.tick(at),0);
  assert.equal(await push.tick(at+30000),1);
  await push.handle('/api/push/done','PUT',{id:'test',secret,date,done:['dhuhr']});
  assert.equal(await push.tick(at+60000),0);
  assert.equal(attempts,2);
});
test('unsubscribe survives database errors without losing the subscription',async()=>{
  const store=memory(),secret='s'.repeat(24);
  await store.kvSet('push:t',JSON.stringify({id:'t',sec:sha(secret)}));
  const push=require('./push').createPush({store,limited:()=>false,loadLib:()=>({generateVAPIDKeys:()=>({}),setVapidDetails(){}})});
  await push.ready;store.kvDel=async()=>{throw Error('db unavailable')};
  await assert.rejects(push.handle('/api/push/sub','DELETE',{id:'t',secret}),/db unavailable/);
  assert.equal(push.count(),1);
});

test('readiness fails while the process remains live',async t=>{
  const db=memory();db.ping=async()=>false;
  const {call,close}=await boot(db);t.after(close);
  assert.equal((await call('GET','ready')).status,503);
  assert.equal((await call('GET','health')).body.db,false);
});
test('future snapshot rows are rejected independently of ownership selection',()=>{
  const {validSnapshot}=require('./index');
  assert.equal(validSnapshot({v:1,prayer:{days:{'2099-12-01':[5,0,0,0,0,0,0,0]}}}),null);
});
