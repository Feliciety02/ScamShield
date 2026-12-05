const $ = id => document.getElementById(id);

const ICONS = {
  checking: '<svg class="spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a9 9 0 1 0 9 9"/></svg>',
  low: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M9.5 12l1.8 1.8L15 10"/></svg>',
  caution: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 16H3L12 3z"/><path d="M12 9v4"/><path d="M12 16.5h.01"/></svg>',
  high: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2L8.2 3z"/><path d="M12 8v5"/><path d="M12 16.5h.01"/></svg>',
  unknown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>',
  paused: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 9v6"/><path d="M14 9v6"/></svg>'
};

const copy = {
  en: {
    protectionOn: 'Protection on',
    protectionOff: 'Protection paused',
    checkingTitle: 'Checking this page…',
    checkingText: 'Looking for common scam warning signs.',
    lowTitle: 'No major warning signs',
    lowText: 'We didn’t spot common scam patterns on this page.',
    lowAction: 'Only share personal information if you trust this site.',
    cautionTitle: 'Be careful',
    cautionText: 'Some details on this page look unusual.',
    cautionAction: 'Verify the website before entering personal details.',
    highTitle: 'Potential scam',
    highText: 'This page shows several signs of a scam.',
    highAction: 'Do not enter passwords, codes or payment details.',
    unknownTitle: 'Page not checked',
    unknownText: 'ScamShield can’t scan this type of page.',
    unknownAction: 'Try opening or refreshing a regular website.',
    partialTitle: 'Limited check',
    partialText: 'Only this website’s address could be checked.',
    partialAction: 'Refresh the page, then scan again. Verify the site before sharing information.',
    partialCoverage: 'Page content could not be read. Refresh the page for a fuller check.',
    pausedTitle: 'Protection paused',
    pausedText: 'Automatic scanning is turned off.',
    pausedAction: 'Turn protection back on in Settings.',
    details: 'View details',
    noFindings: 'No specific warning signs were found. This is not proof of safety.',
    partialNote: 'Limited check: some page details could not be read.',
    refresh: 'Scan again',
    messageTitle: 'Check a message or link',
    messageLabel: 'Paste a suspicious message or link',
    check: 'Check message',
    settingsTitle: 'Settings',
    protectionLabel: 'Automatic protection',
    notificationLabel: 'Desktop alerts',
    languageLabel: 'Language',
    privacy: 'Your data stays on this device.',
    disclaimer: 'No warning is a guarantee of safety. Keep browser protection enabled.',
    empty: 'No major warning signs found. This is not proof of safety.',
    enter: 'Enter a message or link first.',
    saveError: 'Could not save settings.'
  },
  fil: {
    protectionOn: 'Aktibo ang proteksyon',
    protectionOff: 'Naka-pause ang proteksyon',
    checkingTitle: 'Sinusuri ang pahina…',
    checkingText: 'Hinahanap ang karaniwang palatandaan ng scam.',
    lowTitle: 'Walang malaking babala',
    lowText: 'Walang nakitang karaniwang pattern ng scam sa pahinang ito.',
    lowAction: 'Magbahagi lang ng personal na impormasyon kung pinagkakatiwalaan mo ang site.',
    cautionTitle: 'Mag-ingat',
    cautionText: 'May kakaibang detalye sa pahinang ito.',
    cautionAction: 'Tiyakin ang website bago maglagay ng personal na detalye.',
    highTitle: 'Posibleng scam',
    highText: 'Maraming palatandaan ng scam sa pahinang ito.',
    highAction: 'Huwag maglagay ng password, code o detalye ng bayad.',
    unknownTitle: 'Hindi nasuri ang pahina',
    unknownText: 'Hindi masuri ng ScamShield ang ganitong uri ng pahina.',
    unknownAction: 'Subukang buksan o i-refresh ang karaniwang website.',
    partialTitle: 'Limitadong pagsusuri',
    partialText: 'Address lang ng website na ito ang nasuri.',
    partialAction: 'I-refresh ang pahina, saka suriin muli. Tiyakin ang site bago magbahagi ng impormasyon.',
    partialCoverage: 'Hindi nabasa ang laman ng pahina. I-refresh para sa mas kumpletong pagsusuri.',
    pausedTitle: 'Naka-pause ang proteksyon',
    pausedText: 'Nakapatay ang awtomatikong pag-scan.',
    pausedAction: 'I-on muli ang proteksyon sa Mga setting.',
    details: 'Tingnan ang detalye',
    noFindings: 'Walang partikular na babalang nakita. Hindi ito patunay ng kaligtasan.',
    partialNote: 'Limitadong pagsusuri: hindi mabasa ang ilang detalye ng pahina.',
    refresh: 'Suriin muli',
    messageTitle: 'Suriin ang mensahe o link',
    messageLabel: 'I-paste ang kahina-hinalang mensahe o link',
    check: 'Suriin ang mensahe',
    settingsTitle: 'Mga setting',
    protectionLabel: 'Awtomatikong proteksyon',
    notificationLabel: 'Mga alerto sa desktop',
    languageLabel: 'Wika',
    privacy: 'Nananatili sa device ang iyong data.',
    disclaimer: 'Hindi garantiya ng kaligtasan ang kawalan ng babala. Panatilihing aktibo ang proteksyon.',
    empty: 'Walang malaking babalang nakita. Hindi ito patunay ng kaligtasan.',
    enter: 'Maglagay muna ng mensahe o link.',
    saveError: 'Hindi na-save ang setting.'
  }
};

