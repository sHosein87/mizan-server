'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { createPush, pushHostOk } = require('./push');
const { memory } = require('./storage');

test('real browser push services are accepted', () => {
  for (const u of ['https://fcm.googleapis.com/fcm/send/abc', 'https://updates.push.services.mozilla.com/wpush/v2/abc',
    'https://updates-autopush.stage.mozaws.net.push.services.mozilla.com/x', 'https://wns2-par02p.notify.windows.com/w/?token=abc',
    'https://web.push.apple.com/QAbc', 'https://jmt17.google.com/fcm/send/abc', 'https://fcm.googleapis.com:443/fcm/send/abc'])
    assert.equal(pushHostOk(u, ''), true, u);
});
test('look-alikes, internal hosts and odd URL forms are rejected', () => {
  for (const u of ['http://fcm.googleapis.com/x', 'https://evilfcm.googleapis.com/x', 'https://fcm.googleapis.com.evil.test/x',
    'https://evil.test/fcm.googleapis.com', 'https://fcm.googleapis.com@evil.test/x', 'https://user:pw@fcm.googleapis.com/x',
    'https://fcm.googleapis.com:8443/x', 'https://127.0.0.1/x', 'https://169.254.169.254/latest', 'https://localhost/x',
    'https://example.test/x', 'not a url', 'https://fcm.googleapis.com./x', 'https://jmt17.google.com/other', 'https://jmt.google.com/fcm/send/x', 'https://evil.google.com/fcm/send/x', 'https://jmt17.google.com.evil.test/fcm/send/x', 'https://xjmt17.google.com/fcm/send/x'])
    assert.equal(pushHostOk(u, ''), false, u);
});
test('PUSH_HOSTS_EXTRA adds domains and subdomains only', () => {
  assert.equal(pushHostOk('https://push.example.org/x', 'push.example.org'), true);
  assert.equal(pushHostOk('https://a.push.example.org/x', ' Push.Example.org , other.test'), true);
  assert.equal(pushHostOk('https://xpush.example.org/x', 'push.example.org'), false);
});

test('PUT /api/push/sub rejects a disallowed endpoint and accepts an allowed one', async () => {
  class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
  const lib = { generateVAPIDKeys: () => ({ publicKey: 'pub', privateKey: 'priv' }), setVapidDetails() {}, sendNotification() {} };
  const push = createPush({ store: memory(), HttpError, limited: () => false, loadLib: () => lib });
  const body = endpoint => ({ sub: { endpoint, keys: { p256dh: 'p'.repeat(20), auth: 'a'.repeat(10) } }, secret: 's'.repeat(24),
    cfg: { lat: 35.7, lng: 51.4, tz: 'Asia/Tehran', adhan: true, late: 0 } });
  await assert.rejects(push.handle('/api/push/sub', 'PUT', body('https://169.254.169.254/latest'), '1.1.1.1'), e => e.status === 400);
  const ok = await push.handle('/api/push/sub', 'PUT', body('https://fcm.googleapis.com/fcm/send/abc'), '1.1.1.1');
  assert.equal(ok.ok, true);
  assert.equal(push.count(), 1);
});
