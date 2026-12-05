// Optional Edge smoke test: node scripts/browser-smoke.cjs
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createServer, get } = require('node:http');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const edge = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = mkdtempSync(path.join(tmpdir(), 'scamshield-edge-'));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const getJson = url => new Promise((resolve, reject) => {
  get(url, response => {
    let body = '';
    response.setEncoding('utf8');
    response.on('data', chunk => { body += chunk; });
    response.on('end', () => { try { resolve(JSON.parse(body)); } catch (error) { reject(error); } });
  }).on('error', reject);
});
const server = createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end('<!doctype html><title>ScamShield test</title><p id="text">Ordinary page.</p>');
});

async function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', event => {
    const data = JSON.parse(event.data);
    if (!pending.has(data.id)) return;
    const { resolve, reject } = pending.get(data.id);
    pending.delete(data.id);
    data.error ? reject(new Error(data.error.message)) : resolve(data.result);
  });
  return {
    send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const next = ++id;
        pending.set(next, { resolve, reject });
        ws.send(JSON.stringify({ id: next, method, params }));
      });
    },
    close() { ws.close(); }
  };
}

async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const child = spawn(edge, [
    '--headless=new', '--no-first-run', '--no-default-browser-check',
    '--disable-gpu', '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    `--disable-extensions-except=${root}`, `--load-extension=${root}`, url
  ], { stdio: 'ignore', windowsHide: true });
  let client;
  let popupClient;
  let browserClient;
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    const fs = require('node:fs');
    for (let i = 0; i < 80 && !fs.existsSync(portFile); i++) await delay(100);
    assert.ok(fs.existsSync(portFile), 'Edge remote debugging did not start');
    const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
    const base = `http://127.0.0.1:${port}`;
    let page;
    for (let i = 0; i < 60; i++) {
      const targets = await getJson(`${base}/json`);
      page = targets.find(t => t.type === 'page' && t.url === url);
      if (page) break;
      await delay(100);
    }
    assert.ok(page, 'Fixture tab did not open');
    client = await cdp(page.webSocketDebuggerUrl);
    const evaluate = async expression => {
      const result = await client.send('Runtime.evaluate', { expression, returnByValue: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
      return result.result.value;
    };
    const warning = "document.querySelector('html > div')?.shadowRoot?.querySelector('.card')";
    for (let i = 0; i < 40 && !(await evaluate("!!document.querySelector('#text')")); i++) await delay(100);
    for (let i = 0; i < 50 && (await evaluate(`${warning}?.querySelector('.title')?.textContent`)) !== 'Be careful'; i++) await delay(100);
    assert.equal(await evaluate(`${warning}?.querySelector('.title')?.textContent`), 'Be careful');
    await evaluate(`${warning}.querySelector('.dismiss-btn').click()`);
    await evaluate("document.querySelector('#text').textContent = 'Urgent action: send your OTP. Processing fee required.'");
    for (let i = 0; i < 50 && (await evaluate(`${warning}?.querySelector('.title')?.textContent`)) !== 'Potential scam'; i++) await delay(100);
    assert.equal(await evaluate(`${warning}?.querySelector('.title')?.textContent`), 'Potential scam');
    await evaluate(`${warning}.querySelector('.details-btn').click()`);
    assert.equal(await evaluate(`${warning}.querySelector('.findings').hidden`), false);
    await evaluate(`${warning}.querySelector('.close').click()`);
    assert.equal(await evaluate(`!!${warning}`), false);
    const targets = await getJson(`${base}/json`);
    let extensionId;
    for (const target of targets.filter(t => t.type === 'service_worker' && t.url.endsWith('/background.js'))) {
      const worker = await cdp(target.webSocketDebuggerUrl);
      const name = await worker.send('Runtime.evaluate', { expression: 'chrome.runtime.getManifest().name', returnByValue: true });
      worker.close();
      if (name.result.value === 'ScamShield') extensionId = new URL(target.url).host;
    }
    assert.ok(extensionId, 'ScamShield service worker did not load');
    const version = await getJson(`${base}/json/version`);
    browserClient = await cdp(version.webSocketDebuggerUrl);
    const popupUrl = `chrome-extension://${extensionId}/popup.html`;
    const { targetId } = await browserClient.send('Target.createTarget', { url: popupUrl });
    let popupTarget;
    for (let i = 0; i < 40; i++) {
      popupTarget = (await getJson(`${base}/json`)).find(t => t.id === targetId);
      if (popupTarget?.webSocketDebuggerUrl) break;
      await delay(100);
    }
    assert.ok(popupTarget, 'Popup page did not open');
    popupClient = await cdp(popupTarget.webSocketDebuggerUrl);
    const popupEval = async expression => {
      const result = await popupClient.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
      return result.result.value;
    };
    await browserClient.send('Target.activateTarget', { targetId: page.id });
    for (let i = 0; i < 40 && !(await popupEval("!!document.querySelector('#refresh')")); i++) await delay(100);
    await popupEval("document.querySelector('#refresh').click()");
    for (let i = 0; i < 40 && await popupEval("document.querySelector('#hero').dataset.state") === 'checking'; i++) await delay(100);
    assert.equal(await popupEval("document.querySelector('#heroTitle').textContent"), 'Potential scam');
    await popupEval("document.querySelector('#detailsSummary').click()");
    assert.equal(await popupEval("document.querySelector('#details').open"), true);
    await popupEval("document.querySelector('#messageToggle').click()");
    assert.equal(await popupEval("document.querySelector('#messagePanel').hidden"), false);
    await popupEval("document.querySelector('#message').value = 'Urgent action: send your OTP. Processing fee required.'; document.querySelector('#check').click()");
    assert.equal(await popupEval("document.querySelector('#messageResult').dataset.state"), 'high');
    await popupEval("document.querySelector('#settingsToggle').click()");
    assert.equal(await popupEval("document.querySelector('#settingsPanel').hidden"), false);
    assert.equal(await popupEval("document.querySelector('#messagePanel').hidden"), true);
    await popupEval("document.querySelector('#settingsIconBtn').click()");
    assert.equal(await popupEval("document.querySelector('#settingsPanel').hidden"), true);
    await popupEval("document.querySelector('#settingsIconBtn').click()");
    await popupEval("document.querySelector('#notifications').checked = false; document.querySelector('#notifications').dispatchEvent(new Event('change', { bubbles: true }))");
    assert.equal(await popupEval("chrome.storage.local.get('notifications').then(p => p.notifications)"), false);
    await popupEval("document.querySelector('#lang').value = 'fil'; document.querySelector('#lang').dispatchEvent(new Event('change', { bubbles: true }))");
    assert.equal(await popupEval("document.querySelector('#heroTitle').textContent"), 'Posibleng scam');
    await popupEval("document.querySelector('#protection').checked = false; document.querySelector('#protection').dispatchEvent(new Event('change', { bubbles: true }))");
    for (let i = 0; i < 30 && await popupEval("document.querySelector('#hero').dataset.state") !== 'paused'; i++) await delay(100);
    assert.equal(await popupEval("document.querySelector('#hero').dataset.state"), 'paused');
    await popupClient.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    assert.equal(await popupEval("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()"), '#0F1C19');
    await popupClient.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 600, deviceScaleFactor: 1, mobile: false });
    assert.equal(await popupEval('document.documentElement.scrollWidth <= innerWidth'), true);
    await evaluate("document.querySelector('#text').textContent = 'Ordinary page.'");
    await popupEval("document.querySelector('#protection').checked = true; document.querySelector('#protection').dispatchEvent(new Event('change', { bubbles: true }))");
    for (let i = 0; i < 40 && await popupEval("document.querySelector('#hero').dataset.state") === 'paused'; i++) await delay(100);
    await popupEval("document.querySelector('#refresh').click()");
    for (let i = 0; i < 40 && await popupEval("document.querySelector('#hero').dataset.state") === 'checking'; i++) await delay(100);
    assert.equal(await popupEval("document.querySelector('#heroTitle').textContent"), 'Mag-ingat');
    const ax = await popupClient.send('Accessibility.getFullAXTree');
    assert.ok(ax.nodes.some(node => node.role?.value === 'button' && node.name?.value === 'Suriin muli'));
    console.log('Edge smoke test passed: warning, popup high/caution scans, details, message check, settings, Filipino, pause, dark mode and narrow layout.');
  } finally {
    client?.close();
    popupClient?.close();
    browserClient?.close();
    child.kill();
    server.close();
    await delay(300);
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