let pageResult = null;
let pageState = 'checking';
let pagePartial = false;
let msgResult = null;
let msgError = false;
let protectionOn = true;
let scanRequest = 0;

const lang = () => ($('lang').value === 'fil' ? 'fil' : 'en');
const t = () => copy[lang()];

function heroContent() {
  const c = t();
  if (pageState === 'paused') return { state: 'paused', title: c.pausedTitle, text: c.pausedText, action: c.pausedAction, icon: ICONS.paused };
  if (pageState === 'unknown') return { state: 'unknown', title: c.unknownTitle, text: c.unknownText, action: c.unknownAction, icon: ICONS.unknown };
  if (pageState === 'checking') return { state: 'checking', title: c.checkingTitle, text: c.checkingText, action: '', icon: ICONS.checking };
  if (pageState === 'partial') return { state: 'unknown', title: c.partialTitle, text: c.partialText, action: c.partialAction, icon: ICONS.unknown };
  const level = pageResult?.level || 'low';
  if (level === 'high') return { state: 'high', title: c.highTitle, text: c.highText, action: c.highAction, icon: ICONS.high };
  if (level === 'caution') return { state: 'caution', title: c.cautionTitle, text: c.cautionText, action: c.cautionAction, icon: ICONS.caution };
  return { state: 'low', title: c.lowTitle, text: c.lowText, action: c.lowAction, icon: ICONS.low };
}

function renderFindings() {
  const c = t();
  const details = $('details');
  const box = $('findings');
  box.replaceChildren();
  $('detailsSummary').textContent = c.details;

  if (pageState === 'checking' || pageState === 'unknown' || pageState === 'paused') {
    details.hidden = true;
    details.open = false;
    return;
  }

  details.hidden = false;
  const findings = (pageResult && pageResult.findings) || [];

  if (findings.length) {
    const list = document.createElement('ul');
    list.className = 'finding-list';
    for (const finding of findings) {
      const item = document.createElement('li');
      item.textContent = finding[lang()] || finding.en || finding.id;
      list.append(item);
    }
    box.append(list);
  } else {
    const empty = document.createElement('p');
    empty.className = 'finding-empty';
    empty.textContent = c.noFindings;
    box.append(empty);
  }

  if (pagePartial) {
    const note = document.createElement('p');
    note.className = 'finding-note';
    note.textContent = c.partialNote;
    box.append(note);
  }
}

