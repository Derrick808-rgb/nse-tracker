// cloud.js: sign-in and online saving for NSE Tracker
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCU82XwYVAxmzopC2pQRjqw6yToSSiIFRQ",
  authDomain: "nse-tracker-b1186.firebaseapp.com",
  projectId: "nse-tracker-b1186",
  storageBucket: "nse-tracker-b1186.firebasestorage.app",
  messagingSenderId: "206374222229",
  appId: "1:206374222229:web:ba47b676d953ab05071e9c"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
let db;
try { db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch (e) { db = getFirestore(app); }

const LS = localStorage;
const KEYS = ['trades','divs','alerts','watch','goal','seenDiv','rate','dtax','tr','taxY','del'];
const ID_KEYS = ['trades','divs','alerts'];
const q = function (s) { return document.querySelector(s); };
const esc2 = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
let user = null, authReady = false, ready = false, syncing = false, skipped = false, status = '', timer = null, lastJson = '';
const _save = window.save, _st = window.st, _pf = window.pf;

function pack() { var o = {}; KEYS.forEach(function (k) { if (window.S[k] !== undefined) o[k] = window.S[k]; }); return o; }
function ref() { return doc(db, 'users', user.uid, 'data', 'main'); }
function hhmm() { return new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }); }
function note(t) { status = t; var e = q('#cl-status'); if (e) e.textContent = t; }
function say(t, ok) { var e = q('#cl-err'); if (e) { e.textContent = t; e.style.color = ok ? 'var(--up)' : 'var(--down)'; } }

// Deleted items are remembered ("tombstones") so a sync cannot bring them back.
var tomb = {}, prevIds = {};
function normDel(d) {
  var o = {}, cut = Date.now() - 180 * 86400000;
  ID_KEYS.forEach(function (k) {
    o[k] = {};
    var src = (d && d[k]) || {};
    Object.keys(src).forEach(function (id) { if (src[id] > cut) o[k][id] = src[id]; });
  });
  return o;
}
function idsOf(S) {
  var o = {};
  ID_KEYS.forEach(function (k) { o[k] = {}; (S[k] || []).forEach(function (x) { o[k][x.id] = 1; }); });
  return o;
}
function resetTrack() { tomb = normDel(window.S.del); window.S.del = tomb; prevIds = idsOf(window.S); }
function track() {
  var S = window.S, now = Date.now(), cur = idsOf(S);
  tomb = normDel(Object.assign({}, S.del, tomb));
  ID_KEYS.forEach(function (k) {
    Object.keys(prevIds[k] || {}).forEach(function (id) { if (!cur[k][id]) tomb[k][id] = now; });
    Object.keys(cur[k]).forEach(function (id) { delete tomb[k][id]; });
  });
  S.del = tomb;
  prevIds = cur;
}

function merge(a, b) {
  var o = Object.assign({}, b), del = normDel(b.del), ad = normDel(a.del);
  ID_KEYS.forEach(function (k) {
    Object.keys(ad[k]).forEach(function (id) { del[k][id] = Math.max(del[k][id] || 0, ad[k][id]); });
  });
  ID_KEYS.forEach(function (k) {
    var m = {};
    (b[k] || []).forEach(function (x) { m[x.id] = x; });
    (a[k] || []).forEach(function (x) { if (!m[x.id]) m[x.id] = x; });
    o[k] = Object.keys(m).filter(function (i) { return !del[k][i]; }).map(function (i) { return m[i]; });
  });
  o.del = del;
  o.watch = Array.from(new Set((b.watch || []).concat(a.watch || [])));
  o.seenDiv = Array.from(new Set((b.seenDiv || []).concat(a.seenDiv || [])));
  ['goal','rate','dtax','tr','taxY'].forEach(function (k) { if (!(k in o) && k in a) o[k] = a[k]; });
  return o;
}
function apply(d) {
  KEYS.forEach(function (k) { if (k in d) window.S[k] = d[k]; else delete window.S[k]; });
  if (!window.S.trades) window.S.trades = [];
  resetTrack();
  _save();
  lastJson = JSON.stringify(pack());
}
function backupLocal(uid) { try { LS.setItem('nse1_bak_' + uid, JSON.stringify(window.S)); } catch (e) {} }
function clearLocal() { KEYS.forEach(function (k) { delete window.S[k]; }); window.S.trades = []; resetTrack(); _save(); lastJson = ''; }

