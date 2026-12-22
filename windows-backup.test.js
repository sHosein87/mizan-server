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
