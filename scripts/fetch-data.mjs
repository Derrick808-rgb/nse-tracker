// Fetches NSE prices and news and writes prices.txt, prices.json and news.json.
// Tries several price sources in order. Run by GitHub Actions on trading days.
import fs from 'node:fs';
import https from 'node:https';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const MIN_ROWS = 20;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const why = (e) => e.message + ' ' + ((e.cause && (e.cause.code || e.cause.message)) || '');
async function get(url, ms = 15000) {
  const r = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'text/html,application/xml,*/*' },
    signal: AbortSignal.timeout(ms),
  });
  if (!r.ok) throw new Error(url + ' returned ' + r.status);
  return r.text();
}
// Forgiving fetch for sites that send odd headers (used for nse.co.ke)
function getLoose(url, ms = 15000, depth = 0) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      { headers: { 'user-agent': UA, accept: 'text/html,*/*' }, insecureHTTPParser: true, timeout: ms },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && depth < 3) {
          res.resume();
          return resolve(getLoose(new URL(res.headers.location, url).href, ms, depth + 1));
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(url + ' returned ' + res.statusCode));
        }
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (c) => (body += c));
        res.on('end', () => resolve(body));
      }
    );
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
  });
}
const strip = (s) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").trim();
const num = (s) => parseFloat(String(s).replace(/,/g, '').replace('+', ''));
const commas = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const BUILTIN_STOCKS = {
  ABSA: 'ABSA Bank Kenya Plc',
  GLD: 'ABSA NewGold ETF',
  ALP: 'Africa Logistics Properties Industrial I-REIT',
  AMAC: 'Africa Mega Agricorp Plc',
  BAMB: 'Bamburi Cement Ltd',
  BKG: 'BK Group Plc',
  BOC: 'BOC Kenya Plc',
  BRIT: 'Britam Holdings Plc',
  BAT: 'British American Tobacco Kenya Plc',
  CGEN: 'Car and General (K) Ltd',
  CARB: 'Carbacid Investments Plc',
  CTUM: 'Centum Investment Company Plc',
  CIC: 'CIC Insurance Group Ltd',
  COOP: 'Co-operative Bank of Kenya Ltd',
  CRWN: 'Crown Paints Kenya Plc',
  DNTE: 'Dangote Petroleum Refinery & Petrochemicals GDR',
  DCON: 'Deacons (East Africa) Plc',
  DTK: 'Diamond Trust Bank Kenya Ltd',
  EGAD: 'Eaagads Ltd',
  EABL: 'East African Breweries Ltd',
  CABL: 'East African Cables Plc',
  PORT: 'East African Portland Cement Ltd',
  EQTY: 'Equity Group Holdings Plc',
  EVRD: 'Eveready East Africa Ltd',
  XPRS: 'Express Kenya Plc',
  FMLY: 'Family Bank Limited',
  FTGH: 'Flame Tree Group Holdings Ltd',
  HFCB: 'HFCB Group Plc',
  HAFR: 'Home Afrika Ltd',
  HBE: 'Homeboyz Entertainment Plc',
  IMH: 'I & M Holdings Plc',
  JUB: 'Jubilee Holdings Ltd',
  KUKZ: 'Kakuzi Plc',
  KAPC: 'Kapchorua Tea Kenya Plc',
  KCB: 'KCB Group Plc',
  KQ: 'Kenya Airways Plc',
  KEGN: 'Kenya Electricity Generating Company Plc',
  KPC: 'Kenya Pipeline Company Plc',
  'KPLC-P4': 'Kenya Power and Lighting Co. Plc 4% Preferential',
  'KPLC-P7': 'Kenya Power and Lighting Co. Plc 7% Preferential',
  KPLC: 'Kenya Power and Lighting Company Plc',
  KNRE: 'Kenya Re-Insurance Corporation Ltd',
  KURV: 'Kurwitu Ventures Ltd',
  LAPR: 'LAPTrust Imara Income-REIT',
  LBTY: 'Liberty Kenya Holdings Ltd',
  LIMT: 'Limuru Tea Plc',
  LKL: 'Longhorn Publishers Plc',
  NBV: 'Nairobi Business Ventures Ltd',
  NSE: 'Nairobi Securities Exchange Plc',
  NMG: 'Nation Media Group Plc',
  NCBA: 'NCBA Group Plc',
  OCH: 'Olympia Capital Holdings Ltd',
  QMRT: 'Quick Mart Plc',
  SCOM: 'Safaricom Plc',
  SMER: 'Sameer Africa Plc',
  SLAM: 'Sanlam Allianz Holdings (Kenya) Plc',
  SASN: 'Sasini Plc',
  SMWF: 'Satrix MSCI World Feeder ETF',
  SKL: 'Shri Krishana Overseas Plc',
  SBIC: 'Stanbic Holdings Plc',
  SCBK: 'Standard Chartered Bank Kenya Ltd',
  SGL: 'Standard Group Plc',
  TOTL: 'TotalEnergies Marketing Kenya Plc',
  TPSE: 'TPS Eastern Africa (Serena) Ltd',
  TCL: 'Trans-Century Plc',
  TRFC: 'Two Rivers International Finance & Innovation Center',
  UCHM: 'Uchumi Supermarket Plc',
  UMME: 'Umeme Ltd',
  UNGA: 'Unga Group Ltd',
  WTK: 'Williamson Tea Kenya Plc',
  SCAN: 'WPP ScanGroup Plc',
  WSAB: 'WSA Banking Index ETF',
};

