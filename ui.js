// ui.js: glass dark look for NSE Tracker (styles only, no logic)
(function () {
  var fl = document.createElement('link');
  fl.rel = 'stylesheet';
  fl.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Quicksand:wght@700&display=swap';
  document.head.appendChild(fl);

  function svg(inner, stroke) {
    return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='" + stroke + "' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + inner + "</svg>") + '")';
  }
  var IC = {
    pf: "<path d='M21 12A9 9 0 1 1 12 3v9z'/><path d='M15.5 3.6A9 9 0 0 1 20.4 8.5H15.5z'/>",
    mk: "<path d='M5 20V11M12 20V4M19 20v-6'/>",
    add: "<circle cx='12' cy='12' r='9'/><path d='M12 8v8M8 12h8'/>",
    dv: "<rect x='3' y='6' width='18' height='12' rx='2'/><circle cx='12' cy='12' r='2.5'/>",
    nw: "<rect x='4' y='4' width='16' height='16' rx='2'/><path d='M8 9h8M8 13h8M8 17h5'/>",
    st: "<path d='M4 7h10M18 7h2M4 17h2M10 17h10'/><circle cx='16' cy='7' r='2'/><circle cx='8' cy='17' r='2'/>"
  };
  var icons = '';
  Object.keys(IC).forEach(function (k) {
    icons += 'nav button[data-t=' + k + ']{--ic:' + svg(IC[k], 'black') + '}';
  });

  var V = '--bg:#0D110F;--card:rgba(255,255,255,.06);--ink:#fff;--mute:#8E9692;--line:rgba(255,255,255,.08);--brand:#2EE59D;--on:#0D110F;--up:#2EE59D;--down:#FF8A7A';
  var css = icons + `
:root{${V}}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${V}}}
:root[data-theme="dark"],:root[data-theme="light"]{${V}}
html{background:#0D110F}
body{font-family:Outfit,Figtree,system-ui,sans-serif;font-variant-numeric:tabular-nums;padding-bottom:110px;background:radial-gradient(ellipse 90% 24% at 50% 0%,rgba(46,229,157,.12),transparent 70%),radial-gradient(ellipse 80% 30% at 50% 100%,rgba(190,125,55,.28),transparent 72%),#0D110F;background-attachment:fixed}
body::before{content:'nse tracker';display:block;text-align:center;font:700 26px Quicksand,Outfit,sans-serif;letter-spacing:-.5px;color:#fff;padding:18px 0 10px}
body>div:first-child{position:static!important;display:block!important;width:fit-content;max-width:calc(100% - 32px);margin:0 auto 8px;padding:6px 14px!important;border-radius:20px;border:1px solid #FF8A7A;background:rgba(13,17,15,.6)!important;color:#FF8A7A!important;font-size:10.5px!important;font-weight:600;letter-spacing:.8px;line-height:1.35;text-transform:uppercase}
body>div:first-child[style*="22, 163, 74"]{border-color:#2EE59D;color:#2EE59D!important}
h1{font-size:24px;font-weight:600;letter-spacing:-.01em;margin:8px 0 14px;color:#fff}
h2{display:block;font-size:11px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;color:#8E9692;margin:24px 0 10px 6px}
h2::after{display:none}
.card{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:24px;padding:16px;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
.card[data-co],.card[data-info]{position:relative;overflow:hidden}
.card[data-co]::before,.card[data-info]::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:rgba(255,255,255,.08)}
.card[data-co]:has(.up)::before,.card[data-info]:has(.chip.up)::before{background:#2EE59D}
.card[data-co]:has(.down)::before,.card[data-info]:has(.chip.down)::before{background:#FF8A7A}
.hero{background:rgba(255,255,255,.07);color:#fff;border:1px solid rgba(255,255,255,.1);padding:20px 18px 16px}
.hero small{color:#8E9692;opacity:1}
.hero .big{font-size:38px;line-height:1.1;letter-spacing:-.02em;margin:6px 0 4px;color:#fff}
.hero .up{color:#2EE59D}
.hero .down{color:#FF8A7A}
.btn{min-height:48px;border-radius:999px;border:1px solid #2EE59D;background:rgba(46,229,157,.12);color:#2EE59D;font-weight:600;text-decoration:none}
.btn[style*="--down"]{background:#FF8A7A;border-color:transparent;color:#0D110F}
.ghost{min-height:40px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#fff;font-weight:500}
.seg button{min-height:46px;border-radius:999px;border:1.5px solid transparent;background:rgba(255,255,255,.05);color:#8E9692;font-weight:500}
.seg button.on{border-color:#fff;background:rgba(0,0,0,.35);color:#fff;font-weight:600}
input,select{min-height:48px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05);color:#fff}
#mq{border-radius:999px;padding:13px 18px}
label{color:#8E9692}
.btn:active,.ghost:active,.seg button:active,nav button:active{transform:scale(.97)}
.btn,.ghost,.seg button,nav button{transition:transform .08s}
input:focus,select:focus,button:focus-visible,a:focus-visible{outline:2px solid #2EE59D;outline-offset:2px}
nav{left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom,0px));gap:2px;padding:6px;border:1px solid rgba(255,255,255,.1);border-radius:28px;background:rgba(24,30,27,.72);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}
nav button{display:flex;flex-direction:column;align-items:center;gap:3px;min-height:52px;padding:6px 0 5px;font-size:10px;font-weight:500;color:#8E9692;border:1.5px solid transparent;border-radius:22px;box-shadow:none}
nav button::before{content:'';width:22px;height:22px;background:currentColor;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat}
nav button.on{box-shadow:none;color:#fff;border-color:#fff;background:rgba(0,0,0,.35)}
nav button.on::before{background:#2EE59D}
.sheet>div{position:relative;background:rgba(22,28,25,.94);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);border:1px solid rgba(255,255,255,.1);border-bottom:0;border-radius:28px 28px 0 0;padding:28px 18px calc(18px + env(safe-area-inset-bottom,0px))}
.sheet>div::before{content:'';position:absolute;top:10px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:4px;background:rgba(255,255,255,.2)}
.toast{bottom:110px}
.seg button[data-th="light"]{display:none}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;
  var s = document.createElement('style');
  s.id = 'ui-style';
  s.textContent = css;
  document.head.appendChild(s);
  var tc = document.querySelector('meta[name="theme-color"]');
  if (tc) tc.setAttribute('content', '#0D110F');
})();
(function () {
  var RULES = [
    [/Today’s movers/, 'Last session’s movers'],
    [/Most traded \(shares today\)/, 'Most traded (last session)'],
    [/Traded today/, 'Traded last session'],
    [/Latest prices as of today (\d\d:\d\d) \(live\)\./, 'Last close prices, checked at $1.'],
    [/^Today (?=[+\-−\d])/, 'Last session '],
    [/ · today (?=[+\-−\d])/, ' · last session ']
  ];
  var busy = false;
  function closed() {
    var b = document.querySelector('body > div:first-child');
    return !!b && /market closed/i.test(b.textContent);
  }
  function fix() {
    busy = false;
    if (!closed()) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var v = t.nodeValue, o = v;
      RULES.forEach(function (r) { v = v.replace(r[0], r[1]); });
      if (v !== o) t.nodeValue = v;
    });
  }
  function queue() {
    if (busy) return;
    busy = true;
    requestAnimationFrame(fix);
  }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var KEY = 'nse_tab';
  document.addEventListener('click', function (e) {
    var b = e.target.closest('nav button');
    if (b && b.dataset.t) { try { sessionStorage.setItem(KEY, b.dataset.t); } catch (x) {} }
  });
  try {
    var t = sessionStorage.getItem(KEY);
    if (t && t !== 'pf' && document.querySelector('nav button[data-t="' + t + '"]')) {
      window.tab = t;
      window.render();
    }
  } catch (x) {}
})();
(function () {
  var RULES = [
    [/ shares · avg KES /, ' shares · avg cost KES '],
    [/Prices are typed by you for now\./, 'Prices come from the NSE price table and may be delayed. Average cost includes broker fees.']
  ];
  var busy = false;
  function fix() {
    busy = false;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var v = t.nodeValue, o = v;
      RULES.forEach(function (r) { v = v.replace(r[0], r[1]); });
      if (v !== o) t.nodeValue = v;
    });
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var SUSP = ['BAMB', 'CABL', 'TCL'];
  var WARN = { UMME: 'Concession ended', UCHM: 'In insolvency' };
  var EXTRA = [
    ['DNTE', 'Dangote Refinery GDR', 'Energy'],
    ['HBE', 'Homeboyz Entertainment', 'Commercial & Services'],
    ['GLD', 'Absa NewGold ETF', 'Exchange Traded Funds'],
    ['SMWF', 'Satrix MSCI World ETF', 'Exchange Traded Funds'],
    ['WSAB', 'WSA Banking Index ETF', 'Exchange Traded Funds']
  ];
  var ABOUT = 'Each receipt (GDR) represents one ordinary share in Dangote Petroleum Refinery and Petrochemicals, the Lagos refinery. It listed on the NSE in December 2026 at an offer price of KES 53.50. Its price follows the Lagos share price, the exchange rate and local demand, so it can move a lot. An interim dividend of 16 naira (about KES 1.53) per share was declared. Check with your broker for the payment date.';
  var FIN = 'No financial history yet because the company listed in 2026. Check the IPO prospectus and the company’s Nigerian Exchange filings.';
  var idle = null;

  var st = document.createElement('style');
  st.textContent = '[data-info="DANGREF"]{display:none!important}';
  document.head.appendChild(st);

  try {
    EXTRA.forEach(function (e) {
      if (!window.T.some(function (x) { return x[0] === e[0]; })) window.T.push(e);
    });
    if (window.render) window.render();
  } catch (x) {}

  // The one list of companies is tickers.json (the lists above are only a backup)
  fetch('tickers.json?t=' + Date.now())
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (j) {
      if (!Array.isArray(j) || j.length < 40) throw new Error('bad list');
      window.T.length = 0;
      j.forEach(function (x) { if (x && x.t && x.show !== false) window.T.push([x.t, x.short || x.name, x.sector || 'Other']); });
      if (window.render) window.render();
    })
    .catch(function () {});

  function loadTxt() {
    fetch('prices.txt?t=' + Date.now())
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) {
        var s = {}, n = 0;
        t.split('\n').forEach(function (l) {
          if (l.indexOf('|[') !== 0) return;
          var c = l.split('|');
          if (c.length < 7) return;
          var a = c[1].indexOf('['), b = c[1].indexOf(']');
          if (a < 0 || b < 0) return;
          var v = parseFloat(String(c[3] || '').replace(/[^0-9.]/g, ''));
          n++;
          if (!(v > 0)) s[c[1].slice(a + 1, b)] = 1;
        });
        delete s.DNTE;
        idle = n > 20 ? s : null;
        queue();
      })
      .catch(function () {});
  }
  // Prefer prices.json; fall back to prices.txt if it is missing
  function load() {
    fetch('prices.json?t=' + Date.now())
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var s = {}, n = 0, st = j.stocks || {};
        Object.keys(st).forEach(function (t) { n++; if (!(st[t].vol > 0)) s[t] = 1; });
        if (n <= 20) throw new Error('too few');
        delete s.DNTE;
        idle = s;
        queue();
      })
      .catch(loadTxt);
  }
  load();
  setInterval(load, 600000);

  var busy = false;
  function fix() {
    busy = false;
    document.querySelectorAll('.card[data-info]').forEach(function (card) {
      var code = card.getAttribute('data-info');
      var label = SUSP.indexOf(code) > -1 ? 'Suspended' : (idle && idle[code] ? 'No trades' : '');
      if (!label) return;
      var chip = card.querySelector('.chip');
      if (chip) {
        if (chip.textContent !== label) {
          chip.textContent = label;
          chip.className = 'chip';
          chip.style.color = '#8E9692';
          chip.style.borderColor = 'rgba(255,255,255,.2)';
        }
      } else {
        var right = card.lastElementChild;
        if (right && right.tagName === 'DIV') {
          var d = document.createElement('div');
          d.className = 'chip';
          d.textContent = label;
          d.style.cssText = 'color:#8E9692;border-color:rgba(255,255,255,.2)';
          right.appendChild(d);
        }
      }
      var sv = card.querySelector('svg');
      if (sv && sv.style.display !== 'none') sv.style.display = 'none';
    });
    document.querySelectorAll('.card[data-info],.card[data-co]').forEach(function (card) {
      var code = card.getAttribute('data-info') || card.getAttribute('data-co');
      var t = card.querySelector('.tick');
      if (WARN[code] && t && !card.querySelector('[data-warn]')) {
        var s = document.createElement('span');
        s.setAttribute('data-warn', '1');
        s.textContent = WARN[code];
        s.style.cssText = 'margin-left:8px;padding:1px 8px;border-radius:99px;border:1px solid #E0BD4A;color:#E0BD4A;font-size:11px;font-weight:600;white-space:nowrap';
        t.insertAdjacentElement('afterend', s);
      }
    });
    document.querySelectorAll('.card').forEach(function (card) {
      var h = card.querySelector('b');
      if (!h || !/movers/i.test(h.textContent)) return;
      card.querySelectorAll('.row').forEach(function (r) {
        var b = r.querySelector('b');
        if (!b) return;
        var c = b.textContent.trim();
        if ((SUSP.indexOf(c) > -1 || (idle && idle[c])) && r.style.display !== 'none') r.style.display = 'none';
      });
    });
    var ab = document.querySelector('#ab'), h2 = document.querySelector('#sheetBody h2');
    if (ab && h2 && /^DNTE\b/.test(h2.textContent.trim()) && /not been added/.test(ab.textContent)) {
      ab.textContent = ABOUT;
      var f = document.querySelector('#fin');
      if (f) f.textContent = FIN;
    }
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();

(function () {
  var HIDE = ['GLD', 'SMWF', 'WSAB'];
  var busy = false;
  function fix() {
    busy = false;
    document.querySelectorAll('.card').forEach(function (card) {
      var h = card.querySelector('b');
      if (!h || !/movers/i.test(h.textContent)) return;
      card.querySelectorAll('.row').forEach(function (r) {
        var b = r.querySelector('b');
        if (b && HIDE.indexOf(b.textContent.trim()) > -1 && r.style.display !== 'none') r.style.display = 'none';
      });
    });
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();


(function () {
  var s = document.createElement('style');
  s.textContent = '.seg:has([data-th]){display:none}label:has(+ .seg [data-th]){display:none}';
  document.head.appendChild(s);
})();


(function () {
  // The Trade tab is gone: buying and selling now happen from a company page in Market.
  function tidy() {
    var b = document.querySelector('nav button[data-t="add"]');
    if (b) b.remove();
    [].forEach.call(document.querySelectorAll('.card.empty'), function (c) {
      if (c.textContent.indexOf('tap Add trade') > -1) {
        c.textContent = 'No shares yet. After you buy on your broker’s app, open the company in Market and tap Buy to record it here.';
      }
    });
  }
  var busy = false;
  function queue() {
    if (busy) return;
    busy = true;
    requestAnimationFrame(function () { busy = false; tidy(); });
  }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  tidy();
})();

(function () {
  // Buy/Sell screen: live total including broker fees and taxes.
  function money(n) {
    return 'KES ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function num(id) {
    var e = document.getElementById(id);
    return e ? parseFloat(e.value) : NaN;
  }
  function update() {
    var box = document.getElementById('qTot'), s = document.getElementById('qSave');
    if (!box || !s) return;
    var q = num('qQ'), p = num('qP'), fe = num('qF') || 0, sell = s.getAttribute('data-s') === 'sell';
    if (!(q > 0) || !(p > 0)) {
      box.innerHTML = '<div class="mute">Enter the number of shares and the price to see your total.</div>';
      return;
    }
    var gross = q * p, total = sell ? gross - fe : gross + fe;
    box.innerHTML =
      '<div class="row"><span class="mute">' + (sell ? 'Value of shares sold' : 'Value of shares') + '</span><span>' + money(gross) + '</span></div>' +
      '<div class="row" style="margin-top:4px"><span class="mute">Broker fees and taxes</span><span>' + (sell ? '- ' : '+ ') + money(fe) + '</span></div>' +
      '<div class="row" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line)"><b>' + (sell ? 'You receive' : 'Total to pay') + '</b><b style="font-size:18px">' + money(total) + '</b></div>';
  }
  function ensure() {
    var er = document.getElementById('qErr');
    if (er && !document.getElementById('qTot')) {
      er.insertAdjacentHTML('afterend', '<div class="card" id="qTot" style="margin:12px 0 0"></div>');
      update();
    }
  }
  var busy = false;
  function queue() {
    if (busy) return;
    busy = true;
    requestAnimationFrame(function () { busy = false; ensure(); });
  }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  // run after the app has filled in the estimated fee
  document.addEventListener('input', function (e) {
    if (/^q[QPF]$/.test(e.target.id || '')) setTimeout(update, 0);
  });
  ensure();
})();
