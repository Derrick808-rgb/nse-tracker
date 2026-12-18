// Sends phone notifications for price alerts. Runs inside the "Update NSE data" workflow.
// Reads prices.txt, looks at every signed-in user's alerts, and sends a push through
// Firebase Cloud Messaging when a price alert has been reached and not yet notified.
import fs from 'fs';
import { pathToFileURL } from 'url';

const APP_URL = 'https://derrick808-rgb.github.io/nse-tracker/';

export function parsePrices(txt) {
  const out = {};
  for (const l of String(txt).split('\n')) {
    if (!l.startsWith('|[')) continue;
    const c = l.split('|');
    if (c.length < 7) continue;
    const a = c[1].indexOf('['), b = c[1].indexOf(']');
    if (a < 0 || b < 0) continue;
    const t = c[1].slice(a + 1, b);
    const p = parseFloat(String(c[4] || '').split('\\').join('').split(',').join('').trim());
    if (p > 0) out[t] = p;
  }
  return out;
}

// Alerts that have been reached, were not marked hit by the app, and were not notified before.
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
  return {
    title: a.t + ' reached your price',
    body: a.t + ' is now KES ' + c.toFixed(2) + ' (you asked to know when it is ' + word + ' ' + a.price + ')',
    tag: 'alert-' + a.id,
    url: APP_URL
  };
}

const DEAD = ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token', 'messaging/invalid-argument'];

async function main() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) { console.log('No FIREBASE_SERVICE_ACCOUNT secret set. Skipping alerts.'); return; }
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  const { getMessaging } = await import('firebase-admin/messaging');
  initializeApp({ credential: cert(JSON.parse(raw)) });
  const db = getFirestore();
  const fcm = getMessaging();

  const devSnap = await db.collectionGroup('devices').get();
  if (devSnap.empty) { console.log('No phones have turned on alerts yet.'); return; }
  const byUser = {};
  devSnap.forEach((d) => {
    const uid = d.ref.parent.parent.id;
    (byUser[uid] = byUser[uid] || []).push(d);
  });

  const test = String(process.env.TEST_PUSH || '') === 'true';
  const prices = parsePrices(fs.readFileSync('prices.txt', 'utf8'));
  console.log('Prices loaded:', Object.keys(prices).length, '| users with phones:', Object.keys(byUser).length);

  async function sendTo(devices, m) {
    let ok = 0;
    for (const d of devices) {
      try {
        await fcm.send({
          token: d.get('token'),
          data: { title: m.title, body: m.body, tag: m.tag, url: m.url },
          webpush: { headers: { Urgency: 'high', TTL: '86400' } }
        });
        ok++;
      } catch (e) {
        console.log('Send failed:', e.code || e.message);
        if (DEAD.includes(e.code)) { await d.ref.delete().catch(() => {}); }
      }
    }
    return ok;
  }

  for (const uid of Object.keys(byUser)) {
    const devices = byUser[uid];
    if (test) {
      const n = await sendTo(devices, { title: 'NSE Tracker', body: 'Push alerts are working on this phone.', tag: 'test', url: APP_URL });
      console.log('Test sent to', n, 'of', devices.length, 'phones');
      continue;
    }
    const main = await db.doc('users/' + uid + '/data/main').get();
    if (!main.exists) continue;
    let j;
    try { j = JSON.parse(main.get('json')); } catch (e) { continue; }
    const alerts = j.alerts || [];
    const stRef = db.doc('users/' + uid + '/push/state');
    const stSnap = await stRef.get();
    let sent = (stSnap.exists && stSnap.get('sent')) || {};
    // forget alerts that no longer exist
    const live = {}; alerts.forEach((a) => { if (sent[a.id]) live[a.id] = sent[a.id]; });
    let changed = Object.keys(live).length !== Object.keys(sent).length;
    sent = live;
    for (const a of dueAlerts(alerts, prices, sent)) {
      const n = await sendTo(devices, messageFor(a, prices[a.t]));
      console.log('Alert', a.t, '-> sent to', n, 'of', devices.length, 'phones');
      if (n > 0) { sent[a.id] = Date.now(); changed = true; }
    }
    if (changed) await stRef.set({ sent, at: Date.now() });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error('send-alerts failed:', e.message); process.exit(1); });
}
