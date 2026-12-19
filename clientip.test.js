'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { clientIp } = require('./index');
const req = (xff, sock = '10.0.0.1') => ({ headers: xff === undefined ? {} : { 'x-forwarded-for': xff }, socket: { remoteAddress: sock } });

test('a spoofed left-most X-Forwarded-For entry is ignored', () => {
  assert.equal(clientIp(req('1.2.3.4, 203.0.113.9'), 1), '203.0.113.9');
  assert.equal(clientIp(req('6.6.6.6, 1.2.3.4, 203.0.113.9'), 1), '203.0.113.9');
});
test('with two trusted proxies the second-from-right entry is the client', () => {
  assert.equal(clientIp(req('6.6.6.6, 203.0.113.9, 172.16.0.2'), 2), '203.0.113.9');
});
test('fewer entries than trusted proxies, or no header, falls back to the socket address', () => {
  assert.equal(clientIp(req('203.0.113.9'), 2), '10.0.0.1');
  assert.equal(clientIp(req(undefined), 1), '10.0.0.1');
});
test('TRUST_PROXY=0 ignores the header entirely', () => {
  assert.equal(clientIp(req('1.2.3.4'), 0), '10.0.0.1');
});