resetTrack();
window.save = function () { track(); _save(); schedule(); };

function schedule() {
  if (!user) return;
  var j = JSON.stringify(pack());
  if (j === lastJson) return;
  LS.setItem('nse_dirty', '1');
  if (!ready) return;
  note('Saving...');
  clearTimeout(timer);
  timer = setTimeout(push, 1500);
}
async function push() {
  if (!user) return;
  var j = JSON.stringify(pack()), at = Date.now();
  try {
    await setDoc(ref(), { json: j, at: at, v: 1 });
    lastJson = j;
    LS.setItem('nse_cloud_at', String(at));
    LS.setItem('nse_cloud_uid', user.uid);
    if (JSON.stringify(pack()) === j) LS.removeItem('nse_dirty');
    note('Saved to your account at ' + hhmm());
  } catch (e) { note('Not synced yet. It will retry when you are online.'); }
}
async function sync() {
  if (!user || syncing) return;
  syncing = true; ready = false; note('Syncing...');
  var needPush = false;
  try {
    var ds = await getDoc(ref());
    var last = LS.getItem('nse_cloud_uid'), S = window.S;
    var localHas = (S.trades && S.trades.length) || (S.divs && S.divs.length);
    if (!LS.getItem('nse1_before_account')) { var raw = LS.getItem('nse1'); if (raw) LS.setItem('nse1_before_account', raw); }
    if (!ds.exists()) {
      if (last && last !== user.uid) { backupLocal(last); clearLocal(); }
      needPush = true;
    } else {
      var cd = JSON.parse(ds.data().json || '{}');
      if ((!last && localHas) || (last === user.uid && LS.getItem('nse_dirty'))) { apply(merge(pack(), cd)); needPush = true; }
      else { if (last && last !== user.uid) backupLocal(last); apply(cd); }
      LS.setItem('nse_cloud_at', String(ds.data().at || 0));
    }
    LS.setItem('nse_cloud_uid', user.uid);
    ready = true;
    if (needPush) await push(); else note('Synced at ' + hhmm());
    window.render();
  } catch (e) { note('Offline. Using the data saved on this phone.'); }
  syncing = false;
}
async function pull() {
  if (!user || !ready || LS.getItem('nse_dirty')) return;
  try {
    var ds = await getDoc(ref());
    if (ds.exists() && (ds.data().at || 0) > Number(LS.getItem('nse_cloud_at') || 0)) {
      apply(JSON.parse(ds.data().json));
      LS.setItem('nse_cloud_at', String(ds.data().at));
      window.render();
      note('Updated from your account at ' + hhmm());
    }
  } catch (e) {}
}
async function doSignOut() {
  if (!confirm('Sign out? Your data stays safe in your account. This phone will be cleared until you sign in again.')) return;
  clearTimeout(timer);
  if (LS.getItem('nse_dirty')) {
    await Promise.race([push(), new Promise(function (r) { setTimeout(r, 6000); })]);
    if (LS.getItem('nse_dirty')) { window.toast('Connect to the internet first so your latest changes are saved'); return; }
  }
  var uid = user.uid;
  backupLocal(uid); clearLocal();
  LS.removeItem('nse_cloud_uid'); LS.removeItem('nse_cloud_at'); LS.removeItem('nse_dirty');
  ready = false;
  await signOut(auth);
}

