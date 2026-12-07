// Fetches NSE prices and news and writes prices.txt and news.json.
// Run by GitHub Actions on trading days.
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

export function parseSAList(html) {
  const out = [];
  const seen = new Set();
  for (const m of html.matchAll(/s:"nase\/([A-Z0-9-]+)",n:"([^"]*)"/g)) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    out.push({ t: m[1], name: m[2] });
  }
  return out;
}

export function parseQuote(html) {
  const txt = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');
  const m = txt.match(/Currency is [A-Z]{3}\s*([\d,]+(?:\.\d+)?)\s*([+-]?[\d,]*\.?\d+)\s*\(\s*([+-]?[\d.,]+)%\s*\)/);
  if (!m) return null;
  return { price: num(m[1]), chg: num(m[2]) };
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

async function pool(items, n, fn) {
  const res = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const k = i++;
        res[k] = await fn(items[k]);
      }
    })
  );
  return res;
}

async function main() {
  let failed = false;
  try {
    let html = '';
    let rows = [];
    try {
      const list = parseSAList(await get('https://stockanalysis.com/list/nairobi-stock-exchange/'));
      console.log('SA list:', list.length);
      let firstErr = '';
      let sample = '';
      const quotes = await pool(list, 5, async (s) => {
        try {
          const h = await get('https://stockanalysis.com/quote/nase/' + s.t + '/');
          const q = parseQuote(h);
          if (!q) {
            if (!sample) {
              const k = h.indexOf('Currency is');
              sample = s.t + ': ' + (k < 0 ? 'no "Currency is" text, length ' + h.length : h.slice(k, k + 300).replace(/\s+/g, ' '));
            }
            return null;
          }
          return { t: s.t, name: s.name, vol: '', price: q.price, chg: q.chg };
        } catch (e) {
          if (!firstErr) firstErr = s.t + ': ' + e.message + ' ' + (e.cause && (e.cause.code || e.cause.message));
          return null;
        }
      });
      rows = quotes.filter(Boolean);
      console.log('SA quotes read:', rows.length, 'of', list.length);
      if (firstErr) console.log('First error:', firstErr);
      if (sample) console.log('Sample:', sample);
    } catch (e) {
      console.error('StockAnalysis failed:', e.message, e.cause && (e.cause.code || e.cause.message));
    }
    if (rows.length < 30) {
      html = await get('https://afx.kwayisi.org/nse/');
      rows = parsePrices(html);
    }
    if (rows.length < 30) throw new Error('Only ' + rows.length + ' price rows found. The website layout may have changed.');
    fs.writeFileSync('prices.txt', toLines(rows, html ? parseNasi(html) : 0));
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