// The one list of companies is tickers.json. The built-in list above is only a backup.
const STOCKS = (() => {
  try {
    const list = JSON.parse(fs.readFileSync('tickers.json', 'utf8'));
    const o = {};
    list.forEach((x) => { if (x && x.t && x.name) o[x.t] = x.name; });
    if (Object.keys(o).length >= 40) return o;
  } catch (e) { /* use the built-in list */ }
  return BUILTIN_STOCKS;
})();

export function parsePrices(html) {
  const out = [];
  for (const m of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => strip(c[1]));
    if (cells.length < 5) continue;
    const t = cells[0];
    if (!/^[A-Z0-9-]{2,8}$/.test(t)) continue;
    const price = num(cells[3]);
    if (!(price > 0)) continue;
    const chg = num(cells[4]);
    const vol = num(cells[2]);
    out.push({ t, name: cells[1], vol: isNaN(vol) ? '' : String(vol).replace(/\B(?=(\d{3})+(?!\d))/g, ','), price, chg: isNaN(chg) ? null : chg });
  }
  return out;
}

export function parseMy(html) {
  const p = html.match(/id=["']?rtPrice2["']?>\s*([\d,]+(?:\.\d+)?)\s*</);
  if (!p) return null;
  const price = num(p[1]);
  if (!(price > 0)) return null;
  const v = html.match(/id=["']?rtPrev["']?>\s*([\d,]+(?:\.\d+)?)\s*</);
  const prev = v ? num(v[1]) : NaN;
  return { price, chg: isNaN(prev) ? null : Math.round((price - prev) * 100) / 100 };
}

export function parseNasi(html) {
  const txt = strip(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' '));
  const m = txt.match(/NASI[^0-9]{0,120}?(\d{2,4}(?:\.\d{1,2})?)/);
  return m ? parseFloat(m[1]) : 0;
}

export function parseMd(md) {
  const out = [];
  for (const line of md.split('\n')) {
    const m = line.match(/^\|\[([A-Z0-9-]{2,8})\]\([^)]*\)\s*\|\[([^\]]*)\]\([^)]*\)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|/);
    if (!m) continue;
    const price = num(m[4]);
    if (!(price > 0)) continue;
    const chg = num(m[5]);
    out.push({ t: m[1], name: m[2], vol: m[3].trim(), price, chg: isNaN(chg) ? null : chg });
  }
  return out;
}

// The same prices as prices.txt, in a form the app and scripts can read directly.
export function toJson(rows, nasi) {
  const stocks = {};
  for (const r of rows) {
    const v = parseFloat(String(r.vol).replace(/,/g, ''));
    stocks[r.t] = { name: r.name, price: r.price, chg: r.chg === null ? null : r.chg, vol: isNaN(v) ? null : v };
  }
  return { asof: new Date().toISOString(), nasi: nasi || 0, stocks };
}

export function toLines(rows, nasi) {
  const L = ['# Updated ' + new Date().toISOString()];
  if (nasi) L.push('|NASI Index |Year-to-Date |Market Cap. |', '| --- | --- | --- |', '|' + nasi + ' |');
  L.push('|Ticker |Name |Volume |Price |Change |', '| --- | --- | --- | --- | --- |');
  for (const r of rows) {
    const u = 'https://afx.kwayisi.org/nse/' + r.t.toLowerCase() + '.html';
    const c = r.chg === null ? '' : (r.chg >= 0 ? '+' : '') + r.chg;
    L.push('|[' + r.t + '](' + u + ' "' + r.name + '") |[' + r.name + '](' + u + ') |' + r.vol + ' |' + r.price.toFixed(2) + ' |' + c + ' |');
  }
  return L.join('\n') + '\n';
}