function renderHero() {
  const info = heroContent();
  $('hero').dataset.state = info.state;
  $('heroTitle').textContent = info.title;
  $('heroText').textContent = info.text;
  $('heroAction').textContent = info.action || '';
  $('heroCoverage').hidden = !pagePartial || pageState === 'partial';
  $('heroCoverage').textContent = pagePartial ? t().partialCoverage : '';
  $('heroIcon').innerHTML = info.icon;
  renderFindings();
}

function renderProtection() {
  const c = t();
  $('protectionPill').dataset.state = protectionOn ? 'on' : 'paused';
  $('protectionText').textContent = protectionOn ? c.protectionOn : c.protectionOff;
  $('protection').checked = protectionOn;
}

function renderMini(el, r) {
  const c = t();
  el.replaceChildren();
  if (!r) {
    el.dataset.state = '';
    return;
  }
  const level = r.level || 'low';
  el.dataset.state = level;

  const head = document.createElement('p');
  head.className = 'mini-head';
  head.textContent = level === 'high' ? c.highTitle : level === 'caution' ? c.cautionTitle : c.lowTitle;

  const advice = document.createElement('p');
  advice.className = 'mini-advice';
  advice.textContent = level === 'high' ? c.highAction : level === 'caution' ? c.cautionAction : c.lowAction;

  el.append(head, advice);

  if (r.findings && r.findings.length) {
    const list = document.createElement('ul');
    list.className = 'mini-list';
    for (const finding of r.findings) {
      const item = document.createElement('li');
      item.textContent = finding[lang()] || finding.en || finding.id;
      list.append(item);
    }
    el.append(list);
  } else {
    const empty = document.createElement('p');
    empty.className = 'mini-advice';
    empty.textContent = c.empty;
    el.append(empty);
  }
}

function applyLanguage() {
  const c = t();
  document.documentElement.lang = lang();
  $('refreshLabel').textContent = c.refresh;
  $('messageTitle').textContent = c.messageTitle;
  $('messageLabel').textContent = c.messageLabel;
  $('checkLabel').textContent = c.check;
  $('settingsTitle').textContent = c.settingsTitle;
  $('protectionLabel').textContent = c.protectionLabel;
  $('notificationLabel').textContent = c.notificationLabel;
  $('languageLabel').textContent = c.languageLabel;
  $('privacy').textContent = c.privacy;
  $('disclaimer').textContent = c.disclaimer;
  $('detailsSummary').textContent = c.details;
  renderProtection();
  renderHero();
  if (msgError) {
    const out = $('messageResult');
    out.replaceChildren();
    out.dataset.state = '';
    out.textContent = c.enter;
  } else if (msgResult) {
    renderMini($('messageResult'), msgResult);
  }
}

function sendWithTimeout(tabId, message, ms) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) { settled = true; reject(new Error('timeout')); }
    }, ms);
    chrome.tabs.sendMessage(tabId, message).then(
      value => { if (!settled) { settled = true; clearTimeout(timer); resolve(value); } },
      error => { if (!settled) { settled = true; clearTimeout(timer); reject(error); } }
    );
  });
}

async function activeTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab || null;
  } catch {
    return null;
  }
}

async function askContent(tabId) {
  try {
    return await sendWithTimeout(tabId, { type: 'getRisk' }, 1400);
  } catch {
    return null;
  }
}

async function injectContent(tabId) {
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['engine.js', 'content.js'] });
    return true;
  } catch {
    return false;
  }
}

