// Sends phone notifications. Runs inside the "Update NSE data" workflow.
// Kinds: price alerts, dividend reminders, daily summary, big movers, corporate action news.
import fs from 'fs';
import crypto from 'crypto';
import { pathToFileURL } from 'url';

const APP_URL = 'https://derrick808-rgb.github.io/nse-tracker/';
const DEFAULT_PREFS = { divs: true, summary: true, news: true, movers: 5 };
const DEAD = ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token', 'messaging/invalid-argument'];

// ---------- reading the data files ----------
const num = (s) => parseFloat(String(s || '').split('\\').join('').split(',').join('').trim());

export function parseMarket(txt) {
  const prices = {}, change = {}, names = {};
  let asof = '';
  for (const l of String(txt).split('\n')) {
    if (l.startsWith('# Updated ')) { asof = l.slice(10).trim(); continue; }
    if (!l.startsWith('|[')) continue;
    const c = l.split('|');
    if (c.length < 7) continue;
    const a = c[1].indexOf('['), b = c[1].indexOf(']');
    if (a < 0 || b < 0) continue;
    const t = c[1].slice(a + 1, b);
    const p = num(c[4]);
    if (!(p > 0)) continue;
    prices[t] = p;
    const g = num(c[5]);
    if (!isNaN(g)) change[t] = g;
    const n1 = c[2].indexOf('['), n2 = c[2].indexOf(']');
    if (n1 >= 0 && n2 > n1) names[t] = c[2].slice(n1 + 1, n2);
  }
  return { prices, change, names, asof };
}
export function parseMarketJson(j) {
  const prices = {}, change = {}, names = {};
  Object.keys((j && j.stocks) || {}).forEach((t) => {
    const x = j.stocks[t];
    if (!x || !(x.price > 0)) return;
    prices[t] = x.price;
    if (x.chg !== null && x.chg !== undefined) change[t] = x.chg;
    if (x.name) names[t] = x.name;
  });
  return { prices, change, names, asof: (j && j.asof) || '' };
}
export const parsePrices = (txt) => parseMarket(txt).prices;

