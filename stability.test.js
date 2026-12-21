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
