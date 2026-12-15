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

  function load() {
    fetch('https://raw.githubusercontent.com/Derrick808-rgb/nse-tracker/main/prices.txt?t=' + Date.now())
      .then(function (r) { return r.text(); })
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
  var CO = {
    KPC: {
      about: 'Kenya’s fuel pipeline operator, moving petroleum from Mombasa to inland depots and neighbouring countries. The government sold 65% in an IPO and the company listed on the NSE on 10 March 2026. Uganda holds about 21%. Its financial year ends in June.',
      fin: [
        { y: 'FY2026', rev: '42.98B', np: '11.58B', eps: '0.64', dps: '0.32' },
        { y: 'FY2025', rev: '39.50B', np: '10.24B', eps: '-', dps: '-' }
      ],
      note: 'FY = year to June. Revenue is total revenue; profit is profit for the year; B = billion KES. FY2026 is its first full year as a listed company. The 0.32 dividend is first and final and equals 50% of profit. The record date has passed, so new buyers do not get it. 2025 EPS and dividend left blank because the results sheet had no comparable figure.'
    },
    HFCB: {
      about: 'A Kenyan bank formerly known as HF Group and Housing Finance, known for home loans. It also runs a bancassurance business. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '6.17B', np: '1.42B', eps: '0.75', dps: '-' },
        { y: 'FY2024', rev: '4.17B', np: '0.52B', eps: '0.90', dps: '-' }
      ],
      note: 'Revenue is total operating income; profit is profit after tax; B = billion KES. Profit almost tripled in 2025, but EPS fell because the 2024 rights issue added shares. One news report gave 2024 profit as 1.01B, while the company results say 524.7M. Dividend left blank because I could not confirm one. Half-year profit to June 2026 rose 60% to 998M.'
    },
    FMLY: {
      about: 'A Kenyan bank with a large branch network serving individuals, small businesses and companies. It listed on the NSE on 23 June 2026. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '20.0B', np: '5.37B', eps: '3.93', dps: '1.20' },
        { y: 'FY2024', rev: '14.6B', np: '3.46B', eps: '2.65', dps: '-' }
      ],
      note: 'Revenue is total operating income; profit is profit after tax; B = billion KES. Sources round 2025 profit to 5.37B, 5.38B or 5.4B. The 2025 dividend of 1.20 was about 41% of profit. 2024 dividend left blank because I could not confirm it. Half-year profit to June 2026 rose 62% to 3.7B.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var CO = {
    NMG: {
      about: 'East Africa’s largest media group, with newspapers, TV and radio in Kenya, Uganda and Tanzania, and a growing digital business. Print sales keep shrinking. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '6.04B', np: '-0.31B (loss)', eps: '-1.8', dps: 'None' },
        { y: 'FY2024', rev: '6.23B', np: '-0.25B (loss)', eps: '-1.5', dps: 'None' }
      ],
      note: 'Revenue is turnover; profit is loss after tax; B = billion KES (the 2025 loss was 308.6 million). This is its third loss in a row. The board paid no dividend for 2025 or 2024. Print revenue keeps falling while digital revenue grew 5%. A change of ownership was reported in 2026.'
    },
    CGEN: {
      about: 'A Kenyan group that sells motorcycles, tractors, vehicles and machinery, with more than half of its sales now in Uganda and Tanzania. It owns about 29% of Watu Credit, which lends to boda boda riders. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '25.34B', np: '2.45B', eps: '30.50', dps: '3.42' },
        { y: 'FY2024', rev: '-', np: '0.53B', eps: '6.46', dps: '0.80' }
      ],
      note: 'Revenue is group turnover (up 21% in 2025); profit is profit after tax; B = billion KES. The 2025 dividend is 0.30 interim plus 3.12 final. More than half of 2025 pre-tax profit (1.69B of 2.93B) came from its share of Watu Credit, which is privately held and does not publish its own results. A 1.00 interim dividend was declared in August 2026. 2024 revenue left blank because I could not confirm it.'
    },
    CTUM: {
      about: 'An investment holding company that owns stakes in businesses and also develops property, including the Two Rivers area in Nairobi. In 2026 it cleared all its company-level debt and sold its remaining stake in Sidian Bank. Its financial year ends in March.',
      fin: [
        { y: 'FY2026', rev: '-', np: '0.74B', eps: '2.02', dps: '0.78' },
        { y: 'FY2025', rev: '-', np: '0.81B', eps: '2.05', dps: '0.32' }
      ],
      note: 'FY = year to March. Profit is group profit after tax; B = billion KES. An investment company does not report sales in the usual way, so revenue is blank. The FY2026 dividend of 0.78 is 0.42 ordinary plus 0.36 special (paid from selling investments), and it needs shareholder approval. The company on its own earned 1.02B, while the group figure is lower because of losses at the Two Rivers projects. One source gives FY2026 EPS as 1.99, but most say 2.02.'
    },
    LBTY: {
      about: 'The holding company of Heritage Insurance (general insurance) and Liberty Life Assurance in Kenya, part of Standard Bank Group. It sold its Tanzania business in 2025. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '11.88B', np: '0.49B', eps: '0.85', dps: '0.50' },
        { y: 'FY2024', rev: '10.95B', np: '1.40B', eps: '2.59', dps: '-' }
      ],
      note: 'Revenue is insurance revenue; profit is total earnings after tax, including the sold Tanzania business; B = billion KES (0.49B is KES 487 million). Profit fell 65% because of high claims and lower investment income. The 2025 dividend of 0.50 was recommended and needs shareholder approval. Sources disagree on the 2024 dividend (0.50 in the 2025 results sheet, but 1.00 plus a 0.60 special elsewhere), so it is left blank.'
    },
    SLAM: {
      about: 'The Kenyan insurer formerly called Sanlam Kenya, now part of the Sanlam and Allianz joint venture. It has life insurance, general insurance and asset management businesses. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '4.41B', np: '0.83B', eps: '2.01', dps: 'None' },
        { y: 'FY2024', rev: '4.56B', np: '1.06B', eps: '6.67', dps: 'None' }
      ],
      note: 'Revenue is insurance revenue; profit is profit after tax for shareholders; B = billion KES. EPS fell mostly because a rights issue grew the number of shares from 144 million to 543 million (weighted). Diluted EPS for 2025 was 1.52. No dividend for 2025 or 2024, as the board is keeping money for capital. Another news site reported different profit figures, so I used the company’s own press release.'
    },
    BKG: {
      about: 'The holding company of Bank of Kigali in Rwanda, plus insurance and other businesses. It is listed in both Kigali and Nairobi, and reports in Rwandan francs. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '24.8B', np: '9.7B', eps: '10.42', dps: '4.69' },
        { y: 'FY2024', rev: '24.1B', np: '8.5B', eps: '9.14', dps: '2.74' }
      ],
      note: 'The bank reports in Rwandan francs, so these are converted to shillings. Revenue is total operating income and profit is net income, both in the company’s own shilling conversion; B = billion KES. EPS and dividend are my conversion at year-end rates (11.3 francs per shilling for 2025, 10.7 for 2024). Original figures: 2025 profit RWF 110.1B, EPS RWF 117.8, dividend RWF 53.04 (11.2 interim plus 41.84 final). The payout was raised from 30% to 45% of profit. Currency moves can change these numbers.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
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
  var CO = {
    CARB: {
      about: 'A Kenyan maker of carbon dioxide gas for drinks, food and industry, selling across East and Southern Africa. It also holds a portfolio of shares, so part of its profit comes from investment gains. Its financial year ends in July.',
      fin: [
        { y: 'FY2026', rev: '2.11B', np: '1.13B', eps: '4.42', dps: '2.00' },
        { y: 'FY2025', rev: '2.10B', np: '1.00B', eps: '3.94', dps: '2.00' }
      ],
      note: 'FY = year to July. Revenue is turnover; profit is profit after tax; B = billion KES. The final dividend is the only one each year. The record date for the FY2026 dividend was 27 November 2026, so new buyers do not get it. Gains on its share investments more than doubled to 266 million in 2026 and drove much of the profit rise, and such gains can reverse. Price competition is holding back sales growth.'
    },
    BOC: {
      about: 'The Kenyan arm of the Linde group, making industrial and medical gases. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '1.43B', np: '0.31B', eps: '16.08', dps: '12.85' },
        { y: 'FY2024', rev: '1.20B', np: '0.21B', eps: '10.84', dps: '8.65' }
      ],
      note: 'Revenue is group revenue; profit is profit after tax; B = billion KES (0.31B is KES 314.0 million). The FY2025 dividend is 2.50 interim plus 10.35 final, the largest in the company’s history. A 4.00 interim dividend was declared in August 2026. The shares trade rarely, so it can be hard to buy or sell.'
    },
    PORT: {
      about: 'A Kenyan cement maker with a plant at Athi River, near Nairobi. It owns a lot of land, and changes in the value of that land can swing its profit. Its financial year ends in June.',
      fin: [
        { y: 'FY2026', rev: '9.07B', np: '1.58B', eps: '17.55', dps: 'None' },
        { y: 'FY2025', rev: '7.08B', np: '5.02B', eps: '55.82', dps: '1.25' }
      ],
      note: 'FY = year to June. Revenue is sales; profit is profit after tax; B = billion KES. 2025 figures are the restated ones in the 2026 results (the first 2025 report gave 5.53B and EPS 61.39). Profit fell 69% even though sales rose 28%, because gains from revaluing investment property fell from 3.90B to 1.91B. Profit before tax was 1.88B, about the same as those property gains, so the cement business itself roughly broke even. No dividend for 2026, to save cash for expansion. The 2025 dividend of 1.25 was a recommended first and final payment.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var CO = {
    WTK: {
      about: 'A Kenyan tea grower and processor in the western highlands, with Kapchorua Tea as an associate. It is controlled by the UK’s George Williamson and Co. Its financial year ends in March.',
      fin: [
        { y: 'FY2026', rev: '3.40B', np: '0.12B', eps: '3.31', dps: '15.00' },
        { y: 'FY2025', rev: '4.11B', np: '-0.17B (loss)', eps: '-4.38', dps: '5.00' }
      ],
      note: 'FY = year to March. Revenue is group sales; profit is profit for the year; B = billion KES (0.12B is KES 120.8 million). 2025 revenue is worked out from the reported 17.2% fall. The FY2026 dividend of 15 is first and final and totals KES 525.3 million, more than the year’s profit, so part came from savings. Reports give the 2025 dividend as 10 or 5 per share, probably because the share count doubled in a bonus issue. I show 5, which matches the KES 175.1 million paid. Profit for the six months to September 2026 was KES 284.1 million, with EPS of 7.97.'
    },
    KAPC: {
      about: 'A Kenyan tea grower in the western highlands, closely linked to Williamson Tea Kenya, which owns part of it. Its financial year ends in March.',
      fin: [
        { y: 'FY2026', rev: '1.66B', np: '0.20B', eps: '12.59', dps: '30.00' },
        { y: 'FY2025', rev: '2.22B', np: '0.18B', eps: '11.58', dps: '12.50' }
      ],
      note: 'FY = year to March. Revenue is sales; profit is profit for the year; B = billion KES (0.20B is KES 196.9 million). 2025 revenue is worked out from the reported 25.1% fall. A one-for-one bonus issue doubled the shares to 15.6 million. The 2025 dividend was 25 before the bonus, shown here as 12.50 so it compares with 30. The 2026 dividend totals KES 469.4 million, more than the year’s profit, so part came from savings. Profit for the six months to September 2026 rose 38% to KES 131.2 million.'
    },
    EGAD: {
      about: 'A Kenyan coffee grower whose results depend on world coffee prices and the size of the harvest. It has not paid a dividend in 14 years. Its financial year ends in March.',
      fin: [
        { y: 'FY2026', rev: '0.26B', np: '0.03B', eps: '0.86', dps: 'None' },
        { y: 'FY2025', rev: '-', np: '0.01B', eps: '0.37', dps: 'None' }
      ],
      note: 'FY = year to March. Revenue is coffee sales; profit is profit for the year; B = billion KES (0.03B is KES 27.6 million, 0.01B is 11.8 million). Sales volume fell 33% to 264 tonnes in 2026, but profit more than doubled thanks to higher coffee prices. The shares trade rarely, so it can be hard to buy or sell. 2025 revenue left blank because I could not confirm it.'
    },
    LIMT: {
      about: 'A small Kenyan tea grower and processor at Limuru, near Nairobi. It has been losing money because labour costs are high and tea prices are weak. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '0.13B', np: '-0.05B (loss)', eps: '-21.88', dps: 'None' },
        { y: 'FY2024', rev: '0.14B', np: '-', eps: '-6.34', dps: 'None' }
      ],
      note: 'Revenue is sales; profit is loss after tax; B = billion KES (the 2025 loss was KES 52.5 million). It issued three profit warnings in a row before the 2025 results. In the first half of 2026 revenue rose 23% to 69.9 million and the pre-tax loss narrowed slightly to 21.1 million. The shares trade very rarely (about KES 0.55 million a month), so it can be hard to sell. 2024 profit left blank because I could not confirm it.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var CO = {
    NSE: {
      about: 'The company that runs the Nairobi Securities Exchange, where shares, bonds, REITs and ETFs trade. It earns mostly from fees on trading, so its profit rises and falls with how busy the market is. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '1.09B', np: '0.27B', eps: '1.04', dps: '1.00' },
        { y: 'FY2024', rev: '0.83B', np: '0.12B', eps: '0.45', dps: '0.32' }
      ],
      note: 'Revenue is total income; profit is profit after tax; B = billion KES (0.27B is KES 272.2 million, 0.12B is 116.3 million). The 2025 dividend of 1.00 is 0.73 ordinary plus 0.27 special, so the special part may not repeat. Profit more than doubled because trading was very busy in 2025 (the NSE 20 index rose 56%), and a quieter market would cut it. One news site gave the 2024 dividend as 0.30, but the company says 0.32.'
    },
    XPRS: {
      about: 'A very small Kenyan company that used to do clearing and warehousing and is now moving into property development. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '21.3M', np: '-125.0M (loss)', eps: '-2.62', dps: 'None' },
        { y: 'FY2024', rev: '26.4M', np: '-107.9M (loss)', eps: '-2.26', dps: 'None' }
      ],
      note: 'M = million KES. Revenue is sales; profit is loss after tax. This is the 12th loss-making year in a row (the last full-year profit was in 2013). Revenue fell because three big warehouse customers left. A later report suggests a one-off gain produced a profit (EPS 5.08), but I could not confirm which period, so treat it with care. The shares trade very rarely (about KES 1.5 million a month). No dividend for 2025 or 2024.'
    },
    CRWN: {
      about: 'A Kenyan paint maker selling paints, undercoats and wall care products. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '15.99B', np: '0.95B', eps: '6.66', dps: '3.00' },
        { y: 'FY2024', rev: '13.45B', np: '0.54B', eps: '3.82', dps: '3.00' }
      ],
      note: 'Revenue is sales; profit is profit for the year; B = billion KES (0.95B is KES 948.1 million). The dividend is first and final, and the FY2025 one was paid around 31 August 2026. No dividend was paid for 2023, when it made a loss. Profit for the first half of 2026 rose 11% to 486 million, with EPS of 3.41, and no interim dividend was declared.'
    },
    SCAN: {
      about: 'The Kenyan arm of the WPP advertising group, running advertising and media-buying businesses. It lost key clients and advertising spending fell. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '2.04B', np: '-0.71B (loss)', eps: '-1.61', dps: 'None' },
        { y: 'FY2024', rev: '2.44B', np: '-0.51B (loss)', eps: '-1.17', dps: 'None' }
      ],
      note: 'Revenue is group revenue; profit is loss after tax; B = billion KES (the 2025 loss was 714 million). Revenue fell 16% after it lost key clients. No dividend for 2025 or 2024. Its parent, WPP, also cut its own 2025 dividend by 62%.'
    },
    SGL: {
      about: 'The publisher of The Standard newspaper, with TV and radio stations including Radio Maisha and Spice FM. Falling advertising and print sales have hurt it for years. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '1.49B', np: '-0.59B (loss)', eps: '-6.25', dps: 'None' },
        { y: 'FY2024', rev: '1.84B', np: '-1.10B (loss)', eps: '-12.50', dps: 'None' }
      ],
      note: 'Revenue is sales; profit is loss after tax; B = billion KES (the 2025 loss was 592 million). 2025 revenue is worked out from the reported fall of about 346 million. The loss narrowed because costs were cut by 843 million, including layoffs. Some sources give 2024 EPS as -13.46. A KSh 1.5 billion rights issue was planned. No dividend for 2025 or 2024. The shares trade rarely.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var CO = {
    TPSE: {
      about: 'The parent of Serena Hotels, which runs hotels, lodges and resorts in East Africa, Southern Africa and South Asia. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '-', np: '0.79B', eps: '2.77', dps: '0.35' },
        { y: 'FY2024', rev: '10.19B', np: '1.32B', eps: '4.54', dps: '0.35' }
      ],
      note: 'Profit is profit after tax; B = billion KES (0.79B is KES 787.2 million). 2025 revenue left blank because I could not confirm it. Profit fell 40% in 2025 because the big foreign exchange gain of 2024 did not repeat. The hotels made a small loss in the first half and recovered in the busy second half. The 0.35 dividend is first and final. The FY2025 record date was 26 June 2026 and it was paid on 30 July 2026, so the next one is due around mid-2027.'
    },
    UMME: {
      about: 'Used to run Uganda’s electricity distribution network under a 20-year concession that ended on 31 March 2025. It is listed in Nairobi but reports in Ugandan shillings. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '530B', np: '-224B (loss)', eps: '-137.7', dps: '-' },
        { y: 'FY2024', rev: '2,315B', np: '-511B (loss)', eps: '-314.4', dps: '-' }
      ],
      note: 'All figures are in Ugandan shillings (UGX), not Kenyan shillings; B = billion UGX. 2025 covers only three months of operations, because the concession ended on 31 March. Both years show losses because of concession-end accounting charges. In July 2025 it paid an interim dividend of UGX 222 per share (about US$100 million), which returned part of the buyout money the government owed it. This is not a regular dividend, and no final dividend was paid for 2025. The dividend is left blank here so the yield box does not mix currencies. Your app shows the share price in Kenyan shillings.'
    },
    UCHM: {
      about: 'A Kenyan supermarket chain that has been in a court-supervised debt restructuring since 2020. It now earns mostly rent from tenants such as China Square, plus a small amount of retail and wholesale supply. Its financial year ends in June.',
      fin: [
        { y: 'FY2025', rev: '123.0M', np: '8.7M', eps: '0.02', dps: 'None' },
        { y: 'FY2024', rev: '65.4M', np: '-167.8M (loss)', eps: '-0.46', dps: 'None' }
      ],
      note: 'M = million KES. Revenue is sales; profit is profit for the year. The 2025 profit is tiny and came mostly from rent and one-off income, not from selling groceries. The company was technically insolvent by KES 7.05 billion at June 2025, meaning its debts are far bigger than its assets. One summary gives 2025 EPS as 0.03, but the figures work out to 0.02. The restructuring plan ran to June 2026, and I could not find results for the year to June 2026. The share price has risen far more than the business has improved. No dividend.'
    },
    SMER: {
      about: 'Used to sell tyres and now earns its money from renting out investment property, including Sameer Business Park on Mombasa Road. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '432M', np: '274.3M', eps: '0.99', dps: 'None' },
        { y: 'FY2024', rev: '389.5M', np: '259.9M', eps: '0.93', dps: 'None' }
      ],
      note: 'M = million KES. Revenue is rental and other income; profit is profit after tax. 2025 revenue is worked out from the reported 11% rise on 2024. Profit includes foreign exchange gains and a share of profit from an associate, so it is not all rent. The board paid no dividend for 2025 or 2024 and is keeping the money. Profit for the six months to June 2026 rose 19.8% to 103.9M, while revenue fell to 205.8M.'
    },
    EVRD: {
      about: 'A Kenyan consumer goods firm that sold batteries, torches and lighting. Its battery business closed, and it has been moving into solar products and consumer lending. It has lost money for years.',
      fin: [
        { y: 'Latest', rev: '10.8M', np: '-39.0M (loss)', eps: '-0.19', dps: 'None' }
      ],
      note: 'M = million KES. These are the latest figures I could find (revenue 10.8M, loss 39M, loss per share 0.19), but the report did not say which period they cover, so treat them as unconfirmed. I could not find audited full-year results for 2024 or 2025. Ownership changed in 2023, when Dubai-based InvestAfrica bought the 35% stake of East Africa Batteries. No dividend has been paid in recent years.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var CO = {
    GLD: {
      about: 'An exchange-traded fund (ETF) from Absa that gives you exposure to the international gold price, so its value moves with gold and the dollar. It is a fund, not a company, so it has no profit or dividend figures. It listed on the NSE in 2016.',
      fin: [],
      note: 'Because gold is priced in US dollars, a stronger or weaker shilling also moves this fund’s price in shillings. Gold pays no income, so do not expect dividends. Funds like this charge a yearly fee, so check it with your broker.'
    },
    SMWF: {
      about: 'The Satrix MSCI World ETF follows the MSCI World Index, which covers large and mid-size companies across developed countries. It invests in the iShares Core MSCI World ETF, and you trade it in Kenyan shillings on the NSE. It listed on the NSE on 16 July 2025.',
      fin: [],
      note: 'It is a fund, so it has no company profit figures. The targeted yearly fee is 0.35%. It does not pay dividends, because income is reinvested. Because it holds foreign shares, its price moves with world stock markets and the dollar. The issuer rates its risk as aggressive.'
    },
    WSAB: {
      about: 'An exchange-traded fund listed on the NSE. I could not confirm what it follows, so read its factsheet or ask your broker before you buy.',
      fin: [],
      note: 'It is a fund, not a company, so it has no profit or dividend figures here. Funds can charge a yearly fee, and their price can move on its own, so check the latest price with your broker.'
    },
    ALP: {
      about: 'A real estate investment trust (REIT) that owns modern warehouses and logistics parks at Tatu City and Tilisi in Kenya. It is the first US dollar REIT on the NSE and listed on 11 March 2026. It is a fund, so it has no profit figures like a company.',
      fin: [],
      note: 'Units are priced in US dollars, so the price shown in this app is in dollars, not shillings. An income REIT must pay out at least 80% of distributable income. The first distribution was US$930,434 (about KES 120.5 million), with record date 18 November 2026 and payment on 27 November 2026, so new buyers do not get it. It plans to move to quarterly payouts. Payouts are taxed at 5% withholding tax. REIT units like this are aimed at professional investors, with a minimum investment of KES 5 million, so most small investors cannot buy them.'
    },
    LAPR: {
      about: 'A mixed commercial property REIT run by Sterling REIT Asset Management, with the Co-operative Bank of Kenya as trustee. It listed on 22 March 2023 at KES 20 a unit, on a restricted segment for professional investors.',
      fin: [],
      note: 'It is a fund, so there are no company profit figures. Its 2024 annual report shows a net asset value of KES 17.82 a unit and a total 2024 distribution of KES 0.82 a unit. It trades rarely, so the price shown may be old. Units are aimed at professional investors.'
    },
    TRFC: {
      about: 'The TRIFIC green income REIT, backed by rent from the North Tower in the Two Rivers International Finance and Innovation Centre, a special economic zone in Nairobi owned by Centum. It is US dollar-denominated and listed on the NSE on 29 June 2026.',
      fin: [],
      note: 'Units are priced in US dollars, so the price shown in this app is in dollars, not shillings. Minimum investment lots are US$1,000 (about KES 129,000), lower than other REITs. It is a fund, so it has no company profit figures. Rent from the fully occupied North Tower backs its payouts.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    if (!d.fin || !d.fin.length) { fn.textContent = d.note; return; }
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var CO = {
    HAFR: {
      about: 'A Kenyan property developer that sells plots and homes, including at the Migaa Golf Estate. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '508.7M', np: '117.9M', eps: '0.11', dps: 'None' },
        { y: 'FY2024', rev: '781.9M', np: '133.5M', eps: '0.13', dps: 'None' }
      ],
      note: 'M = million KES. Revenue is sales; profit is group profit for the year, before the share that belongs to minority owners. The profit that belongs to Home Afrika shareholders was 43.3M in 2025 and 53.0M in 2024. Revenue fell 35%, but costs fell more, so margins improved. One summary gives 2025 EPS as 0.08 and others as 0.11; I used 0.11, which matches the profit and share count. The company still has negative equity (its debts were about KES 2.1 billion more than its assets at June 2025), very little cash, and heavy loans, so it depends on selling plots to survive. No dividend. First-half 2026 EPS was 0.26, on revenue down 8.6% to 328.5M.'
    },
    LKL: {
      about: 'A Kenyan publisher of school textbooks and other books, mostly for the school curriculum. Its financial year ends in June.',
      fin: [
        { y: 'FY2026', rev: '-', np: '-0.95B (loss)', eps: '-', dps: 'None' },
        { y: 'FY2025', rev: '-', np: '-0.26B (loss)', eps: '-', dps: 'None' }
      ],
      note: 'FY = year to June. Profit is loss after tax; B = billion KES (the FY2026 loss was 949.7 million, and FY2025 was 261.4 million). Revenue rose 21% in FY2026, but the loss grew because of curriculum-related impairment charges (writing down the value of books and materials) and higher costs. Revenue and EPS left blank because I could not confirm them. The first half of FY2026 showed a much smaller loss, so most of the full-year loss came later. No dividend. The shares trade very rarely (about KES 0.9 million a month), so it can be hard to buy or sell.'
    },
    CABL: {
      about: 'A cable and wire maker in Kenya. It is under administration and trading in its shares has been suspended since June 2025.',
      fin: [],
      note: 'I found no recent results to show. The price in the app is the last traded price. It does not mean you can sell. Check the NSE’s notices for the latest status before you act.'
    },
    TCL: {
      about: 'An infrastructure and investment group in Kenya. It is in receivership and trading in its shares has been suspended since June 2025.',
      fin: [],
      note: 'I found no recent results to show. The price in the app is the last traded price. It does not mean you can sell. Check the NSE’s notices for the latest status before you act.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    if (!d.fin || !d.fin.length) { fn.textContent = d.note; return; }
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();

(function () {
  var CO = {
    OCH: {
      about: 'A Kenyan group formerly called Dunlop Kenya. It makes and sells products for home restoration, building and construction. Its financial year ends in February.',
      fin: [
        { y: 'FY2026', rev: '428.8M', np: '10.4M', eps: '0.06', dps: '-' },
        { y: 'FY2025', rev: '457.2M', np: '17.6M', eps: '0.25', dps: 'None' }
      ],
      note: 'FY = year to February; M = million KES. Revenue is group revenue; profit is group profit after tax, before the share that belongs to minority owners. That share took 8.2M in 2026, so shareholders earned much less, which is why EPS is only 0.06. No dividend was declared for FY2025 or for the half year to August 2025. I could not confirm a final dividend for FY2026, so it is blank. The shares trade very rarely.'
    },
    KURV: {
      about: 'A Nairobi company that offers Sharia-compliant (Islamic) investments, mainly in farming. It holds a 45-year lease on 51,700 hectares of land in Tana River County, but it has not yet made revenue from it.',
      fin: [
        { y: 'FY2022', rev: '-', np: '-', eps: '-3.81', dps: 'None' },
        { y: 'FY2021', rev: '-', np: '-', eps: '-19.65', dps: 'None' }
      ],
      note: 'These are the latest annual figures I could find, and they are old. The company is not yet earning revenue. In 2022 it had total assets of KES 552 million but equity of only 49.0 million. It has only about 102,000 shares, and the price shown can go many days without a trade, so you may not be able to buy or sell. No dividend in the years I found. I could not find results for 2023, 2024 or 2025.'
    },
    SKL: {
      about: 'A Kenyan maker of corrugated cartons and packaging for flowers, fruit and vegetables, medicines and consumer goods. It listed on the NSE’s SME segment on 24 July 2025. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '-', np: '4.1M', eps: '0.08', dps: 'None' },
        { y: 'FY2024', rev: '309.9M', np: '10.2M', eps: '0.20', dps: '-' }
      ],
      note: 'M = million KES. Revenue is sales; profit is profit for the year. Profit fell 59% in 2025 because of higher borrowing costs and costs at its new Kisaju plant. 2025 EPS is worked out from the profit and its 50.5 million shares. 2025 revenue left blank because I could not confirm it (the first half was 158.7M, down 6%). It listed by introduction on the SME segment, so few shares trade and the price can swing a lot.'
    },
    NBV: {
      about: 'A Kenyan group with divisions in aviation services, truck maintenance, vehicle sales and trading (it used to sell shoes under the KShoes brand). Its financial year ends in March.',
      fin: [
        { y: 'FY2026', rev: '208.3M', np: '-164.7M (loss)', eps: '-', dps: 'None' },
        { y: 'FY2025', rev: '508.0M', np: '32.2M', eps: '-', dps: '-' }
      ],
      note: 'FY = year to March; M = million KES. Revenue is group revenue; profit is group profit or loss after tax. The 2026 loss came mostly from the vehicle division (a loss of 162.6M, with revenue down 68%). The aviation division did best, with revenue up 18% to 69.9M and a profit before tax of 27.8M. The trading division had no revenue while it restructures. The board did not recommend a dividend for 2026. EPS left blank because I could not confirm it.'
    },
    HBE: {
      about: 'A Kenyan events and entertainment company that began as a DJ agency in 1995 and also runs Homeboyz Radio 103.5 FM. It is listed on the NSE’s growth segment. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '-', np: '29.0M', eps: '-', dps: '-' },
        { y: 'FY2024', rev: '-', np: '25.3M', eps: '-', dps: '-' }
      ],
      note: 'M = million KES. Profit is profit after tax. Revenue, EPS and dividends are left blank because I could not confirm them. Profit rose 14.3% in 2025 even though administrative costs rose 24%. In the first half of 2026 the loss widened about fourfold as revenue fell 38%, with an operating loss of 42.5M, so 2026 looks much weaker. The shares trade very rarely.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    if (!d.fin || !d.fin.length) { fn.textContent = d.note; return; }
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var CO = {
    FTGH: {
      about: 'A diversified Kenyan manufacturing and recycling group (Flame Tree Group). It reports that it recycled about 1,353 tonnes of plastic in 2025. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '4.23B', np: '-', eps: '-0.09', dps: '-' }
      ],
      note: 'B = billion KES. Revenue is trade sales, which rose 2% in 2025. The company made a loss for the year (loss per share 0.09). In the first half of 2025, revenue was 1.84B and the loss was 76.4M, smaller than the 90.6M loss a year earlier. I could not confirm the full-year loss amount or any dividend, so they are blank. The shares trade rarely (about KES 1.5 million a month), so it can be hard to buy or sell.'
    },
    AMAC: {
      about: 'Formerly Kenya Orchards, which made bottled and tinned fruit and vegetable products. Africa Mega Agriculture Centre bought about 84% of it in 2024, and it took its new name in December 2024. It now deals in agricultural products such as coffee, tea, avocados, herbs and fish.',
      fin: [
        { y: 'FY2023', rev: '70.6M', np: '1.8M', eps: '0.13', dps: '-' },
        { y: 'FY2022', rev: '51.5M', np: '1.9M', eps: '0.15', dps: '-' }
      ],
      note: 'M = million KES. These are the latest annual figures I could find, and they are from before the 2024 takeover, so they do not show the new business. I could not find results for 2024 or 2025, and I could not confirm any dividend. Because the buyer holds about 84% of the shares, very few shares trade (often a few hundred a day), so the price can jump or fall sharply on tiny trades. It may be hard to buy or sell.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || !/not been added/.test(ab.textContent)) return;
    ab.textContent = d.about;
    if (!d.fin || !d.fin.length) { fn.textContent = d.note; return; }
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
(function () {
  var CO = {
    EVRD: {
      about: 'A Kenyan consumer goods firm that sold batteries, torches and lighting. Its battery business collapsed, and it has been moving into solar products and consumer lending. It has lost money for years. Its financial year ends in September.',
      fin: [
        { y: 'FY2023', rev: '16.8M', np: '-43.8M (loss)', eps: '-0.21', dps: 'None' },
        { y: 'FY2022', rev: '82.6M', np: '-50.8M (loss)', eps: '-', dps: 'None' }
      ],
      note: 'FY = year to September; M = million KES. These are the latest full-year results I could find (to September 2023). Revenue fell about 80% in 2023 after the battery business closed. FY2022 revenue is worked out from that reported fall, and the FY2022 loss comes from a news report. The half-year to March 2024 had revenue of only 4.5M. I could not find results for FY2024 or FY2025, so today’s picture may be different. No dividend for years.'
    },
    LKL: {
      about: 'A Kenyan publisher of school textbooks and other books, mostly for the school curriculum. Its financial year ends in June.',
      fin: [
        { y: 'FY2026', rev: '811.0M', np: '-949.7M (loss)', eps: '-3.49', dps: 'None' },
        { y: 'FY2025', rev: '672M', np: '-261.4M (loss)', eps: '-', dps: 'None' }
      ],
      note: 'FY = year to June; M = million KES. Revenue rose 21% in FY2026, but a 518M write-down of old-curriculum books and materials (the 8-4-4 system ended) pushed the loss up. Without those charges it would have made an operating profit of about 16M. Shareholders’ equity turned negative at about -1.03 billion, meaning liabilities now exceed assets. No dividend was declared. FY2025 EPS left blank because I could not confirm it. The shares trade very rarely (about KES 0.94 million a month), so it can be hard to buy or sell.'
    },
    FTGH: {
      about: 'A diversified Kenyan manufacturer and distributor of plastics, packaging, consumer goods and household items (Flame Tree Group). It reports that it recycled about 1,353 tonnes of plastic in 2025. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '4.23B', np: '-15.9M (loss)', eps: '-0.09', dps: 'None' },
        { y: 'FY2024', rev: '-', np: '-', eps: '-', dps: '-' }
      ],
      note: 'B = billion KES; M = million KES. Trade sales rose 2% in 2025. The loss was 15.9M, against a normalised loss of 91.7M in 2024. The 2024 reported result included one-off insurance income, so the two years are not directly comparable, and I left the 2024 cells blank. Gross margin improved to 38% from 35%, and EBITDA rose 18% to 384.5M. The board did not recommend a dividend for 2025. Net assets rose 25% to 1.53 billion, partly from a 344.8M property revaluation. The shares trade rarely (about KES 1.5 million a month).'
    },
    HBE: {
      about: 'A Kenyan events and entertainment company that began as a DJ agency in 1995 and also runs Homeboyz Radio 103.5 FM. It is listed on the NSE’s growth segment. Its financial year ends in December.',
      fin: [
        { y: 'FY2025', rev: '386.3M', np: '29.0M', eps: '0.46', dps: '-' },
        { y: 'FY2024', rev: '-', np: '25.3M', eps: '0.40', dps: '-' }
      ],
      note: 'M = million KES. Profit rose 14.3% in 2025 even though administrative costs rose 24%. Reports differ on whether the 29.0M is before or after tax. Equity doubled to 56.6M, but operating cash flow fell 63% to 14.5M. In the first half of 2026, revenue fell 38% and the operating loss grew to 42.5M, so 2026 looks much weaker. I could not confirm a dividend. The shares trade very rarely.'
    }
  };
  var busy = false;
  function fix() {
    busy = false;
    var ab = document.querySelector('#ab'), fn = document.querySelector('#fin'), h = document.querySelector('#sheetBody h2');
    if (!ab || !fn || !h || /Loading/.test(ab.textContent)) return;
    var m = h.textContent.trim().match(/^([A-Z0-9-]+)/);
    var d = m && CO[m[1]];
    if (!d || ab.textContent === d.about) return;
    ab.textContent = d.about;
    var g = 'display:grid;grid-template-columns:1.5fr 1fr 1fr .7fr .8fr;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px';
    var rows = d.fin.map(function (r) {
      return "<div style='" + g + ";color:var(--ink)'><span>" + r.y + '</span><span>' + r.rev + '</span><span>' + r.np + '</span><span>' + r.eps + '</span><span>' + r.dps + '</span></div>';
    }).join('');
    fn.innerHTML = "<div style='" + g + ";color:var(--mute)'><span>Year</span><span>Revenue</span><span>Profit</span><span>EPS</span><span>Dividend</span></div>" + rows + "<p class='mute' style='font-size:12px'>" + d.note + '</p>';
    if (window.ratios) window.ratios(m[1], d);
  }
  function queue() { if (busy) return; busy = true; requestAnimationFrame(fix); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
