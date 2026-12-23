// install.js: "Install app" card in Settings.
// Chrome offers the install prompt only once, early on, so it is caught here and kept until you tap the button.
(function () {
  var evt = null;
  function standalone() {
    try {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true ||
        String(document.referrer).indexOf('android-app://') === 0;
    } catch (e) { return false; }
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); evt = e; redraw(); });
  window.addEventListener('appinstalled', function () { evt = null; note = 'Installed. Look for NSE Tracker on your home screen.'; redraw(); });

  var note = '';
  var APK = 'https://github.com/Derrick808-rgb/nse-tracker/releases/latest/download/NSE-Tracker.apk';
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent || '');
  function html() {
    var txt, btn = '';
    if (standalone()) txt = 'NSE Tracker is installed on this phone and is running as an app.';
    else if (evt) { txt = 'Add NSE Tracker to your home screen. It opens full screen like any other app and works offline.'; btn = "<button class='btn' data-inst='go' style='width:100%;margin-top:10px'>Install app</button>"; }
    else if (IOS) txt = 'To install it on an iPhone, tap the Share button in Safari, then Add to Home Screen.';
    else txt = 'To install it, open the Chrome menu (the three dots) and tap Install app, or Add to Home screen. If you do not see it, the app may already be installed.';
    if (note) txt = '';
    // an Android app file for people who prefer one (not shown inside the installed app, or on an iPhone)
    var extra = '';
    if (!standalone()) {
      if (!IOS) extra = "<div style='margin-top:12px;padding-top:10px;border-top:1px solid var(--line)'><b style='font-size:14px'>Android app file</b>" +
        "<div class='mute' style='font-size:12px;margin:4px 0 8px'>Prefer an app file? Download it, tap it to install, and allow installs from Chrome when Android asks. If Play Protect warns about an unknown developer, tap More details, then Install anyway.</div>" +
        "<a class='ghost' data-apk='1' href='" + APK + "' style='display:block;text-align:center;text-decoration:none;padding:12px 14px;border-radius:14px'>Download the Android app</a></div>";
    }
    return "<div class='card' id='nseinst'><b>Install app</b><div class='mute' style='font-size:12px;margin:4px 0 0'>" + txt + '</div>' +
      (note ? "<div style='margin-top:8px;font-size:13px'>" + note + '</div>' : '') + btn + extra + '</div>';
  }
  function redraw() {
    var old = document.querySelector('#nseinst'); if (!old) return;
    var d = document.createElement('div'); d.innerHTML = html(); old.parentNode.replaceChild(d.firstChild, old);
  }
  function inject() {
    var h1 = document.querySelector('#app h1');
    if (!h1 || h1.textContent.trim() !== 'Settings' || document.querySelector('#nseinst')) return;
    var cards = document.querySelectorAll('#app .card'), before = null;
    for (var i = 0; i < cards.length; i++) { var b = cards[i].querySelector('b'); if (b && b.textContent.trim() === 'Your data') { before = cards[i]; break; } }
    if (!before) return;
    before.insertAdjacentHTML('beforebegin', html());
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-inst]');
    if (!b) return;
    e.stopPropagation();
    if (!evt) { note = 'The install option is not ready. Use the Chrome menu instead.'; redraw(); return; }
    var p = evt; evt = null;
    p.prompt();
    Promise.resolve(p.userChoice).then(function (c) { note = c && c.outcome === 'accepted' ? 'Installing...' : 'Cancelled. You can install it later from here.'; redraw(); }, function () { redraw(); });
  }, true);

  function boot() { if (window.__nseWatch) window.__nseWatch(inject); inject(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