// ---------- tagging and the saved-news archive ----------
const NOISY_TICKERS = ['NSE']; // appears in many headlines (including India's NSE), so never match on the ticker alone
const STOPWORDS = ['equity', 'standard', 'national', 'kenya', 'africa', 'east', 'group', 'bank', 'company', 'limited', 'holdings', 'centum'];
export function nameKeys(name) {
  const base = String(name || '').replace(/\b(plc|ltd|limited|holdings?|company|ordinary|shares?|co\.?)\b/ig, '').replace(/\s+/g, ' ').trim();
  const keys = base.length >= 4 ? [base.toLowerCase()] : [];
  const first = base.split(' ')[0] || '';
  if (first.length >= 6 && STOPWORDS.indexOf(first.toLowerCase()) < 0) keys.push(first.toLowerCase());
  return keys;
}
const TOPICS = [
  ['ca', /\b(rights? (issue|offer)|bonus issue|takeover|take-over|acquisition|acquires?|acquired|merger|delist(ing|ed)?|suspen(d|ded|sion)|profit warning|buy-?back|tender offer|(share|stock) split|capital rais(e|ing)|private placement|offer for sale|scheme of arrangement|AGM|EGM|general meeting|special dividend)\b/i],
  ['dv', /\b(dividends?|payout|book closure|interim|final dividend)\b/i],
  ['rs', /\b(profit|earnings|results|revenue|loss|half-year|full-year|net income|turnover)\b/i],
  ['ipo', /\b(IPO|initial public offering|listing|listed|cross-listing)\b/i],
  ['mk', /\b(NASI|NSE 20|all share index|market cap|trading volume|bourse)\b/i],
  ['pol', /\b(levy|levies|tax|finance bill|CMA|regulat\w*|CBK|interest rate|T-bill|treasury bond)\b/i],
];
export function tagItem(title, names) {
  const k = [], g = [], lower = String(title).toLowerCase();
  Object.keys(names || {}).forEach((t) => {
    const byTicker = t.length >= 3 && NOISY_TICKERS.indexOf(t) < 0 && new RegExp('\\b' + t + '\\b').test(title);
    if (byTicker || nameKeys(names[t]).some((x) => lower.indexOf(x) > -1)) k.push(t);
  });
  TOPICS.forEach(([code, re]) => { if (re.test(title)) g.push(code); });
  return { k, g };
}
// the same story is often listed with a different publisher suffix, so compare titles without it
export function archiveKey(title) {
  return String(title).toLowerCase().replace(/\s+-\s+[^-]{2,40}$/, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
// add new items to an existing list (newest first), skipping ones already saved
export function mergeArchive(existing, items) {
  const seen = new Set(existing.map((x) => archiveKey(x.t)));
  const add = [];
  for (const it of items) {
    const key = archiveKey(it.title);
    if (seen.has(key)) continue;
    seen.add(key);
    add.push({ u: it.url, t: it.title, d: it.publish_date, ts: it.ts || 0, s: it.src || '', k: it.k || [], g: it.g || [] });
  }
  // newest first: by date, then by publish time within the day, then by the order they were saved
  const list = existing.concat(add).map((x, i) => [x, i]).sort((a, b) => (a[0].d < b[0].d ? 1 : a[0].d > b[0].d ? -1 : (b[0].ts || 0) - (a[0].ts || 0) || a[1] - b[1])).map((x) => x[0]);
  return { list, added: add.length };
}
const RELEVANT = /\b(NSE|Nairobi Securities Exchange|shares?|stocks?|equities|bourse|dividends?|IPO|REIT)\b/i;

export function parseRss(xml, label) {
  const items = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const pick = (tag) => {
      const x = m[1].match(new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)</' + tag + '>'));
      return x ? strip(x[1].replace('<![CDATA[', '').replace(']]>', '')).replace(/&quot;/g, '"') : '';
    };
    const title = pick('title'), url = pick('link'), d = new Date(pick('pubDate'));
    if (title && url && !isNaN(d)) items.push({ url, title, publish_date: new Date(d.getTime() + 3 * 3600000).toISOString().slice(0, 10), excerpts: [], ts: d.getTime(), src: pick('source') || label || '' }); // Kenya date (UTC+3)
  }
  return items;
}

// ---------- PRICE SOURCES (each returns { rows, nasi }) ----------

// Source 1: TradingView public scanner (one request, JSON)
async function fromTradingView() {
  const r = await fetch('https://scanner.tradingview.com/kenya/scan', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'user-agent': UA,
      origin: 'https://www.tradingview.com',
      referer: 'https://www.tradingview.com/',
    },
    body: JSON.stringify({
      columns: ['name', 'close', 'change_abs', 'volume'],
      range: [0, 300],
    }),
    signal: AbortSignal.timeout(15000),
  });
  console.log('TradingView HTTP status:', r.status);
  if (!r.ok) throw new Error('TradingView returned ' + r.status);
  const j = await r.json();
  const data = j.data || [];
  const rows = [];
  for (const item of data) {
    const [name, close, chg, vol] = item.d;
    const t = String(name).toUpperCase();
    if (!STOCKS[t]) continue;
    if (!(close > 0)) continue;
    rows.push({
      t,
      name: STOCKS[t],
      vol: vol > 0 ? commas(vol) : '',
      price: close,
      chg: typeof chg === 'number' ? Math.round(chg * 100) / 100 : null,
    });
  }
  console.log('TradingView returned', data.length, 'symbols, matched', rows.length);
  if (!rows.length && data.length) console.log('TradingView sample names:', data.slice(0, 5).map((x) => x.d[0]).join(', '));
  const order = Object.keys(STOCKS);
  rows.sort((a, b) => order.indexOf(a.t) - order.indexOf(b.t));
  return { rows, nasi: 0 };
}

