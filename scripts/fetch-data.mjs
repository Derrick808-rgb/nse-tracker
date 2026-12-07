// Fetches NSE prices and news and writes prices.txt and news.json.
// Run by GitHub Actions every 15 minutes on trading days.
import fs from 'node:fs';

const UA = 'Mozilla/5.0 (compatible; NSETrackerBot/1.0; personal portfolio tracker)';
async function get(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/xml,*/*' } });
  if (!r.ok) throw new Error(url + ' returned ' + r.status);
  return r.text();
}
const strip = (s) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").trim();
const num = (s) => parseFloat(String(s).replace(/,/g, '').replace('+', ''));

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

export function parseSA(html) {
  const out = [];
  for (const m of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => strip(c[1]));
    const i = cells.findIndex((c) => /^(?=.*[A-Z])[A-Z0-9-]{2,8}$/.test(c));
    if (i < 0 || cells.length < i + 5) continue;
    const price = num(cells[i + 3]);
    if (!(price > 0)) continue;
    const pct = num(cells[i + 4]);
    const chg = isNaN(pct) ? null : Math.round((price - price / (1 + pct / 100)) * 100) / 100;
    out.push({ t: cells[i], name: cells[i + 1], vol: '', price, chg });
  }
  return out;
}

export function parseNasi(html) {
  const txt = strip(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' '));
  const m = txt.match(/NASI[^0-9]{0,120}?(\d{2,4}(?:\.\d{1,2})?)/);
  return m ? parseFloat(m[1]) : 0;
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
    let html = '';
    let rows = [];
    try {
      html = await get('https://stockanalysis.com/list/nairobi-stock-exchange/');
      rows = parseSA(html);
      console.log('SA rows:', rows.length);
      if (rows.length < 30) {
        const k = html.indexOf('SCOM');
        const k2 = html.indexOf('SCOM', k + 10);
        console.log('SCOM #2 at:', k2, 'around:', html.slice(Math.max(0, k2 - 120), k2 + 400).replace(/\s+/g, ' '));
        console.log('price words:', (html.match(/price/gi) || []).length);
        try {
          const y = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/SCOM.NR', { headers: { 'user-agent': UA } });
          console.log('Yahoo status:', y.status, (await y.text()).slice(0, 300));
        } catch (e2) {
          console.log('Yahoo failed:', e2.message, e2.cause && (e2.cause.code || e2.cause.message));
        }
      }
    } catch (e) {
      console.error('StockAnalysis failed:', e.message, e.cause && (e.cause.code || e.cause.message));
    }
    if (rows.length < 30) {
      html = await get('https://afx.kwayisi.org/nse/');
      rows = parsePrices(html);
    }
    if (rows.length < 30) throw new Error('Only ' + rows.length + ' price rows found. The website layout may have changed.');
    fs.writeFileSync('prices.txt', toLines(rows, parseNasi(html)));
    console.log('Prices written:', rows.length);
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
    for (const f of feeds) for (const it of parseRss(await get(f))) if (!seen.has(it.title)) { seen.add(it.title); all.push(it); }
    all.sort((a, b) => (a.publish_date < b.publish_date ? 1 : -1));
    if (all.length >= 5) { fs.writeFileSync('news.json', JSON.stringify({ results: all.slice(0, 40) })); console.log('News written:', all.length); }
  } catch (e) {
    console.error('NEWS FAILED:', e.message);
  }
  if (failed) process.exit(1);
}

if (import.meta.url === 'file://' + process.argv[1]) main();
