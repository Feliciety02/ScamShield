const { test } = require('node:test');
const assert = require('node:assert/strict');
const { scan, scanMessage, resolveScan } = require('../engine.js');

test('official subdomain', () => assert.equal(scan('https://login.gcash.com').score, 0));
test('suffix impersonation', () => assert.equal(scan('https://gcash.com.example.org/verify').level, 'high'));
test('HTTP password', () => assert.equal(scan('http://example.org', { password: true }).level, 'caution'));
test('userinfo', () => assert.ok(scan('https://gcash.com@example.org').findings.some(x => x.id === 'userinfo')));
test('unsupported URL', () => assert.equal(scan('chrome://settings'), null));
test('message pressure', () => assert.equal(scanMessage('Urgent action: send your OTP. Processing fee required').level, 'high'));
test('Filipino message', () => assert.equal(scanMessage('Ibigay ang OTP. Bayad muna.').level, 'caution'));
test('cross origin', () => assert.ok(scan('https://example.org', { cross: true }).findings.some(x => x.id === 'cross')));
test('numeric host', () => assert.ok(scan('http://127.0.0.1').findings.some(x => x.id === 'ip')));
test('punycode', () => assert.ok(scan('https://xn--bcher-kva.example').findings.some(x => x.id === 'puny')));
test('ordinary content', () => assert.equal(scanMessage('Meeting tomorrow at noon').score, 0));
test('duplicate signals', () => assert.equal(scanMessage('https://gcash.example/verify https://gcash.example/verify').score, 47));

test('international impersonation', () => assert.equal(scan('https://paypal-verify.example/verify').level, 'high'));
test('international official domain', () => assert.equal(scan('https://www.amazon.de').score, 0));
test('official suffix boundary', () => assert.equal(scan('https://microsoft.com.example/verify').level, 'high'));
test('ordinary unrelated domain', () => assert.equal(scan('https://pineapple.example').score, 0));
test('international message', () => assert.equal(scanMessage('Final notice: send your OTP. Release fee required').level, 'high'));
test('hosted user content is not globally exempt', () => assert.equal(scan('https://paypal-verify.github.io/verify').level, 'high'));
test('international script alone does not imply high risk', () => assert.equal(scan('https://xn--bcher-kva.example').level, 'low'));

test('regular page resolves without a content script', () => {
  const r = resolveScan('https://example.org', null, false);
  assert.equal(r.state, 'scanned');
  assert.equal(r.partial, true);
  assert.equal(r.result.level, 'low');
});
test('unsupported page resolves to unknown', () => assert.equal(resolveScan('chrome://settings', null, false).state, 'unknown'));
test('paused protection resolves to paused', () => assert.equal(resolveScan('https://example.org', null, true).state, 'paused'));
test('content script result takes precedence', () => {
  const page = { level: 'high', score: 50, findings: [{ id: 'brand', en: 'e', fil: 'f' }] };
  const r = resolveScan('https://example.org', { url: 'https://example.org', result: page }, false);
  assert.equal(r.state, 'scanned');
  assert.equal(r.partial, false);
  assert.equal(r.result, page);
});
test('malformed content result falls back to URL scan', () => {
  const r = resolveScan('http://example.org', { url: 'http://example.org', result: { level: 'high' } }, false);
  assert.equal(r.state, 'scanned');
  assert.equal(r.partial, true);
  assert.equal(r.result.level, 'low');
});
test('result from a previous navigation cannot override the current page', () => {
  const oldPage = { level: 'high', findings: [{ id: 'urgent' }] };
  const r = resolveScan('https://example.org/new', { url: 'https://example.org/old', result: oldPage }, false);
  assert.equal(r.partial, true);
  assert.equal(r.result.level, 'low');
});
test('unexpected content level falls back to an address check', () => {
  const r = resolveScan('https://example.org', { url: 'https://example.org', result: { level: 'safe', findings: [] } }, false);
  assert.equal(r.partial, true);
});