// NASI index from the official NSE website (two pages, forgiving fetch)
async function getNasi() {
  const pages = ['https://www.nse.co.ke/', 'https://www.nse.co.ke/dataservices/market-statistics/'];
  for (const url of pages) {
    try {
      const html = await getLoose(url, 15000);
      const txt = strip(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')).replace(/\s+/g, ' ');
      const date = txt.match(/Statistics\s+As\s+of\s+([0-9A-Za-z-]+)/i);
      const m = txt.match(/(?:N\.A\.S\.I|NSE ALL SHARE INDEX)\s*(\d{2,4}\.\d{2})/i);
      console.log('NASI', url, '->', m ? m[1] : 'not found', '| stats date:', date ? date[1] : '?', '| page bytes:', html.length);
      if (m) {
        const v = parseFloat(m[1]);
        if (v > 100 && v < 600) return v;
      }
    } catch (e) {
      console.log('NASI', url, 'failed:', why(e));
    }
  }
  return 0;
}

// Source 2: myStocks, one page per stock (gives up after 3 failures in a row)
async function fromMyStocks() {
  const rows = [];
  let streak = 0;
  const deadline = Date.now() + 3 * 60 * 1000;
  for (const [t, name] of Object.entries(STOCKS)) {
    if (Date.now() > deadline || streak >= 3) { console.log('Stopping myStocks early'); break; }
    try {
      await sleep(1200);
      const q = parseMy(await get('https://live.mystocks.co.ke/stock=' + t, 8000));
      streak = 0;
      if (q) rows.push({ t, name, vol: '', price: q.price, chg: q.chg });
    } catch (e) {
      streak++;
      console.log('myStocks', t, why(e));
    }
  }
  let nasi = 0;
  if (rows.length >= MIN_ROWS) {
    try { const q = parseMy(await get('https://live.mystocks.co.ke/stock=%5ENASI', 8000)); if (q) nasi = q.price; } catch (e) {}
  }
  return { rows, nasi };
}

// Source 3: afx.kwayisi.org
async function fromAfx() {
  const html = await get('https://afx.kwayisi.org/nse/', 12000);
  return { rows: parsePrices(html), nasi: parseNasi(html) };
}

// Source 4: reader proxy for afx
async function fromProxy() {
  const md = await get('https://r.jina.ai/https://afx.kwayisi.org/nse/', 45000);
  return { rows: parseMd(md), nasi: parseNasi(md) };
}

// Last resort for one ticker: Mansa Markets (end-of-day price)
async function fromMansa(t) {
  const html = await get('https://www.mansamarkets.com/kenya/' + t.toLowerCase(), 10000);
  const txt = strip(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')).replace(/\s+/g, ' ');
  const p = txt.match(/KSh\s*([\d,]+(?:\.\d+)?)\s*[▼▲]/);
  if (!p) return null;
  const price = num(p[1]);
  if (!(price > 0)) return null;
  const c = txt.match(/([-−+]?\d+(?:\.\d+)?)\s*KSh today/);
  const chg = c ? num(c[1].replace('−', '-')) : NaN;
  return { t, vol: '', price, chg: isNaN(chg) ? null : chg };
}

// If everything fails: log which sites GitHub can even reach
async function probe() {
  const urls = [
    'https://www.nse.co.ke/dataservices/market-statistics/',
    'https://www.nse.co.ke/',
    'https://www.african-markets.com/en/stock-markets/nse/listed-companies',
    'https://query1.finance.yahoo.com/v8/finance/chart/SCOM.NR',
    'https://www.mystocks.co.ke/',
    'https://afx.kwayisi.org/',
  ];
  await Promise.all(urls.map(async (u) => {
    try {
      const r = await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(12000) });
      const body = await r.text();
      console.log('PROBE', u, '->', r.status, body.length + ' bytes |', body.replace(/\s+/g, ' ').slice(0, 120));
    } catch (e) {
      console.log('PROBE', u, '-> FAILED', why(e));
    }
  }));
}

