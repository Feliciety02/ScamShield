importScripts('engine.js');

const badges = {
  high: ['!', '#9C252B'],
  caution: ['?', '#854900'],
  low: ['', '#165E55']
};

const titles = {
  high: 'ScamShield: potential scam signs',
  caution: 'ScamShield: be careful',
  low: 'ScamShield: no major warning signs'
};

async function isProtected() {
  try {
    const { protection = true } = await chrome.storage.local.get({ protection: true });
    return protection !== false;
  } catch {
    return true;
  }
}

async function paint(tabId, result, paused = false) {
  if (tabId == null) return;
  if (paused) {
    await chrome.action.setBadgeText({ tabId, text: '' });
    await chrome.action.setTitle({ tabId, title: 'ScamShield: protection paused' });
    return;
  }
  if (!result) {
    await chrome.action.setBadgeText({ tabId, text: '' });
    await chrome.action.setTitle({ tabId, title: 'ScamShield: page not checked' });
    return;
  }
  const level = badges[result.level] ? result.level : 'low';
  const [text, color] = badges[level];
  await chrome.action.setBadgeText({ tabId, text });
  await chrome.action.setBadgeBackgroundColor({ tabId, color });
  await chrome.action.setTitle({ tabId, title: titles[level] });
}

async function onNavigate(details) {
  if (details.frameId !== 0) return;
  const paused = !(await isProtected());
  if (paused) {
    await paint(details.tabId, null, true);
    return;
  }
  await paint(details.tabId, Shield.scan(details.url));
}

chrome.webNavigation.onCommitted.addListener(details => {
  onNavigate(details).catch(() => {});
});

chrome.webNavigation.onHistoryStateUpdated.addListener(details => {
  onNavigate(details).catch(() => {});
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type !== 'risk' || !sender.tab || sender.frameId !== 0 || sender.url !== sender.tab.url) return;
  if (!['high', 'caution', 'low'].includes(message.level)) return;

  (async () => {
    if (!(await isProtected())) return;
    await paint(sender.tab.id, { level: message.level });
    if (message.notify && message.level === 'high') {
      const { notifications = true } = await chrome.storage.local.get({ notifications: true });
      if (notifications) {
        await chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icon.png',
          title: 'ScamShield — Potential scam',
          message: 'Suspicious signs on the current page. Verify the website before sharing information.'
        });
      }
    }
  })().catch(() => {});
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.protection) return;
  const paused = changes.protection.newValue === false;
  chrome.tabs.query({}, tabs => {
    for (const tab of tabs) {
      if (tab.id == null) continue;
      const result = paused ? null : (tab.url ? Shield.scan(tab.url) : null);
      paint(tab.id, result, paused).catch(() => {});
    }
  });
});
