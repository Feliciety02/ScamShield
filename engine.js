(function (root) {
  const brands = {
    paypal: ['paypal.com'],
    microsoft: ['microsoft.com', 'live.com', 'office.com', 'microsoftonline.com', 'outlook.com', 'azure.com', 'microsoft365.com'],
    google: ['google.com', 'google.co.uk', 'google.de', 'google.fr', 'google.co.jp', 'google.com.au', 'google.ca', 'google.co.in', 'google.com.br', 'google.com.ph'],
    apple: ['apple.com', 'icloud.com'],
    amazon: ['amazon.com', 'amazon.co.uk', 'amazon.de', 'amazon.fr', 'amazon.co.jp', 'amazon.ca', 'amazon.com.au', 'amazon.in', 'amazon.it', 'amazon.es', 'amazon.com.br', 'amazon.com.mx', 'amazon.sg', 'amazon.ae', 'amazon.sa', 'amazon.nl', 'amazon.se', 'amazon.pl', 'amazon.com.tr'],
    netflix: ['netflix.com'],
    stripe: ['stripe.com'],
    coinbase: ['coinbase.com'],
    binance: ['binance.com', 'binance.us'],
    chase: ['chase.com'],
    hsbc: ['hsbc.com', 'hsbc.co.uk', 'hsbc.com.hk', 'hsbc.com.au', 'hsbc.ca', 'hsbc.com.sg', 'hsbc.com.ph'],
    dhl: ['dhl.com', 'dhl.de'],
    fedex: ['fedex.com'],
    whatsapp: ['whatsapp.com'],
    instagram: ['instagram.com'],
    facebook: ['facebook.com', 'fb.com', 'meta.com'],
    github: ['github.com'],
    gcash: ['gcash.com'],
    maya: ['maya.ph', 'paymaya.com'],
    bdo: ['bdo.com.ph'],
    bpi: ['bpi.com.ph'],
    metrobank: ['metrobank.com.ph'],
    landbank: ['landbank.com'],
    unionbank: ['unionbankph.com'],
    shopee: ['shopee.ph', 'shopee.com'],
    lazada: ['lazada.com.ph', 'lazada.com'],
    sss: ['sss.gov.ph'],
    pagibig: ['pagibigfund.gov.ph']
  };

  const rules = {
    http: [10, 'Unencrypted HTTP connection', 'Hindi naka-encrypt ang koneksyon'],
    credentials: [25, 'This page asks for a password over an unencrypted connection', 'Password field sa hindi ligtas na koneksyon'],
    userinfo: [25, 'The web address contains a potentially misleading sign-in pattern', 'May mapanlinlang na bahagi ang URL'],
    ip: [15, 'The website uses a numeric address instead of a name', 'IP address ang gamit sa halip na domain'],
    puny: [12, 'The address uses encoded international characters; check its spelling', 'Suriin ang baybay ng internationalized domain'],
    brand: [35, 'The address resembles a known brand but differs from its listed domains', 'Posibleng panggagaya sa brand: iba ang domain'],
    lure: [12, 'Account verification or reward wording in URL', 'May salitang pang-verify o gantimpala sa URL'],
    urgent: [12, 'Urgent action or pressure wording', 'May pamimilit o agarang aksyon'],
    secret: [25, 'Request to share an OTP, PIN or password', 'May kahilingang ibigay ang OTP, PIN o password'],
    money: [15, 'Advance payment or prize claim wording', 'May paunang bayad o pag-claim ng premyo'],
    cross: [12, 'The password form sends information to a different web address', 'Ibang origin ang tatanggap ng password form'],
    shop: [12, 'Unusually strong discount or payment pressure', 'Malaking diskwento o pamimilit magbayad']
  };

  function result(ids) {
    const findings = [...new Set(ids)].map(id => ({ id, weight: rules[id][0], en: rules[id][1], fil: rules[id][2] }));
    const score = Math.min(100, findings.reduce((a, b) => a + b.weight, 0));
    return { score, level: score >= 45 ? 'high' : score >= 20 ? 'caution' : 'low', findings };
  }

  function textIds(t) {
    t = String(t || '').slice(0, 24000).toLowerCase();
    const r = [];
    if (/act now|within \d+ (minutes|hours)|account (?:will be|is) (?:suspended|locked)|urgent action|immediate action|final notice|verify immediately|agad na|ma-ba-block|masususpinde/.test(t)) r.push('urgent');
    if (/(?:send|share|provide|reply with|ibigay|ipadala|i-send) (?:us |your |ang |iyong )?(?:otp|pin|password|one.time password)/.test(t)) r.push('secret');
    if (/processing fee|release fee|customs fee|claim your prize|advance payment|bayad muna|claim (?:your |ang )?premyo/.test(t)) r.push('money');
    if (/(?:90|95|99)% off|pay now or lose|gift cards only|crypto payments only|bayad agad/.test(t)) r.push('shop');
    return r;
  }

  function scan(url, signals = {}) {
    let u;
    try { u = new URL(url); } catch { return null; }
    if (!['http:', 'https:'].includes(u.protocol)) return null;
    const h = u.hostname.toLowerCase().replace(/\.$/, '');
    const ids = [];
    if (u.protocol === 'http:') ids.push('http');
    if (u.username || u.password) ids.push('userinfo');
    if (/^\d+\.\d+\.\d+\.\d+$|^\[/.test(h)) ids.push('ip');
    if (h.includes('xn--')) ids.push('puny');
    const official = Object.values(brands).some(ds => ds.some(d => h === d || h.endsWith('.' + d)));
    if (!official && Object.keys(brands).some(b => new RegExp('(^|[.-])' + b + '([.-]|$)').test(h) || (b.length >= 5 && h.split('.').some(label => label.startsWith(b) && /verify|login|secure|support|account|payment|update/.test(label.slice(b.length)))))) ids.push('brand');
    if (!official && /verify|account[-_]?update|claim[-_]?reward|secure[-_]?login/i.test(h + u.pathname)) ids.push('lure');
    if (signals.password && u.protocol === 'http:') ids.push('credentials');
    if (signals.cross) ids.push('cross');
    return result([...ids, ...textIds(signals.text)]);
  }

  function scanMessage(t) {
    return result(textIds(t).concat(...(String(t).match(/https?:\/\/[^\s<>"']+/g) || []).slice(0, 20).map(u => scan(u)?.findings.map(f => f.id) || [])));
  }

  // Resolves the best available scan for a tab. The popup can always fall back to
  // the URL-only scan when the content script is not reachable (for example a tab
  // that was open before the extension was installed).
  function resolveScan(url, pageScan, paused) {
    if (paused) return { state: 'paused', result: null, partial: false };
    const base = scan(url);
    if (!base) return { state: 'unknown', result: null, partial: false };
    const pageResult = pageScan?.result;
    if (pageScan?.url === url && pageResult &&
        ['low', 'caution', 'high'].includes(pageResult.level) &&
        Array.isArray(pageResult.findings)) {
      return { state: 'scanned', result: pageResult, partial: false };
    }
    return { state: 'scanned', result: base, partial: true };
  }

  const api = { scan, scanMessage, resolveScan };
  if (typeof module !== 'undefined') module.exports = api;
  root.Shield = api;
})(globalThis);