// The first source can miss some tickers (for example new listings).
// Fill only the missing ones, and keep the first source's prices as they are.
async function fillMissing(rows) {
  const have = new Set(rows.map((r) => r.t));
  let missing = Object.keys(STOCKS).filter((t) => !have.has(t));
  if (!missing.length) return rows;
  console.log('Missing from first source:', missing.join(', '));
  const add = (r, label) => {
    if (r && !have.has(r.t) && STOCKS[r.t]) {
      rows.push({ ...r, name: STOCKS[r.t] });
      have.add(r.t);
      console.log(label, 'filled', r.t, r.price);
    }
  };

  // 1) afx (may be blocked from GitHub)
  try {
    const out = await fromAfx();
    out.rows.forEach((r) => add(r, 'afx'));
  } catch (e) {
    console.log('afx fill failed:', why(e));
  }
  missing = missing.filter((t) => !have.has(t));

  // 2) myStocks, one page per missing ticker (stops after 3 failures in a row)
  let streak = 0;
  for (const t of missing) {
    if (streak >= 3) { console.log('Stopping myStocks fill early'); break; }
    try {
      await sleep(1000);
      const q = parseMy(await get('https://live.mystocks.co.ke/stock=' + t, 8000));
      streak = 0;
      if (q) add({ t, vol: '', price: q.price, chg: q.chg }, 'myStocks');
      else console.log('myStocks', t, 'no price on page');
    } catch (e) {
      streak++;
      console.log('myStocks', t, why(e));
    }
  }
  missing = missing.filter((t) => !have.has(t));

  // 3) Mansa Markets, Dangote only
  if (missing.includes('DNTE')) {
    try {
      const q = await fromMansa('DNTE');
      if (q) add(q, 'Mansa');
      else console.log('Mansa DNTE: no price found');
    } catch (e) {
      console.log('Mansa DNTE failed:', why(e));
    }
  }
  missing = missing.filter((t) => !have.has(t));
  if (missing.length) console.log('Still missing:', missing.join(', '));

  const order = Object.keys(STOCKS);
  rows.sort((a, b) => order.indexOf(a.t) - order.indexOf(b.t));
  return rows;
}