// Kenya time (UTC+3)
export function eat(ms) {
  const d = new Date(ms + 3 * 3600000);
  return { date: d.toISOString().slice(0, 10), mins: d.getUTCHours() * 60 + d.getUTCMinutes(), dow: d.getUTCDay() };
}
export function addDays(date, n) { const d = new Date(date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
// NSE closes at 3:00pm until 3 Jan 2027, 4:00pm from 4 Jan 2027
export function closeMins(date) { return date >= '2027-01-04' ? 960 : 900; }
export function asofDate(asof) { const ms = Date.parse(asof); return isNaN(ms) ? '' : eat(ms).date; }

export function holdingsAsOf(trades, date) {
  const h = {};
  (trades || []).forEach((t) => {
    if (!t || !t.t || (date && t.d && String(t.d).slice(0, 10) > date)) return;
    h[t.t] = (h[t.t] || 0) + (t.s === 'sell' ? -t.q : t.q);
  });
  Object.keys(h).forEach((k) => { if (!(h[k] > 0.0000001)) delete h[k]; });
  return h;
}

const money = (x) => Math.round(x).toLocaleString('en-US');
const dec2 = (x) => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nice = (d) => { const m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; const p = String(d).split('-'); return +p[2] + ' ' + m[+p[1] - 1]; };

// ---------- 1. price alerts ----------
export function dueAlerts(alerts, prices, sent) {
  return (alerts || []).filter((a) => {
    if (!a || a.hit || (sent && sent[a.id])) return false;
    const c = prices[a.t];
    if (!(c > 0) || !(a.price > 0)) return false;
    return a.dir === 'b' ? c <= a.price : c >= a.price;
  });
}
export function messageFor(a, c) {
  const word = a.dir === 'b' ? 'at or below' : 'at or above';
  return { title: a.t + ' reached your price', body: a.t + ' is now KES ' + c.toFixed(2) + ' (you asked to know when it is ' + word + ' ' + a.price + ')', tag: 'alert-' + a.id };
}

// ---------- 2. dividend reminders ----------
export function dividendMsgs(items, trades, watch, dtax, today) {
  const out = [], tomorrow = addDays(today, 1), held = holdingsAsOf(trades), W = watch || [];
  const tax = dtax >= 0 ? dtax : 5;
  (items || []).forEach((d) => {
    if (!d || !d.t) return;
    const mine = held[d.t] > 0 || W.indexOf(d.t) > -1;
    const kind = String(d.type || '').toLowerCase();
    if (mine && d.buy && (d.buy === tomorrow || d.buy === today)) {
      const when = d.buy === today ? 'today' : 'tomorrow';
      out.push({ key: 'x:dvb:' + d.t + ':' + d.type + ':' + d.buy + ':' + when, title: d.t + ': last day to buy is ' + when,
        body: 'Buy by ' + nice(d.buy) + ' to qualify for the KES ' + d.dps + ' ' + kind + ' dividend. Books close ' + (d.bc ? nice(d.bc) : 'soon') + '.' });
    }
    if (d.pay && d.pay === today) {
      const q = (holdingsAsOf(trades, d.bc || d.buy)[d.t]) || 0;
      if (q > 0) {
        const net = q * d.dps * (1 - tax / 100);
        out.push({ key: 'x:dvp:' + d.t + ':' + d.type + ':' + d.pay, title: d.t + ' dividend is paid today',
          body: 'You held ' + q + ' shares: about KES ' + money(net) + ' after ' + tax + '% tax (KES ' + d.dps + ' per share, ' + kind + ').' });
      }
    }
  });
  return out;
}

// ---------- 3. daily summary ----------
export function summaryMsg(trades, market, today) {
  const h = holdingsAsOf(trades);
  let val = 0, day = 0, best = null, worst = null;
  Object.keys(h).forEach((t) => {
    const p = market.prices[t]; if (!(p > 0)) return;
    const g = market.change[t] || 0, prev = p - g;
    val += h[t] * p; day += h[t] * g;
    const pct = prev > 0 ? g / prev * 100 : 0;
    if (!best || pct > best.pct) best = { t, pct };
    if (!worst || pct < worst.pct) worst = { t, pct };
  });
  if (!(val > 0)) return null;
  const prevVal = val - day, pct = prevVal > 0 ? day / prevVal * 100 : 0, sg = (x) => (x >= 0 ? '+' : '-');
  let body = 'Portfolio value KES ' + money(val) + '.';
  if (best && worst && best.t !== worst.t) body += ' Best: ' + best.t + ' ' + sg(best.pct) + Math.abs(best.pct).toFixed(1) + '%. Weakest: ' + worst.t + ' ' + sg(worst.pct) + Math.abs(worst.pct).toFixed(1) + '%.';
  return { key: 'x:sm:' + today, title: 'Today: ' + sg(day) + 'KES ' + money(Math.abs(day)) + ' (' + sg(pct) + Math.abs(pct).toFixed(1) + '%)', body };
}

// ---------- 4. big movers ----------
export function moverMsgs(trades, watch, market, thr, today) {
  const out = [], h = holdingsAsOf(trades), set = {};
  Object.keys(h).forEach((t) => (set[t] = 1)); (watch || []).forEach((t) => (set[t] = 1));
  Object.keys(set).forEach((t) => {
    const p = market.prices[t], g = market.change[t];
    if (!(p > 0) || g === undefined || !(p - g > 0)) return;
    const pct = g / (p - g) * 100;
    if (Math.abs(pct) < thr) return;
    const up = pct > 0;
    let body = t + ' is KES ' + dec2(p) + ' (' + (g >= 0 ? '+' : '-') + dec2(Math.abs(g)) + ').';
    body += h[t] ? ' You hold ' + h[t] + ' shares: ' + (up ? '+' : '-') + 'KES ' + money(Math.abs(h[t] * g)) + ' today.' : ' It is on your watchlist.';
    out.push({ key: 'x:mv:' + today + ':' + t, title: t + ' is ' + (up ? 'up ' : 'down ') + Math.abs(pct).toFixed(1) + '% today', body, pct });
  });
  return out;
}

// ---------- 5. corporate action news ----------
const ACTION = /\b(rights? (issue|offer)|bonus issue|takeover|take-over|acquisition|acquires?|acquired|merger|delist(ing|ed)?|suspen(d|ded|sion)|profit warning|buy-?back|tender offer|(share|stock) split|capital rais(e|ing)|private placement|offer for sale|scheme of arrangement|AGM|EGM|general meeting|special dividend)\b/i;
const NOISY_TICKERS = ['NSE']; // appears in many headlines (including India's NSE), so never match on the ticker alone
const STOP = ['equity', 'standard', 'national', 'kenya', 'africa', 'east', 'group', 'bank', 'company', 'limited', 'holdings', 'centum'];
export function nameKeys(name) {
  const base = String(name || '').replace(/\b(plc|ltd|limited|holdings?|company|ordinary|shares?|co\.?)\b/ig, '').replace(/\s+/g, ' ').trim();
  const keys = base.length >= 4 ? [base.toLowerCase()] : [];
  const first = base.split(' ')[0] || '';
  if (first.length >= 6 && STOP.indexOf(first.toLowerCase()) < 0) keys.push(first.toLowerCase());
  return keys;
}
export function newsMsgs(results, market, tickers, today) {
  const out = [], since = addDays(today, -3), seen = {};
  (results || []).forEach((n) => {
    if (!n || !n.title || !ACTION.test(n.title)) return;
    if (n.publish_date && n.publish_date < since) return;
    const lower = n.title.toLowerCase();
    const hit = tickers.filter((t) => (t.length >= 3 && NOISY_TICKERS.indexOf(t) < 0 && new RegExp('\\b' + t + '\\b').test(n.title)) || nameKeys(market.names[t]).some((k) => lower.indexOf(k) > -1))[0];
    if (!hit) return;
    const key = 'x:nw:' + crypto.createHash('sha1').update(n.title).digest('hex').slice(0, 16);
    if (seen[key]) return; seen[key] = 1;
    out.push({ key, title: hit + ': corporate action news', body: n.title.length > 150 ? n.title.slice(0, 147) + '...' : n.title });
  });
  return out;
}

// ---------- sending ----------
async function main() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) { console.log('No FIREBASE_SERVICE_ACCOUNT secret set. Skipping alerts.'); return; }
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  const { getMessaging } = await import('firebase-admin/messaging');
  initializeApp({ credential: cert(JSON.parse(raw)) });
  const db = getFirestore(), fcm = getMessaging();

  const devSnap = await db.collectionGroup('devices').get();
  if (devSnap.empty) { console.log('No phones have turned on alerts yet.'); return; }
  const byUser = {};
  devSnap.forEach((d) => { const uid = d.ref.parent.parent.id; (byUser[uid] = byUser[uid] || []).push(d); });

  const test = String(process.env.TEST_PUSH || '') === 'true', demo = String(process.env.DEMO_PUSH || '') === 'true';
  let market = null;
  try { const mj = parseMarketJson(JSON.parse(fs.readFileSync('prices.json', 'utf8'))); if (Object.keys(mj.prices).length >= 20) market = mj; } catch (e) { /* use prices.txt */ }
  if (!market) market = parseMarket(fs.readFileSync('prices.txt', 'utf8'));
  const readJson = (f, fb) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return fb; } };
  const divItems = (readJson('dividends.json', {}).items) || [];
  const newsItems = (readJson('news.json', {}).results) || [];
  const now = eat(Date.now()), today = now.date, weekday = now.dow >= 1 && now.dow <= 5, dataToday = asofDate(market.asof) === today;
  console.log('Prices:', Object.keys(market.prices).length, '| users with phones:', Object.keys(byUser).length, '| Kenya time:', today, Math.floor(now.mins / 60) + ':' + String(now.mins % 60).padStart(2, '0'), '| prices from today:', dataToday);

  async function sendTo(devices, m) {
    let ok = 0;
    for (const d of devices) {
      try {
        await fcm.send({ token: d.get('token'), data: { title: m.title, body: m.body, tag: m.tag || m.key || 'nse', url: APP_URL }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } });
        ok++;
      } catch (e) {
        console.log('Send failed:', e.code || e.message);
        if (DEAD.includes(e.code)) await d.ref.delete().catch(() => {});
      }
    }
    return ok;
  }

  for (const uid of Object.keys(byUser)) {
    const devices = byUser[uid];
    if (test) { const n = await sendTo(devices, { title: 'NSE Tracker', body: 'Push alerts are working on this phone.', tag: 'test' }); console.log('Test sent to', n, 'of', devices.length, 'phones'); continue; }
    const main = await db.doc('users/' + uid + '/data/main').get();
    if (!main.exists) continue;
    let j; try { j = JSON.parse(main.get('json')); } catch (e) { continue; }
    const trades = j.trades || [], watch = j.watch || [], alerts = j.alerts || [];
    const pr = await db.doc('users/' + uid + '/push/prefs').get();
    const prefs = Object.assign({}, DEFAULT_PREFS, pr.exists ? pr.data() : {});
    const stRef = db.doc('users/' + uid + '/push/state'), stSnap = await stRef.get();
    const old = (stSnap.exists && stSnap.get('sent')) || {};
    const sent = {}; let changed = false;
    const aliveIds = {}; alerts.forEach((a) => { aliveIds[a.id] = 1; });
    Object.keys(old).forEach((k) => {
      const keep = k.startsWith('x:') ? Date.now() - old[k] < 60 * 86400000 : aliveIds[k];
      if (keep) sent[k] = old[k]; else changed = true;
    });

    const todo = [];
    dueAlerts(alerts, market.prices, sent).forEach((a) => todo.push(Object.assign({ key: String(a.id) }, messageFor(a, market.prices[a.t]))));
    const gate = (ok) => demo || ok;
    if (prefs.divs !== false) dividendMsgs(divItems, trades, watch, j.dtax, today).forEach((m) => todo.push(m));
    const closed = now.mins >= closeMins(today) + 5;
    if (prefs.summary !== false && gate(weekday && closed && dataToday)) { const m = summaryMsg(trades, market, today); if (m) todo.push(m); }
    const thr = demo ? 0.0001 : Number(prefs.movers);
    if (thr > 0 && gate(weekday && now.mins >= 540 && dataToday)) {
      let mv = moverMsgs(trades, watch, market, thr, today);
      if (demo) mv = mv.sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct)).slice(0, 1);
      mv.forEach((m) => todo.push(m));
    }
    if (prefs.news !== false) {
      const set = Object.keys(holdingsAsOf(trades)); watch.forEach((t) => { if (set.indexOf(t) < 0) set.push(t); });
      newsMsgs(newsItems, market, set, demo ? '2000-01-01' : today).slice(0, demo ? 1 : 3).forEach((m) => todo.push(m));
    }

    let count = 0;
    for (const m of todo) {
      if (!demo && sent[m.key]) continue;
      if (count >= 8) break;
      const mm = demo && !/^\d+$/.test(m.key) ? Object.assign({}, m, { title: 'Demo: ' + m.title }) : m;
      const n = await sendTo(devices, mm); count++;
      console.log('Sent', m.key.slice(0, 40), '->', n, 'of', devices.length, 'phones');
      if (n > 0 && !demo) { sent[m.key] = Date.now(); changed = true; }
    }
    if (!todo.length) console.log('Nothing to send for this user.');
    if (changed) await stRef.set({ sent, at: Date.now() });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error('send-alerts failed:', e.message); process.exit(1); });
}
