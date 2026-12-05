(() => {
  if (globalThis.__scamShieldContentLoaded) return;
  globalThis.__scamShieldContentLoaded = true;

  const MAX_TEXT = 24000;
  const DEBOUNCE = 700;
  const ICON_SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M9.5 12l1.8 1.8L15 10"/></svg>';
  const ICON_ALERT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 16H3L12 3z"/><path d="M12 9v4"/><path d="M12 16.5h.01"/></svg>';

  const CSS = `
    :host{all:initial}
    .card{
      --ink:#183B36;--muted:#50645F;--line:#D8E4E0;--surface:#FFFFFF;
      --teal:#165E55;--btn:#165E55;--btn-ink:#FFFFFF;
      --danger:#9C252B;--danger-bg:#FBEAEA;--amber:#854900;--amber-bg:#FBF1DF;
      box-sizing:border-box;width:min(340px,calc(100vw - 28px));
      background:var(--surface);color:var(--ink);
      border:1px solid var(--line);border-radius:12px;padding:12px 14px 14px;
      box-shadow:0 10px 30px rgba(24,59,54,.18),0 2px 6px rgba(24,59,54,.10);
      font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
      font-size:13px;line-height:1.45;animation:ss-in .22s ease-out;
    }
    .card[data-level="high"]{border-left:3px solid var(--danger)}
    .card[data-level="caution"]{border-left:3px solid var(--amber)}
    .head{display:flex;align-items:center;gap:8px;margin-bottom:7px}
    .mark{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;flex:none;background:var(--amber-bg);color:var(--amber)}
    .card[data-level="high"] .mark{background:var(--danger-bg);color:var(--danger)}
    .mark svg{width:16px;height:16px}
    .brand{font-size:11.5px;font-weight:650;letter-spacing:.02em;text-transform:uppercase;color:var(--muted)}
    .close{margin-left:auto;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--muted);font:inherit;font-size:19px;line-height:1;cursor:pointer}
    .close:hover{background:rgba(80,100,95,.12);color:var(--ink)}
    .title{margin:0 0 2px;font-size:15px;font-weight:650;letter-spacing:-.01em;color:var(--ink)}
    .desc{margin:0 0 8px;font-size:13px;color:var(--muted)}
    .action{margin:0 0 10px;font-size:13px;font-weight:550;color:var(--ink)}
    .foot{display:flex;align-items:center;gap:8px}
    .foot button{font:inherit;font-size:13px;font-weight:600;cursor:pointer;border-radius:8px;min-height:40px;padding:8px 12px}
    .details-btn{border:1px solid transparent;background:transparent;color:var(--teal);padding-left:0}
    .details-btn:hover{text-decoration:underline}
    .dismiss-btn{margin-left:auto;border:1px solid var(--btn);background:var(--btn);color:var(--btn-ink)}
    .dismiss-btn:hover{filter:brightness(1.06)}
    .findings{margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}
    .findings[hidden]{display:none}
    .findings ul{margin:0;padding-left:16px}
    .findings li{margin:4px 0;font-size:12.5px;color:var(--muted)}
    button:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
    @media (prefers-contrast:more){.card{border-width:2px}.close,.details-btn{outline-offset:2px}}
    @keyframes ss-in{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
    @media (prefers-color-scheme:dark){
      .card{--ink:#EAF4F0;--muted:#A6BEB6;--line:#2A423C;--surface:#162824;--teal:#7FD3C5;--btn:#1F6F63;--btn-ink:#FFFFFF;--danger:#F0A7AA;--danger-bg:#3A2224;--amber:#F0C079;--amber-bg:#342913;box-shadow:0 10px 30px rgba(0,0,0,.45)}
    }
    @media (prefers-reduced-motion:reduce){.card{animation:none}}
    @media (forced-colors:active){.card{border:1px solid CanvasText}.dismiss-btn{border:1px solid ButtonText}}
  `;

  let result = null;
  let lastUrl = '';
  let notified = false;
  let dismissed = false;
  let host = null;
  let timer = null;
  let lastLevel = '';
  let protectionOn = true;

  function removeHost() {
    if (host) {
      host.remove();
      host = null;
    }
  }

  function resetForNavigation() {
    lastUrl = location.href;
    notified = false;
    dismissed = false;
    lastLevel = '';
    removeHost();
  }

  function collectSignals() {
    const fields = [...document.querySelectorAll('input[type=password]')];
    const cross = fields.some(field => {
      try {
        return field.form && new URL(field.form.getAttribute('action') || location.href, location.href).origin !== location.origin;
      } catch {
        return false;
      }
    });
    const text = (document.body?.innerText || '').slice(0, MAX_TEXT);
    return { password: fields.length > 0, cross, text };
  }

  function dismissWarning() {
    dismissed = true;
    removeHost();
  }

  function showWarning(r) {
    const high = r.level === 'high';
    host = document.createElement('div');
    host.style.cssText = 'all:initial;position:fixed;top:14px;right:14px;z-index:2147483647;';
    const shadow = host.attachShadow({ mode: 'open' });
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      shadow.adoptedStyleSheets = [sheet];
    } catch {
      const style = document.createElement('style');
      style.textContent = CSS;
      shadow.append(style);
    }

    const card = document.createElement('section');
    card.className = 'card';
    card.dataset.level = r.level;
    card.setAttribute('role', 'alert');

    const head = document.createElement('div');
    head.className = 'head';
    const mark = document.createElement('span');
    mark.className = 'mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.innerHTML = high ? ICON_ALERT : ICON_SHIELD;
    const brand = document.createElement('span');
    brand.className = 'brand';
    brand.textContent = 'ScamShield';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'close';
    close.setAttribute('aria-label', 'Dismiss warning');
    close.textContent = '×';
    head.append(mark, brand, close);

    const title = document.createElement('h2');
    title.className = 'title';
    title.textContent = high ? 'Potential scam' : 'Be careful';
    const desc = document.createElement('p');
    desc.className = 'desc';
    desc.textContent = high ? 'This page shows several signs of a scam.' : 'Some details on this page look unusual.';
    const action = document.createElement('p');
    action.className = 'action';
    action.textContent = high
      ? 'Do not enter passwords, codes or payment details. Verify the website independently.'
      : 'Verify the website before sharing personal information.';

    const foot = document.createElement('div');
    foot.className = 'foot';
    const detailsBtn = document.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className = 'details-btn';
    detailsBtn.setAttribute('aria-expanded', 'false');
    detailsBtn.textContent = 'View details';
    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.className = 'dismiss-btn';
    dismissBtn.textContent = 'Dismiss';
    foot.append(detailsBtn, dismissBtn);

    const findings = document.createElement('div');
    findings.className = 'findings';
    findings.hidden = true;
    const list = document.createElement('ul');
    for (const finding of r.findings || []) {
      const item = document.createElement('li');
      item.textContent = finding.en || finding.id;
      list.append(item);
    }
    findings.append(list);

    close.addEventListener('click', dismissWarning);
    dismissBtn.addEventListener('click', dismissWarning);
    detailsBtn.addEventListener('click', () => {
      const open = findings.hidden;
      findings.hidden = !open;
      detailsBtn.setAttribute('aria-expanded', String(open));
      detailsBtn.textContent = open ? 'Hide details' : 'View details';
    });

    card.append(head, title, desc, action, foot, findings);
    shadow.append(card);
    document.documentElement.append(host);
  }

  function scan() {
    if (lastUrl !== location.href) resetForNavigation();
    result = Shield.scan(location.href, collectSignals());
    if (!result) return null;

    const high = result.level === 'high';
    if (lastLevel !== result.level) {
      if (high && lastLevel === 'caution') {
        dismissed = false;
      }
      removeHost();
      lastLevel = result.level;
      if (protectionOn) {
        chrome.runtime.sendMessage({ type: 'risk', level: result.level, notify: high && !notified }).catch(() => {});
      }
    }
    if (high && protectionOn) notified = true;

    if (!protectionOn || result.level === 'low') {
      removeHost();
      return result;
    }
    if (dismissed || (host && host.isConnected)) return result;
    showWarning(result);
    return result;
  }

  function schedule() {
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      scan();
    }, DEBOUNCE);
  }

  chrome.storage.local.get({ protection: true })
    .then(prefs => {
      protectionOn = prefs.protection !== false;
      if (protectionOn) scan();
      else removeHost();
    })
    .catch(() => scan());

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.protection) return;
    protectionOn = changes.protection.newValue !== false;
    if (protectionOn) {
      lastLevel = '';
      scan();
    }
    else removeHost();
  });

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['action', 'type']
  });
  window.addEventListener('popstate', schedule);
  setInterval(() => {
    if (lastUrl !== location.href) schedule();
  }, 1500);

  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (message.type === 'getRisk') {
      scan();
      reply({ url: location.href, result });
    }
  });
})();
