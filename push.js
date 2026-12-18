// push.js: "Phone alerts" card in Settings. Lets a signed-in user turn on notifications for this phone.
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, deleteDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

var LS = localStorage, app = null, auth = null, db = null, busy = false, note = '';
var DEF = { divs: true, summary: true, news: true, movers: 5 }, prefs = null, prefsUid = null;
var KINDS = [['divs', 'Dividend reminders'], ['summary', 'Daily summary'], ['news', 'Corporate action news']];
var STEPS = [0, 3, 5, 10];
try { app = getApp(); auth = getAuth(app); db = getFirestore(app); } catch (e) { app = null; }

function supported() { return !!(app && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window); }
function user() { return auth && auth.currentUser; }
function key() { var u = user(); return u ? 'nse_push_' + u.uid : null; }
function isOn() { var k = key(); return !!(k && LS.getItem(k) && Notification.permission === 'granted'); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function getPrefs() {
  var u = user();
  if (!u) return DEF;
  if (prefsUid !== u.uid) {
    prefsUid = u.uid; prefs = null;
    try { prefs = JSON.parse(LS.getItem('nse_push_prefs_' + u.uid) || 'null'); } catch (e) { prefs = null; }
    // fetch the saved choices once per page load
    getDoc(doc(db, 'users', u.uid, 'push', 'prefs')).then(function (s) {
      if (s.exists()) { prefs = Object.assign({}, DEF, s.data()); LS.setItem('nse_push_prefs_' + u.uid, JSON.stringify(prefs)); refresh(); }
    }).catch(function () {});
  }
  return Object.assign({}, DEF, prefs || {});
}
async function savePrefs(p) {
  prefs = p; LS.setItem('nse_push_prefs_' + user().uid, JSON.stringify(p)); refresh();
  try { await withTimeout(setDoc(doc(db, 'users', user().uid, 'push', 'prefs'), p), 15000); }
  catch (e) { note = 'Could not save your choice online. Check your connection.'; refresh(); }
}
function refresh() { if (window.render) window.render(); }
function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]); }

function card() {
  if (!supported() || !user()) return '';
  var on = isOn(), blocked = Notification.permission === 'denied', txt, btn;
  if (busy) { txt = 'Working...'; btn = ''; }
  else if (on) {
    txt = 'On for this phone. You get a notification when a price alert is reached, even when the app is closed. Prices are checked every 10 to 15 minutes while the market is open.';
    var P = getPrefs();
    txt += ' Choose what else you want to hear about:';
    btn = "<div class='row'><span>Price alerts</span><span class='mute'>Always on</span></div>" +
      KINDS.map(function (k) { return "<div class='row'><span>" + k[1] + "</span><button class='ghost' data-pp='" + k[0] + "'>" + (P[k[0]] === false ? 'Off' : 'On') + "</button></div>"; }).join('') +
      "<div class='row'><span>Big movers</span><button class='ghost' data-pp='movers'>" + (P.movers > 0 ? P.movers + '% or more' : 'Off') + "</button></div>" +
      "<button class='ghost' id='push-off' style='width:100%;margin-top:10px'>Turn off on this phone</button>";
  } else if (blocked) {
    txt = 'Notifications are blocked for this site. Allow them in your browser settings (tap the lock icon next to the address), then come back and try again.';
    btn = '';
  } else {
    txt = 'Get a notification on this phone when one of your price alerts is reached, even when the app is closed.';
    btn = "<button class='btn' id='push-on' style='width:100%'>Turn on alerts on this phone</button>";
  }
  return "<div class='card'><b>Phone alerts</b><div class='mute' style='font-size:12px;margin:4px 0 10px'>" + esc(txt) + "</div>" +
    (note ? "<div class='mute' style='font-size:12px;margin:0 0 10px'>" + esc(note) + "</div>" : '') + btn + "</div>";
}

async function messaging() {
  var mod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js");
  return { mod: mod, m: mod.getMessaging(app) };
}
async function getTok() {
  var cfg = await (await fetch('push-config.json?t=' + Date.now())).json();
  if (!cfg || !cfg.vapidKey) throw new Error('nokey');
  var reg = await navigator.serviceWorker.ready;
  var mm = await messaging();
  return mm.mod.getToken(mm.m, { vapidKey: cfg.vapidKey, serviceWorkerRegistration: reg });
}
function devRef(token) { return doc(db, 'users', user().uid, 'devices', token); }

async function enable() {
  if (busy) return;
  busy = true; note = ''; refresh();
  try {
    var perm = await Notification.requestPermission();
    if (perm !== 'granted') { note = perm === 'denied' ? 'Notifications were blocked.' : 'Permission was not given.'; return; }
    var token = await getTok();
    if (!token) throw new Error('notoken');
    await withTimeout(setDoc(devRef(token), { token: token, at: Date.now(), ua: String(navigator.userAgent).slice(0, 120) }), 15000);
    LS.setItem(key(), token);
    note = 'Alerts are on. Run the workflow with "test" ticked to send a test notification.';
  } catch (e) {
    note = e && e.message === 'nokey' ? 'Alerts are not set up yet (missing push-config.json).' :
      e && e.message === 'timeout' ? 'No internet connection. Try again.' :
      'Could not turn on alerts (' + ((e && (e.code || e.message)) || 'unknown') + ').';
  } finally { busy = false; refresh(); }
}

async function removeDevice() {
  var k = key(), token = k && LS.getItem(k);
  if (!token) return;
  try { await withTimeout(deleteDoc(devRef(token)), 5000); } catch (e) {}
  try { var mm = await messaging(); await mm.mod.deleteToken(mm.m); } catch (e) {}
  LS.removeItem(k);
}
async function disable() {
  if (busy) return;
  busy = true; note = ''; refresh();
  try { await removeDevice(); note = 'Alerts are off for this phone.'; }
  finally { busy = false; refresh(); }
}

// Tokens can change. Quietly keep the saved one fresh.
async function keepFresh() {
  try {
    if (!supported() || !user() || !isOn()) return;
    var old = LS.getItem(key()), token = await getTok();
    if (token && token !== old) {
      await setDoc(devRef(token), { token: token, at: Date.now(), ua: String(navigator.userAgent).slice(0, 120) });
      LS.setItem(key(), token);
      try { await deleteDoc(devRef(old)); } catch (e) {}
    }
  } catch (e) {}
}

if (app) {
  var prev = window.st;
  window.st = function () {
    var h = prev ? prev() : '', c = card();
    if (!c) return h;
    var i = h.indexOf('<h1>Settings</h1>');
    return i < 0 ? c + h : h.slice(0, i) + c + h.slice(i);
  };
  // Before signing out, remove this phone so it stops getting this account's alerts.
  document.addEventListener('click', async function (e) {
    var b = e.target && e.target.closest && e.target.closest('#cl-out');
    if (!b || b._pushDone || !isOn()) return;
    e.stopImmediatePropagation(); e.preventDefault();
    try { await removeDevice(); } catch (x) {}
    b._pushDone = true; b.click();
  }, true);
  document.addEventListener('click', function (e) {
    var pp = e.target && e.target.closest && e.target.closest('[data-pp]');
    if (pp && user()) {
      var k = pp.getAttribute('data-pp'), P = getPrefs();
      if (k === 'movers') P.movers = STEPS[(STEPS.indexOf(P.movers) + 1) % STEPS.length];
      else P[k] = P[k] === false;
      savePrefs(P); return;
    }
    var t = e.target && e.target.closest && e.target.closest('#push-on,#push-off');
    if (!t) return;
    if (t.id === 'push-on') enable(); else disable();
  });
  setTimeout(keepFresh, 6000);
}