async function scanPage() {
  const request = ++scanRequest;
  const refreshBtn = $('refresh');
  refreshBtn.disabled = true;
  pageState = 'checking';
  pageResult = null;
  pagePartial = false;
  renderHero();

  try {
    if (!protectionOn) {
      pageState = 'paused';
      renderHero();
      return;
    }

    const tab = await activeTab();
    if (request !== scanRequest) return;
    if (!tab || !/^https?:/i.test(tab.url || '')) {
      pageState = 'unknown';
      renderHero();
      return;
    }

    let pageRes = await askContent(tab.id);
    if (!pageRes) {
      const injected = await injectContent(tab.id);
      if (injected) pageRes = await askContent(tab.id);
    }

    const currentTab = await activeTab();
    if (request !== scanRequest) return;
    const currentUrl = currentTab?.url;
    const samePage = currentTab?.id === tab.id && currentUrl === tab.url;
    const resolved = Shield.resolveScan(currentUrl, samePage ? pageRes : null, false);
    if (resolved.state === 'unknown' || resolved.state === 'paused') {
      pageState = resolved.state;
      pageResult = null;
      pagePartial = false;
    } else {
      pageResult = resolved.result;
      pagePartial = !!resolved.partial;
      pageState = pagePartial && pageResult.level === 'low' ? 'partial' : pageResult.level;
    }
    renderHero();
  } catch {
    if (request !== scanRequest) return;
    const tab = await activeTab();
    const resolved = Shield.resolveScan(tab?.url, null, !protectionOn);
    pageResult = resolved.result;
    pagePartial = resolved.partial;
    pageState = resolved.state === 'scanned' ? (pageResult.level === 'low' ? 'partial' : pageResult.level) : resolved.state;
    renderHero();
  } finally {
    if (request === scanRequest) refreshBtn.disabled = false;
  }
}

function setPanel(panelId, open) {
  $(panelId).hidden = !open;
  if (panelId === 'messagePanel') {
    $('messageToggle').setAttribute('aria-expanded', String(open));
    if (open) $('message').focus();
  } else {
    $('settingsToggle').setAttribute('aria-expanded', String(open));
    $('settingsIconBtn').setAttribute('aria-expanded', String(open));
  }
}

function togglePanel(panelId) {
  const willOpen = $(panelId).hidden;
  if (willOpen) {
    if (panelId === 'messagePanel') setPanel('settingsPanel', false);
    else setPanel('messagePanel', false);
  }
  setPanel(panelId, willOpen);
}

async function save(patch) {
  try {
    await chrome.storage.local.set(patch);
    $('settingsStatus').textContent = '';
  } catch {
    $('settingsStatus').textContent = t().saveError;
  }
}

$('refresh').addEventListener('click', scanPage);
$('messageToggle').addEventListener('click', () => togglePanel('messagePanel'));
$('settingsToggle').addEventListener('click', () => togglePanel('settingsPanel'));
$('settingsIconBtn').addEventListener('click', () => togglePanel('settingsPanel'));

$('lang').addEventListener('change', () => {
  applyLanguage();
  save({ lang: lang() });
});

$('notifications').addEventListener('change', () => {
  save({ notifications: $('notifications').checked });
});

$('protection').addEventListener('change', async () => {
  protectionOn = $('protection').checked;
  renderProtection();
  if (!protectionOn) {
    ++scanRequest;
    $('refresh').disabled = false;
    pageState = 'paused';
    pageResult = null;
    pagePartial = false;
    renderHero();
  }
  await save({ protection: protectionOn });
  if (protectionOn) await scanPage();
});

$('check').addEventListener('click', () => {
  const value = $('message').value.trim();
  const out = $('messageResult');
  if (!value) {
    msgResult = null;
    msgError = true;
    out.replaceChildren();
    out.dataset.state = '';
    out.textContent = t().enter;
    $('message').focus();
    return;
  }
  msgError = false;
  msgResult = Shield.scanMessage(value);
  renderMini(out, msgResult);
});

(async () => {
  try {
    const prefs = await chrome.storage.local.get({ lang: 'en', notifications: true, protection: true });
    $('lang').value = prefs.lang === 'fil' ? 'fil' : 'en';
    $('notifications').checked = prefs.notifications !== false;
    protectionOn = prefs.protection !== false;
  } catch {}
  applyLanguage();
  await scanPage();
})();
