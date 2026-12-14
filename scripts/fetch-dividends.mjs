// Builds dividends.json from the myStocks NSE dividend calendar.
// If the page cannot be fetched or looks different, it leaves dividends.json unchanged.
import fs from 'node:fs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const URLS = ['https://live.mystocks.co.ke/m/calendar=NSE', 'https://live.mystocks.co.ke/m/calendar'];
const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
const pad = (n) => String(n).padStart(2, '0');
const iso = (m, d, y) => y + '-' + pad(MON[m]) + '-' + pad(d);
const days = (a, b) => (Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 864e5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const why = (e) => e.message + ' ' + ((e.cause && (e.cause.code || e.cause.message)) || '');

// Dividends the calendar page does not list (added by hand). Each one is skipped once the page has it.
const MANUAL = [
  { t: 'KPC', dps: 0.32, type: 'Final', bc: '2026-11-30', pay: '2027-01-08' },
];
// Payment dates the page does not show yet, keyed by company code and dividend per share.
const PAYS = {
  'KPLC|1.2': '2026-12-31',
  'KEGN|0.75': '2027-01-21',
};

function flatten(html) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ');
}

// Tries each address up to 3 times, with a short wait between rounds.
async function getPage() {
  for (let round = 1; round <= 3; round++) {
    for (const u of URLS) {
      try {
        const r = await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(10000) });
        if (!r.ok) throw new Error(u + ' returned ' + r.status);
        return { url: u, text: flatten(await r.text()) };
      } catch (e) {
        console.log('Dividends: try', round, u, 'failed:', why(e));
      }
    }
    if (round < 3) await sleep(5000);
  }
  return null;
}

// Dates on the page are headings, with the events of that date listed after each one.
const RE = new RegExp(
  '\\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\\d{1,2}) (\\d{4})\\b' +
  '|\\b([A-Z][A-Z0-9-]{1,7}) [^:]{2,90}?: (Book closure|Payment of|Announced a) KES ([\\d.]+) ([A-Za-z ]+?) dividend\\b',
  'g'
);

function parse(text) {
  const recs = new Map();
  let date = '';
  let events = 0;
  for (const m of text.matchAll(RE)) {
    if (m[1]) { date = iso(m[1], m[2], m[3]); continue; }
    if (!date) continue;
    events++;
    const t = m[4], kind = m[5], dps = parseFloat(m[6]), type = m[7].trim();
    const key = t + '|' + dps + '|' + type.toLowerCase();
    const r = recs.get(key) || { t, dps, type: type.charAt(0).toUpperCase() + type.slice(1) };
    if (kind === 'Book closure' && !r.bc) r.bc = date;
    else if (kind === 'Payment of' && !r.pay) r.pay = date;
    recs.set(key, r);
  }
  return { events, recs: [...recs.values()] };
}

function buyBy(bc) {
  const d = new Date(bc + 'T00:00:00Z');
  let n = 3;
  while (n > 0) {
    d.setUTCDate(d.getUTCDate() - 1);
    const w = d.getUTCDay();
    if (w !== 0 && w !== 6) n--;
  }
  return d.toISOString().slice(0, 10);
}

async function main() {
  const page = await getPage();
  if (!page) { console.log('Dividends: could not fetch the page, leaving dividends.json unchanged'); return; }
  const text = page.text;
  console.log('Dividends: fetched', page.url, text.length, 'chars');

  const { events, recs } = parse(text);
  console.log('Dividends: parsed', events, 'events and', recs.length, 'dividends');
  if (events < 15) {
    console.log('Dividends: page looks different from expected, leaving dividends.json unchanged');
    console.log('Dividends sample:', text.slice(0, 400));
    return;
  }

  for (const m of MANUAL) {
    if (!recs.some((r) => r.t === m.t && r.dps === m.dps)) recs.push({ ...m });
  }
  for (const r of recs) {
    const p = PAYS[r.t + '|' + r.dps];
    if (!r.pay && p) r.pay = p;
  }

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' });
  const items = recs
    .filter((r) => r.bc && (r.pay ? r.pay >= today : days(today, r.bc) <= 70))
    .sort((a, b) => ((a.pay || a.bc) < (b.pay || b.bc) ? -1 : 1))
    .map((r) => ({ t: r.t, dps: r.dps, type: r.type, buy: buyBy(r.bc), bc: r.bc, pay: r.pay || '' }));

  const d = new Date(today + 'T00:00:00Z');
  const asof = d.getUTCDate() + ' ' + d.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }) + ' ' + d.getUTCFullYear();
  const out = { asof, items };

  let old = '';
  try { old = fs.readFileSync('dividends.json', 'utf8'); } catch (e) {}
  if (old.trim() === JSON.stringify(out)) { console.log('Dividends: no change'); return; }
  fs.writeFileSync('dividends.json', JSON.stringify(out));
  console.log('Dividends written:', items.length, 'upcoming');
  for (const i of items) console.log('  ', i.t, i.dps, i.type, 'closes', i.bc, 'pays', i.pay || '?');
}

main().catch((e) => console.log('Dividends failed:', e.message));
