'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), http = require('node:http');
const { createApp } = require('./index');
const { memory } = require('./storage');
const ps = fs.readFileSync(__dirname + '/tools/backup-windows.ps1', 'utf8'), bat = fs.readFileSync(__dirname + '/tools/backup-windows.bat', 'utf8');

test('the Windows scripts are pure ASCII (Windows PowerShell 5.1 reads BOM-less files as ANSI) and hold no secret', () => {
  for (const [n, s] of [['ps1', ps], ['bat', bat]]) assert.ok(!/[^\x00-\x7F]/.test(s), n + ' must be ASCII');
  assert.match(ps, /\/api\/admin\/backup\?_m=GET/);
  assert.match(ps, /-OutFile \$part/); assert.match(ps, /Move-Item \$part \$final/, 'renamed only after the check');
  assert.match(bat, /ExecutionPolicy Bypass -File "%~dp0backup-windows\.ps1"/);
  assert.ok(!/ADMIN_KEY\s*=\s*['"]?[A-Za-z0-9+/=]{16,}/.test(ps), 'no key in the script');
});

test('the script\'s completeness check matches what the server really writes', async () => {
  process.env.ADMIN_KEY = 'k';
  const store = memory();
  await store.addAccount({ user: 'ali', salt: 's', hash: 'h' }); await store.putBlob('ali', 'd:1', 'ENC', 0, 1); await store.kvSet('a', 'b');
  const server = createApp(store, Promise.resolve(), { noScheduler: true, push: { enabled: () => false } });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try {
    const text = await new Promise((ok, no) => {
      const req = http.request({ host: '127.0.0.1', port: server.address().port, path: '/api/admin/backup?_m=GET', method: 'POST', headers: { 'content-type': 'text/plain' } },
        res => { const c = []; res.on('data', d => c.push(d)); res.on('end', () => ok(Buffer.concat(c).toString('utf8'))); });
      req.on('error', no); req.end(JSON.stringify({ key: 'k' }));
    });
    // the same rules Test-Backup applies in PowerShell
    const lines = text.split('\n').filter(Boolean), seen = {};
    assert.equal(JSON.parse(lines[0]).mizan_backup, 1);
    for (const l of lines.slice(1)) { const m = l.match(/^\{"t":"(mz_[a-z_]+)"/); if (m) seen[m[1]] = (seen[m[1]] || 0) + 1; }
    const end = JSON.parse(lines.at(-1)); assert.equal(end.end, true);
    for (const [t, n] of Object.entries(end.counts)) assert.equal(seen[t] || 0, n, t);
    assert.equal(lines.length, 2 + Object.values(end.counts).reduce((a, b) => a + b, 0));
  } finally { server.close(); server.closeAllConnections?.(); }
});

test('the Windows validator parses each row and checks all exported tables', () => {
  const { BACKUP_TABLES, BACKUP_COLUMNS } = require('./storage');
  assert.match(ps, /ConvertFrom-Json -InputObject \$line/);
  for (const table of BACKUP_TABLES) {
    const fields = ps.split('\n').find(line => line.trim().startsWith(table + ' = '));
    assert.ok(fields, 'missing Windows schema for ' + table);
    assert.deepEqual([...fields.matchAll(/'([a-z_]+)'/g)].map(m => m[1]), BACKUP_COLUMNS[table]);
  }
});

if (process.platform === 'win32') test('Windows PowerShell downloads a usable export and preserves it when later downloads are corrupt', async () => {
  const { execFile } = require('node:child_process');
  const run = require('node:util').promisify(execFile);
  const path = require('node:path');
  const { BACKUP_TABLES, BACKUP_COLUMNS } = require('./storage');
  const { restore } = require('./restore');
  const folder = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'Mizan test '));
  const counts = Object.fromEntries(BACKUP_TABLES.map(t => [t, 1]));
  const header = {mizan_backup:1, tables:BACKUP_TABLES};
  const examples = {created_at:'2026-01-01T00:00:00.000Z',updated_at:null,owner:null,rules:null,snapshot:null,n:1,ver:1,s:1700000000000};
  const rows = BACKUP_TABLES.map(t => ({t,r:Object.fromEntries(BACKUP_COLUMNS[t].map(k => [k, Object.hasOwn(examples,k) ? examples[k] : 'تست']))}));
  const end = {end:true, counts};
  const valid = [header,...rows,end];
  let payload = valid;
  const server = http.createServer((req,res) => {
    req.resume();
    res.writeHead(200, {'content-type':'application/x-ndjson; charset=utf-8'});
    res.end(payload.map(r => typeof r==='string' ? r : JSON.stringify(r)).join('\n')+'\n');
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const invoke = () => run('powershell.exe', ['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',
    path.join(__dirname,'tools','backup-windows.ps1'),'-Server','http://127.0.0.1:'+server.address().port,'-Folder',folder,'-Keep','1'],
    {env:{...process.env,ADMIN_KEY:'fixture'}, timeout:30000});
  try {
    try { await invoke(); } catch (e) { throw Error(e.stdout + ' ' + e.stderr); }
    const files = fs.readdirSync(folder);
    assert.equal(files.length,1);
    assert.match(files[0],/\.ndjson$/);
    const file = path.join(folder,files[0]), original = fs.readFileSync(file);
    const result = await restore({async init(){},async importRows(t,batch){return batch.length;}}, file);
    assert.deepEqual(result.inserted, counts);
    for (const bad of [
      [header, {t:'mz_kv', r:null}, ...rows.slice(1),end],
      [header, {t:'mz_kv', r:{k:'missing value'}}, ...rows.slice(1),end],
      [header, '{"t":"mz_kv","r":', ...rows.slice(1),end],
      [header, ...rows], [header,...rows,end,end],
      [header,...rows,{end:true,counts:{}}],
      [header,...rows,{end:true,counts:{...counts,mz_kv:2}}],
      [header,...rows,{t:'foreign',r:{}},end]
    ]) {
      payload=bad;
      await assert.rejects(invoke(), e => e.code === 1 && e.stdout.includes('FAILED:'));
      assert.deepEqual(fs.readdirSync(folder),files);
      assert.deepEqual(fs.readFileSync(file),original);
    }
  } finally {
    server.closeAllConnections();server.close();
    fs.rmSync(folder,{recursive:true,force:true});
  }
});