async function main() {
  let failed = false;
  try {
    let rows = [];
    let nasi = 0;
    const sources = [
      ['TradingView', fromTradingView],
      ['myStocks', fromMyStocks],
      ['afx', fromAfx],
      ['proxy', fromProxy],
    ];
    for (const [label, fn] of sources) {
      if (rows.length >= MIN_ROWS) break;
      try {
        const out = await fn();
        rows = out.rows;
        nasi = out.nasi || 0;
        console.log(label, 'rows:', rows.length);
      } catch (e) {
        console.log(label, 'failed:', why(e));
      }
    }
    if (rows.length >= MIN_ROWS && !nasi) nasi = await getNasi();
    if (rows.length >= MIN_ROWS) rows = await fillMissing(rows);
    if (rows.length < MIN_ROWS) {
      await probe();
      throw new Error('Only ' + rows.length + ' price rows found.');
    }
    const next = toLines(rows, nasi);
    let same = false;
    try {
      const body = (t) => t.split('\n').slice(1).join('\n'); // ignore the "# Updated" time line
      same = body(fs.readFileSync('prices.txt', 'utf8')) === body(next);
    } catch (e) { /* no old file yet */ }
    if (same) console.log('Prices unchanged, keeping the old file so no new commit is made');
    else { fs.writeFileSync('prices.txt', next); console.log('Prices written:', rows.length, 'NASI:', nasi); }
    // prices.json: same data, written when it changes (or does not exist yet)
    const nj = toJson(rows, nasi);
    const core = (o) => JSON.stringify({ nasi: o.nasi, stocks: o.stocks });
    let sameJson = false;
    try { sameJson = core(JSON.parse(fs.readFileSync('prices.json', 'utf8'))) === core(nj); } catch (e) { /* no old file yet */ }
    if (!sameJson) { fs.writeFileSync('prices.json', JSON.stringify(nj) + '\n'); console.log('prices.json written'); }
  } catch (e) {
    console.error('PRICES FAILED:', why(e));
    failed = true;
  }
  try {
    // strict = only keep stories about shares or listed companies (used for searches limited to one general news site)
    const G = (q, strict) => ({ url: 'https://news.google.com/rss/search?q=' + q + '+when:14d&hl=en-KE&gl=KE&ceid=KE:en', label: strict ? q.split('site:')[1].split('+')[0] : '', direct: !!strict });
    const feeds = [
      G('Nairobi+Securities+Exchange'),
      G('NSE+Kenya+dividend+OR+profit+OR+results'),
      G('NSE+rights+issue+OR+bonus+issue+OR+takeover+OR+delisting+OR+suspension+Kenya'),
      G('Capital+Markets+Authority+Kenya'),
      G('Kenya+IPO+OR+REIT+OR+%22unit+trust%22'),
      // kenyanwallstreet.com blocks direct requests from GitHub (403), so its stories are collected through Google News
      G('site:kenyanwallstreet.com+NSE+OR+shares+OR+dividend+OR+stocks', true),
      G('site:businessdailyafrica.com+NSE+OR+shares+OR+dividend+OR+stocks', true),
      G('site:the-star.co.ke+NSE+OR+shares+OR+dividend+OR+stocks', true),
    ];
    const seen = new Set(), all = [];
    for (const f of feeds) {
      await sleep(1500);
      try {
        let xml;
        try { xml = await get(f.url); } catch (e) { await sleep(6000); xml = await get(f.url); }
        let n = 0;
        for (const it of parseRss(xml, f.label)) {
          const tg = tagItem(it.title, STOCKS);
          // a general business feed also carries unrelated stories: keep only the ones about shares or listed companies
          if (f.direct && !(tg.k.length || RELEVANT.test(it.title) || tg.g.indexOf('ca') > -1)) continue;
          if (seen.has(archiveKey(it.title))) continue;
          seen.add(archiveKey(it.title));
          all.push(Object.assign(it, tg)); n++;
        }
        console.log('News feed', f.label || 'Google News', ':', n, 'stories');
      } catch (e) {
        console.error('NEWS FEED FAILED:', f.label || f.url.slice(0, 70), e.message);
      }
    }
    // stories saved by earlier runs (before the archive existed) are added too
    let old = [];
    try { old = (JSON.parse(fs.readFileSync('news.json', 'utf8')).results || []).map((x) => Object.assign({}, x, tagItem(x.title, STOCKS))); } catch (e) { /* none yet */ }
    all.sort((a, b) => (a.publish_date < b.publish_date ? 1 : -1));
    if (all.length >= 5) { fs.writeFileSync('news.json', JSON.stringify({ results: all.slice(0, 40) })); console.log('News written:', all.length); }
    // Keep every story for good, one file per year (news-archive-2026.json), so it can be searched later
    const years = {};
    all.concat(old).forEach((it) => { (years[it.publish_date.slice(0, 4)] = years[it.publish_date.slice(0, 4)] || []).push(it); });
    for (const y of Object.keys(years)) {
      const file = 'news-archive-' + y + '.json';
      let cur = [];
      try { cur = JSON.parse(fs.readFileSync(file, 'utf8')).items || []; } catch (e) { /* new year */ }
      const m = mergeArchive(cur, years[y]);
      if (m.added > 0) {
        fs.writeFileSync(file, JSON.stringify({ items: m.list }) + '\n');
        console.log('Archive', y, ': +' + m.added, '(total', m.list.length + ')');
        if (m.list.length > 9000) console.log('NOTE: archive', y, 'is getting large; time to split it by month');
      }
    }
  } catch (e) {
    console.error('NEWS FAILED:', e.message);
  }
  if (failed) process.exit(1);
}

if (import.meta.url === 'file://' + process.argv[1]) main();
