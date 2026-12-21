// safety.js: safer "Delete all data" and "Restore from a backup file" for NSE Tracker
// Loaded after cloud.js. It takes over those two actions before the old code runs.
(function () {
  var LS = localStorage;
  var $q = function (s) { return document.querySelector(s); };
  function signedIn() { return !!LS.getItem('nse_cloud_uid'); }
  function say(m) { if (window.toast) window.toast(m); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function showSheet(html) {
    $q('#sheetBody').innerHTML = html;
    $q('#sheet').classList.add('show');
  }
  function closeSheet() { $q('#sheet').classList.remove('show'); }
  function safetyCopy(name) { try { LS.setItem(name, JSON.stringify(window.S)); } catch (e) {} }

  // ---------- checks for a backup file ----------
  function isNum(x) { return typeof x === 'number' && isFinite(x); }
  function isCode(x) { return typeof x === 'string' && /^[A-Z0-9]{2,12}$/.test(x); }
  function isDate(x) { return typeof x === 'string' && /^\d{4}-\d{2}-\d{2}/.test(x); }
  function checkBackup(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return 'That file is not a NSE Tracker backup.';
    if (!Array.isArray(o.trades)) return 'That file has no trades list.';
    if (o.trades.length > 5000) return 'That file has too many trades.';
    for (var i = 0; i < o.trades.length; i++) {
      var t = o.trades[i], n = i + 1;
      if (!t || typeof t !== 'object') return 'Trade ' + n + ' is not valid.';
      if (!isNum(t.id)) return 'Trade ' + n + ' has no valid id.';
      if (t.s !== 'buy' && t.s !== 'sell') return 'Trade ' + n + ' must be buy or sell.';
      if (!isCode(t.t)) return 'Trade ' + n + ' has a bad company code.';
      if (!isNum(t.q) || t.q <= 0) return 'Trade ' + n + ' has a bad number of shares.';
      if (!isNum(t.p) || t.p <= 0) return 'Trade ' + n + ' has a bad price.';
      if (t.fee !== undefined && (!isNum(t.fee) || t.fee < 0)) return 'Trade ' + n + ' has a bad fee.';
      if (!isDate(t.d)) return 'Trade ' + n + ' has a bad date.';
    }
    if (o.divs !== undefined) {
      if (!Array.isArray(o.divs)) return 'The dividends list is not valid.';
      for (var j = 0; j < o.divs.length; j++) {
        var d = o.divs[j];
        if (!d || !isNum(d.id) || !isCode(d.t) || !isNum(d.dps) || !isNum(d.q) || !isNum(d.net)) return 'Dividend ' + (j + 1) + ' is not valid.';
      }
    }
    if (o.alerts !== undefined) {
      if (!Array.isArray(o.alerts)) return 'The alerts list is not valid.';
      for (var k = 0; k < o.alerts.length; k++) {
        var a = o.alerts[k];
        if (!a || !isNum(a.id) || !isCode(a.t) || !isNum(a.price)) return 'Alert ' + (k + 1) + ' is not valid.';
      }
    }
    if (o.watch !== undefined && !Array.isArray(o.watch)) return 'The watchlist is not valid.';
    if (o.prices !== undefined && (typeof o.prices !== 'object' || o.prices === null || Array.isArray(o.prices))) return 'The prices part is not valid.';
    return '';
  }

  // ---------- Delete all data ----------
  var pendingRestore = null;

  function wipeSheet() {
    var on = signedIn();
    showSheet(
      "<h2 style='margin-top:0'>Delete all your data?</h2>" +
      (on
        ? "<p style='color:var(--down)'><b>This deletes your trades, dividends and alerts from this phone AND from your online account. It cannot be undone, and other phones signed in to your account will lose them too.</b></p>"
        : "<p class='mute'>This removes your trades, dividends, alerts and saved prices from this phone.</p>") +
      "<p class='mute'>Tap <b>Download backup</b> first if you may want your data back.</p>" +
      "<button class='ghost' data-bk='1' style='width:100%;margin-bottom:10px'>Download backup</button>" +
      "<label>Type DELETE to confirm</label><input id='sf-word' autocapitalize='characters' autocomplete='off'>" +
      "<div style='display:flex;gap:8px;margin-top:14px'><button class='ghost' id='sf-keep' style='flex:1'>Keep it</button>" +
      "<button class='btn' id='sf-wipe' style='flex:1;background:var(--down)'>Delete everything</button></div>"
    );
  }
  function doWipe() {
    var w = $q('#sf-word');
    if (!w || w.value.trim().toUpperCase() !== 'DELETE') { say('Type DELETE first'); return; }
    if (signedIn() && navigator.onLine === false) { say('Connect to the internet first so your online copy is deleted too'); return; }
    safetyCopy('nse1_before_wipe');
    window.S = { trades: [], prices: {}, pal: window.S && window.S.pal };
    window.save();
    closeSheet();
    window.render();
    say(signedIn() ? 'Deleted from this phone and your account' : 'All data deleted');
    if (window.refreshNow) window.refreshNow();
  }

  // ---------- Restore ----------
  function restoreSheet(o) {
    var on = signedIn();
    pendingRestore = o;
    showSheet(
      "<h2 style='margin-top:0'>Restore this backup?</h2>" +
      "<p class='mute'>The file has <b>" + o.trades.length + "</b> trades, <b>" + (o.divs || []).length + "</b> dividends and <b>" + (o.alerts || []).length + "</b> alerts.</p>" +
      "<p style='color:var(--down)'><b>It replaces what is on this phone now" + (on ? " and in your online account" : "") + ".</b></p>" +
      "<div style='display:flex;gap:8px;margin-top:14px'><button class='ghost' id='sf-keep' style='flex:1'>Cancel</button>" +
      "<button class='btn' id='sf-restore' style='flex:1'>Restore</button></div>"
    );
  }
  function doRestore() {
    var o = pendingRestore; pendingRestore = null;
    if (!o) return;
    if (signedIn() && navigator.onLine === false) { say('Connect to the internet first'); return; }
    safetyCopy('nse1_before_restore');
    if (!o.prices || typeof o.prices !== 'object') o.prices = (window.S && window.S.prices) || {};
    window.S = o;
    window.save();
    closeSheet();
    window.render();
    say('Backup restored');
  }

  // ---------- "Choose where to save the backup" ----------
  // Opens the system save dialog where it exists (desktop browsers), or the phone's share menu (Android),
  // so the backup can go to any folder, Google Drive or another app. Falls back to a normal download.
  function chooseWhere() {
    var d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    var name = 'nse-tracker-backup-' + d, json = JSON.stringify(window.S), file = null;
    // Android Chrome's share menu refuses .json files, so a plain-text copy of the same backup is the second choice
    var tries = [['.json', 'application/json'], ['.txt', 'text/plain']];
    try {
      for (var i = 0; i < tries.length && !file; i++) {
        var f = new File([json], name + tries[i][0], { type: tries[i][1] });
        if (navigator.canShare && navigator.canShare({ files: [f] })) file = f;
      }
    } catch (e) { file = null; }
    function fallback() {
      if (window.backup) window.backup();
      say('Saved to your Downloads folder. In Chrome settings, Downloads, turn on "Ask where to save files" to choose a folder each time.');
    }
    if (window.showSaveFilePicker) {
      window.showSaveFilePicker({ suggestedName: name + '.json', types: [{ description: 'NSE Tracker backup', accept: { 'application/json': ['.json'] } }] })
        .then(function (h) { return h.createWritable().then(function (w) { return w.write(json).then(function () { return w.close(); }); }); })
        .then(function () { say('Backup saved'); })
        .catch(function (e) { if (!e || e.name !== 'AbortError') fallback(); });
      return;
    }
    if (file && navigator.share) {
      navigator.share({ files: [file], title: 'NSE Tracker backup' })
        .then(function () { say('Backup shared'); })
        .catch(function (e) { if (!e || e.name !== 'AbortError') fallback(); });
      return;
    }
    fallback();
  }

  // ---------- take over the old buttons (capture phase runs first) ----------
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-bk2]')) { e.stopImmediatePropagation(); e.preventDefault(); chooseWhere(); return; }
    if (t.closest('[data-wipe]') || t.closest('#wipe')) {
      e.stopImmediatePropagation(); e.preventDefault();
      wipeSheet(); return;
    }
    var b = t.closest('button[id^="sf-"]');
    if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (b.id === 'sf-keep') { pendingRestore = null; closeSheet(); }
    else if (b.id === 'sf-wipe') doWipe();
    else if (b.id === 'sf-restore') doRestore();
  }, true);

  document.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'rf' || !e.target.files || !e.target.files[0]) return;
    e.stopImmediatePropagation();
    var input = e.target, fr = new FileReader();
    fr.onload = function () {
      var o;
      try { o = JSON.parse(fr.result); } catch (x) { say('That file is not a valid backup'); input.value = ''; return; }
      var bad = checkBackup(o);
      input.value = '';
      if (bad) { showSheet("<h2 style='margin-top:0'>Backup not restored</h2><p class='mute'>" + esc(bad) + " Your current data was not changed.</p><button class='btn' id='sf-keep' style='width:100%'>OK</button>"); return; }
      restoreSheet(o);
    };
    fr.onerror = function () { say('Could not read that file'); };
    fr.readAsText(input.files[0]);
  }, true);
})();