var OV = "<div style='max-width:420px;margin:0 auto;padding:28px 18px'><h1 style='margin-top:20px'>NSE Tracker</h1><p class='mute'>Sign in so your trades are saved online and never lost, even if you change or reset your phone.</p><button class='btn' id='cl-g'>Continue with Google</button><p class='mute' style='text-align:center;margin:14px 0'>or use email</p><label>Email</label><input id='cl-e' type='email' autocomplete='email'><label>Password</label><input id='cl-p' type='password' autocomplete='current-password'><div class='err' id='cl-err'></div><div style='display:flex;gap:8px;margin-top:12px'><button class='btn' id='cl-signin' style='flex:1'>Sign in</button><button class='ghost' id='cl-signup' style='flex:1'>Create account</button></div><div style='margin-top:14px;text-align:center'><button class='ghost' id='cl-fp' style='border:0'>Forgot password?</button></div><div style='margin-top:18px;text-align:center'><button class='ghost' id='cl-skip' style='border:0;color:var(--mute)'>Not now, use this phone only</button></div></div>";
function showOv() {
  if (skipped || user) return;
  var o = q('#cl-ov');
  if (!o) { o = document.createElement('div'); o.id = 'cl-ov'; o.style.cssText = 'position:fixed;inset:0;z-index:20;background:var(--bg);color:var(--ink);overflow:auto;padding-top:env(safe-area-inset-top,0px)'; document.body.appendChild(o); }
  o.innerHTML = OV; o.style.display = 'block';
}
function hideOv() { var o = q('#cl-ov'); if (o) o.style.display = 'none'; }
function human(x) {
  var c = x && x.code, m = {
    'auth/invalid-credential': 'Wrong email or password.', 'auth/wrong-password': 'Wrong email or password.', 'auth/user-not-found': 'Wrong email or password.',
    'auth/email-already-in-use': 'That email already has an account. Tap Sign in.', 'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/invalid-email': 'That email address does not look right.', 'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
    'auth/network-request-failed': 'No internet connection.', 'auth/unauthorized-domain': 'This web address is not authorised in Firebase.',
    'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.'
  };
  return m[c] || ('Something went wrong (' + (c || 'unknown') + ').');
}
async function emailAuth(create) {
  var em = q('#cl-e').value.trim(), pw = q('#cl-p').value;
  if (!em || !pw) { say('Type your email and password.'); return; }
  say(create ? 'Creating account...' : 'Signing in...', true);
  try { if (create) await createUserWithEmailAndPassword(auth, em, pw); else await signInWithEmailAndPassword(auth, em, pw); }
  catch (x) { say(human(x)); }
}
function accountCard() {
  if (!authReady) return "<div class='card'><b>Account</b><div class='mute' style='font-size:12px;margin:4px 0'>Checking your account...</div></div>";
  if (user) return "<div class='card'><b>Account</b><div class='mute' style='font-size:12px;margin:4px 0'>Signed in as " + esc2(user.email || 'your Google account') + "</div><div class='mute' style='font-size:12px' id='cl-status'>" + esc2(status) + "</div><div style='display:flex;gap:8px;margin-top:10px'><button class='ghost' id='cl-sync' style='flex:1'>Sync now</button><button class='ghost' id='cl-out' style='flex:1'>Sign out</button></div></div>";
  return "<div class='card'><b>Account</b><div class='mute' style='font-size:12px;margin:4px 0 10px'>Sign in to save your trades online so you do not lose them if your phone is lost or reset.</div><button class='btn' id='cl-open'>Sign in or create account</button></div>";
}
window.st = function () {
  var h = _st();
  if (user) h = h.replace('Everything is saved on this phone only.', 'Everything is saved to your account and on this phone.');
  return accountCard() + h;
};
window.pf = function () {
  var h = _pf();
  if (user) h = h.replace('Your data is saved on this phone only.', 'Your data is saved to your account.');
  return h;
};

