// theme.js: customisable colours for NSE Tracker.
// The glass look stays the same. Only the accent colour, the background and the glow change.
// Gain green and loss red are kept as they are, so profit and loss always read the same.
// The choice is saved in S.pal and syncs with your account.
(function () {
  var PRESETS = {
    mint:   { n: 'Mint',   a: '#2EE59D', b: '#0D110F', g: '#BE7D37' },
    ocean:  { n: 'Ocean',  a: '#4DA6FF', b: '#0A0F18', g: '#6B4FD8' },
    violet: { n: 'Violet', a: '#B28CFF', b: '#100D18', g: '#D14F86' },
    sunset: { n: 'Sunset', a: '#FF9A5C', b: '#150E0B', g: '#D13F6E' },
    rose:   { n: 'Rose',   a: '#FF7FAE', b: '#160D12', g: '#7A5AE0' },
    gold:   { n: 'Gold',   a: '#E8C45A', b: '#12100A', g: '#B5532F' },
    slate:  { n: 'Slate',  a: '#9DB4C8', b: '#0E1114', g: '#4F6A82' }
  };
  var BGS = [['#0D110F', 'Forest'], ['#0A0F18', 'Navy'], ['#100D18', 'Plum'], ['#150E0B', 'Espresso'], ['#0E1114', 'Slate'], ['#0A0A0B', 'Black']];
  var VARS = ['--brand', '--on', '--acc-rgb', '--glow-rgb', '--bg', '--bg-rgb', '--bg2'];

  var isHex = function (x) { return typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x); };
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function hex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join('').toUpperCase(); }
  function mix(a, b, t) { return [0, 1, 2].map(function (i) { return a[i] * (1 - t) + b[i] * t; }); }
  function lum(c) { var f = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; }
  function hsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
    if (mx !== mn) {
      var d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
    }
    return [h, s, l];
  }
  function fromHsl(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
  }

  // a very dark accent would be hard to read on a dark background, so it is lightened until it is
  function readable(a, b) {
    var A = rgb(a), lb = lum(rgb(b));
    function ratio(c) { var l = lum(c); return (Math.max(l, lb) + 0.05) / (Math.min(l, lb) + 0.05); }
    for (var t = 0; t <= 0.9 && ratio(A) < 4; t += 0.05) A = mix(rgb(a), [255, 255, 255], t);
    return hex(A);
  }

  // work out every colour from the saved choice
  function resolve(cfg) {
    cfg = cfg || {};
    var base = PRESETS[cfg.p] || PRESETS.mint, a = base.a, b = base.b, g = base.g;
    if (cfg.p === 'custom' || (cfg.a && !PRESETS[cfg.p])) {
      a = isHex(cfg.a) ? cfg.a : PRESETS.mint.a;
      b = isHex(cfg.b) ? cfg.b : PRESETS.mint.b;
      var h = hsl(rgb(a));                                   // the bottom glow is the opposite side of the colour wheel
      g = hex(fromHsl(h[0] + 150, Math.min(0.6, Math.max(0.35, h[1] * 0.6)), 0.45));
    } else if (cfg.b && isHex(cfg.b) && cfg.p && PRESETS[cfg.p]) { b = cfg.b; } // a preset with another background
    a = readable(a, b);
    var A = rgb(a), B = rgb(b);
    return { brand: a, bg: b, glow: g, accRgb: A.join(','), glowRgb: rgb(g).join(','), bgRgb: B.join(','), bg2: hex(mix(B, A, 0.07)), on: lum(A) > 0.35 ? b : '#FFFFFF' };
  }

  var current = '';
  function apply(cfg) {
    var key = JSON.stringify(cfg || {});
    if (key === current) return;
    current = key;
    var el = document.documentElement, t = resolve(cfg), isDefault = !cfg || (cfg.p === 'mint' && !cfg.b) || (!cfg.p && !cfg.a);
    window.NSE_THEME = { bg: t.bg, brand: t.brand };
    if (isDefault) { VARS.forEach(function (v) { el.style.removeProperty(v); }); }
    else {
      el.style.setProperty('--brand', t.brand); el.style.setProperty('--on', t.on);
      el.style.setProperty('--acc-rgb', t.accRgb); el.style.setProperty('--glow-rgb', t.glowRgb);
      el.style.setProperty('--bg', t.bg); el.style.setProperty('--bg-rgb', t.bgRgb); el.style.setProperty('--bg2', t.bg2);
    }
    var tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.setAttribute('content', t.bg);
  }
  function saved() { try { return (JSON.parse(localStorage.getItem('nse1') || '{}') || {}).pal || null; } catch (e) { return null; } }

  apply(saved());                       // applied before the page is drawn, so there is no flash of the old colours
  window.NSE_THEME_API = { resolve: resolve, apply: apply, PRESETS: PRESETS };

  // ---------- the Colours picker in Settings ----------
  function cfg() { return (window.S && window.S.pal) || {}; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function sw(id, name, a, g, on) {
    return "<button data-pal='" + id + "' aria-label='" + esc(name) + "' style='all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;width:52px'>" +
      "<span style='width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg," + a + " 0%," + a + " 45%," + g + " 100%);border:2px solid " + (on ? '#fff' : 'rgba(255,255,255,.15)') + ";box-sizing:border-box'></span>" +
      "<span style='font-size:11px;color:" + (on ? 'var(--ink)' : 'var(--mute)') + "'>" + esc(name) + '</span></button>';
  }
  function bgsw(b, name, on) {
    return "<button data-palbg='" + b + "' aria-label='" + esc(name) + "' style='all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;width:52px'>" +
      "<span style='width:38px;height:38px;border-radius:12px;background:" + b + ";border:2px solid " + (on ? '#fff' : 'rgba(255,255,255,.25)') + ";box-sizing:border-box'></span>" +
      "<span style='font-size:11px;color:" + (on ? 'var(--ink)' : 'var(--mute)') + "'>" + esc(name) + '</span></button>';
  }
  function html() {
    var c = cfg(), t = resolve(c), cur = c.p === 'custom' ? 'custom' : (PRESETS[c.p] ? c.p : 'mint');
    var row = Object.keys(PRESETS).map(function (k) { return sw(k, PRESETS[k].n, PRESETS[k].a, PRESETS[k].g, cur === k); }).join('');
    var bgrow = BGS.map(function (x) { return bgsw(x[0], x[1], t.bg.toUpperCase() === x[0]); }).join('');
    return "<div id='nsepal' style='margin-top:14px;padding-top:12px;border-top:1px solid var(--line)'>" +
      "<div style='font-weight:600'>Colours</div><div class='mute' style='font-size:12px;margin:4px 0 10px'>Pick a look, or make your own. Profit stays green and loss stays red. Very dark colours are lightened so they stay readable.</div>" +
      "<div style='display:flex;flex-wrap:wrap;gap:6px 4px'>" + row + '</div>' +
      "<div class='row' style='margin-top:12px'><span>Your own accent colour</span><input type='color' id='pal-a' value='" + t.brand.toLowerCase() + "' style='width:56px;height:36px;padding:2px;border-radius:10px'></div>" +
      "<div class='mute' style='font-size:12px;margin:12px 0 6px'>Background</div><div style='display:flex;flex-wrap:wrap;gap:6px 4px'>" + bgrow + '</div>' +
      "<button class='ghost' data-pal='reset' style='width:100%;margin-top:12px'>Back to the original colours</button></div>";
  }
  function setPal(p, quick) {
    window.S = window.S || {};
    if (p) window.S.pal = p; else delete window.S.pal;
    apply(p || null);
    if (window.save) window.save();
    if (!quick) refreshUi();
  }
  function refreshUi() {
    var old = document.querySelector('#nsepal'); if (!old) return;
    var d = document.createElement('div'); d.innerHTML = html();
    old.parentNode.replaceChild(d.firstChild, old);
  }
  function inject() {
    var h1 = document.querySelector('#app h1');
    if (!h1 || h1.textContent.trim() !== 'Settings' || document.querySelector('#nsepal')) return;
    var cards = document.querySelectorAll('#app .card'), host = null;
    for (var i = 0; i < cards.length; i++) { var b = cards[i].querySelector('b'); if (b && b.textContent.trim() === 'Appearance') { host = cards[i]; break; } }
    if (!host) return;
    host.insertAdjacentHTML('beforeend', html());
    var timer = null;   // the handlers sit on the card itself, so they keep working when the buttons are redrawn
    host.addEventListener('click', function (e) {
      var s = e.target.closest && e.target.closest('#nsepal [data-pal],#nsepal [data-palbg]'); if (!s) return;
      e.stopPropagation();
      var c = cfg();
      if (s.hasAttribute('data-palbg')) {
        var bgc = s.getAttribute('data-palbg'), r = resolve(c);
        setPal(c.p === 'custom' || !PRESETS[c.p] ? { p: 'custom', a: r.brand, b: bgc } : { p: c.p, b: bgc });
      } else {
        var id = s.getAttribute('data-pal');
        if (id === 'reset') setPal(null); else setPal({ p: id });
      }
    });
    host.addEventListener('input', function (e) {
      if (e.target.id !== 'pal-a') return;
      e.stopPropagation();
      var c = cfg(), r = resolve(c), v = e.target.value;
      if (!isHex(v)) return;
      var next = { p: 'custom', a: v, b: r.bg };
      window.S = window.S || {}; window.S.pal = next; apply(next);          // live preview while the colour wheel moves
      clearTimeout(timer); timer = setTimeout(function () { if (window.save) window.save(); refreshUi(); }, 500);
    });
  }

  function boot() {
    if (window.__nseWatch) window.__nseWatch(inject);
    // when sign-in brings a colour choice from your account, apply it
    var oR = window.render;
    if (typeof oR === 'function') window.render = function () { var r = oR.apply(this, arguments); apply(cfg().p || cfg().a ? cfg() : null); return r; };
    inject();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
