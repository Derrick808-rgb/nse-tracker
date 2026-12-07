// Fetches NSE prices and news and writes prices.txt and news.json.
// Prices come from myStocks (end-of-day / delayed). Run by GitHub Actions on trading days.
import fs from 'node:fs';

const UA = 'Mozilla/5.0 (compatible; NSETrackerBot/1.0; personal portfolio tracker)';
const MIN_ROWS = 20;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, ms = 15000) {
  const r = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'text/html,application/xml,*/*' },
    signal: AbortSignal.timeout(ms),
  });
  if (!r.ok) throw new Error(url + ' returned ' + r.status);
  return r.text();
}
const strip = (s) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").trim();
const num = (s) => parseFloat(String(s).replace(/,/g, '').replace('+', ''));

const STOCKS = {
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

function parseRss(xml) {
  const items = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const pick = (tag) => {
      const x = m[1].match(new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)</' + tag + '>'));
      return x ? strip(x[1].replace('<![CDATA[', '').replace(']]>', '')).replace(/&quot;/g, '"') : '';
    };
    const title = pick('title'), url = pick('link'), d = new Date(pick('pubDate'));
    if (title && url && !isNaN(d)) items.push({ url, title, publish_date: d.toISOString().slice(0, 10), excerpts: [] });
  }
  return items;
}

async function main() {
  let failed = false;
  try {
    let rows = [];
    let nasi = 0;
    try {
      const errs = [];
      let sample = '';
      const list = Object.entries(STOCKS);
      const deadline = Date.now() + 6 * 60 * 1000;
      let streak = 0;
      for (const [t, name] of list) {
        if (Date.now() > deadline || streak >= 15) {
          console.log('Stopping myStocks early (too slow or blocked)');
          break;
        }
        let done = false;
        for (let attempt = 0; attempt < 2 && !done; attempt++) {
          try {
            await sleep(attempt === 0 ? 1200 : 4000);
            const h = await get('https://live.mystocks.co.ke/stock=' + t);
            streak = 0;
            done = true;
            const q = parseMy(h);
            if (!q) {
              if (!sample) sample = t + ': price marker not found, length ' + h.length;
            } else {
              rows.push({ t, name, vol: '', price: q.price, chg: q.chg });
            }
          } catch (e) {
            if (attempt === 1) {
              streak++;
              if (errs.length < 6) errs.push(t + ': ' + e.message.replace('https://live.mystocks.co.ke/', '') + ' ' + (e.cause && (e.cause.code || e.cause.message) || ''));
            }
          }
        }
      }
      console.log('myStocks quotes read:', rows.length, 'of', list.length);
      if (errs.length) console.log('Skipped:', errs.join(' | '));
      if (sample) console.log('Sample:', sample);
      if (rows.length >= MIN_ROWS) {
        try {
          await sleep(1200);
          const q = parseMy(await get('https://live.mystocks.co.ke/stock=%5ENASI'));
          if (q) nasi = q.price;
        } catch (e) {
          console.log('NASI skipped:', e.message);
        }
      }
    } catch (e) {
      console.error('myStocks failed:', e.message, e.cause && (e.cause.code || e.cause.message));
    }
    if (rows.length < MIN_ROWS) {
      console.log('Trying afx.kwayisi.org fallback');
      try {
        const html = await get('https://afx.kwayisi.org/nse/');
        rows = parsePrices(html);
        nasi = parseNasi(html);
      } catch (e) {
        console.log('afx direct failed:', e.message);
      }
    }
    if (rows.length < MIN_ROWS) {
      console.log('Trying via reader proxy');
      try {
        const md = await get('https://r.jina.ai/https://afx.kwayisi.org/nse/', 45000);
        rows = parseMd(md);
        nasi = parseNasi(md);
      } catch (e) {
        console.log('proxy failed:', e.message);
      }
    }
    if (rows.length < MIN_ROWS) throw new Error('Only ' + rows.length + ' price rows found.');
    fs.writeFileSync('prices.txt', toLines(rows, nasi));
    console.log('Prices written:', rows.length, 'NASI:', nasi);
  } catch (e) {
    console.error('PRICES FAILED:', e.message, e.cause && (e.cause.code || e.cause.message));
    failed = true;
  }
  try {
    const feeds = [
      'https://news.google.com/rss/search?q=Nairobi+Securities+Exchange+when:14d&hl=en-KE&gl=KE&ceid=KE:en',
      'https://news.google.com/rss/search?q=NSE+Kenya+dividend+OR+profit+OR+results+when:14d&hl=en-KE&gl=KE&ceid=KE:en',
    ];
    const seen = new Set(), all = [];
    for (const f of feeds) {
      await sleep(1500);
      for (const it of parseRss(await get(f))) if (!seen.has(it.title)) { seen.add(it.title); all.push(it); }
    }
    all.sort((a, b) => (a.publish_date < b.publish_date ? 1 : -1));
    if (all.length >= 5) { fs.writeFileSync('news.json', JSON.stringify({ results: all.slice(0, 40) })); console.log('News written:', all.length); }
  } catch (e) {
    console.error('NEWS FAILED:', e.message);
  }
  if (failed) process.exit(1);
}

if (import.meta.url === 'file://' + process.argv[1]) main();