document.addEventListener('click', async function (e) {
  var b = e.target.closest('button[id^="cl-"]'); if (!b) return;
  var id = b.id;
  if (id === 'cl-open') { skipped = false; showOv(); return; }
  if (id === 'cl-skip') { skipped = true; hideOv(); return; }
  if (id === 'cl-g') {
    try { await signInWithPopup(auth, new GoogleAuthProvider()); }
    catch (x) {
      if (x.code === 'auth/popup-blocked' || x.code === 'auth/operation-not-supported-in-this-environment') signInWithRedirect(auth, new GoogleAuthProvider());
      else say(human(x));
    }
    return;
  }
  if (id === 'cl-signin') { emailAuth(false); return; }
  if (id === 'cl-signup') { emailAuth(true); return; }
  if (id === 'cl-fp') {
    var em = q('#cl-e').value.trim();
    if (!em) { say('Type your email above first.'); return; }
    try { await sendPasswordResetEmail(auth, em); say('Reset link sent. Check your email and spam folder.', true); }
    catch (x) { say(human(x)); }
    return;
  }
  if (id === 'cl-sync') { await sync(); window.toast('Synced'); return; }
  if (id === 'cl-out') { doSignOut(); return; }
});

onAuthStateChanged(auth, async function (u) {
  user = u; ready = false; authReady = true;
  if (u) { hideOv(); await sync(); } else { showOv(); }
  window.render();
});
setTimeout(function () { if (!authReady) { authReady = true; window.render(); } }, 6000);
window.addEventListener('online', function () { if (user) sync(); });
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') pull(); });
if (!window.T.some(function (x) { return x[0] === 'DANGREF'; })) {
  window.T.push(['DANGREF', 'Dangote Refinery GDR', 'Energy']);
  window.render();
}
var _add = window.add;
window.add = function () {
  return _add() + `<div class='card' style='margin-top:14px'><b>Where to buy</b><div class='mute' style='margin:6px 0'>NSE Tracker only records and tracks your shares. It can't buy or sell for you. Buy in a licensed app, then come back and tap Save trade here.</div><div style='padding:8px 0;border-top:1px solid var(--line)'><b>Hisa</b><div class='mute' style='font-size:13px'>Trade NSE and US stocks from your phone, with fractional shares and M-Pesa.</div></div><div style='padding:8px 0;border-top:1px solid var(--line)'><b>Dosikaa</b><div class='mute' style='font-size:13px'>A capital markets industry app backed by the CMA, NSE, CDSC and licensed brokers. You need a CDS account.</div></div><div class='mute' style='font-size:12px;margin-top:6px'>Find them by searching the name in the Play Store. Fees and sign-up steps are shown inside each app. Before you trust any broker or app, confirm it is licensed on the CMA register at licensees.cma.or.ke. Never share your PIN or password with anyone.</div></div>`;
};
var _add2 = window.add;
window.add = function () {
  var a = "display:block;text-align:center;text-decoration:none;margin-top:8px";
  return _add2() + `<div class='card'><b>Open a trading app</b><div class='mute' style='font-size:12px;margin:4px 0'>These open the Play Store. Check the developer name before you install.</div><a class='btn' style='${a}' href='https://play.google.com/store/search?q=Hisa%20invest&c=apps' target='_blank' rel='noopener'>Open Hisa</a><a class='btn' style='${a}' href='https://play.google.com/store/search?q=Dosikaa&c=apps' target='_blank' rel='noopener'>Open Dosikaa</a></div>`;
};

var _add3 = window.add;
window.add = function () {
  function app(pkg) {
    return "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=" + pkg + ";S.browser_fallback_url=" + encodeURIComponent("https://play.google.com/store/apps/details?id=" + pkg) + ";end";
  }
  return _add3()
    .replace("https://play.google.com/store/search?q=Hisa%20invest&c=apps", app("co.hisa.global"))
    .replace("https://play.google.com/store/search?q=Dosikaa&c=apps", app("ke.co.synergy.dosikaa"))
    .replace("These open the Play Store. Check the developer name before you install.", "Opens the app if it is installed. If not, it takes you to its Play Store page.")
    .replace(/ target='_blank' rel='noopener'/g, "");
};
