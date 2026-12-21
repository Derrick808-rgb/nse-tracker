// search.js: "Search saved news" on the News tab.
// Every story the bot has collected is kept in news-archive-YYYY.json. Results appear as news cards, newest first.
(function () {
  var CA = /result|profit|dividend|rights|warning|issue|acquisition|takeover|bond|AGM|loss|earnings/i; // same test the app uses for its "Corporate action" label
  var TOPIC = { ca: 'Corporate action', dv: 'Dividends', rs: 'Results', ipo: 'Listings', mk: 'Market', pol: 'Policy' };
  var archive = null, loading = false, failed = false;
  var q = '', filter = 'all', browse = false, shown = 20;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function words() { return q.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 0; }); }
  function active() { return !!(q.trim() || filter !== 'all' || browse); }

  function load() {
    if (archive || loading) return;
    loading = true;
    var y = new Date().getFullYear(), jobs = [];
    for (var i = 0; i < 4; i++) {
      jobs.push(fetch('news-archive-' + (y - i) + '.json?t=' + Date.now())
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { return j.items || []; })
        .catch(function () { return []; }));
    }
    Promise.all(jobs).then(function (parts) {
      // newest first: by date, then by publish time inside the day
      archive = [].concat.apply([], parts).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : (b.ts || 0) - (a.ts || 0); });
      loading = false;
      if (!archive.length) failed = true;
      draw();
    });
  }

  function mine() {
    var S = window.S || {}, set = {};
    (S.trades || []).forEach(function (t) { set[t.t] = 1; });
    (S.watch || []).forEach(function (t) { set[t] = 1; });
    return set;
  }
  function matches() {
    var ws = words(), my = filter === 'my' ? mine() : null;
    return (archive || []).filter(function (it) {
      if (filter === 'ca' && !(CA.test(it.t) || (it.g || []).indexOf('ca') > -1)) return false;
      if (filter === 'dv' && (it.g || []).indexOf('dv') < 0 && !/dividend/i.test(it.t)) return false;
      if (filter === 'rs' && (it.g || []).indexOf('rs') < 0) return false;
      if (my && !(it.k || []).some(function (t) { return my[t]; })) return false;
      if (!ws.length) return true;
      var hay = (it.t + ' ' + srcOf(it) + ' ' + (it.k || []).join(' ') + ' ' + (it.g || []).map(function (g) { return TOPIC[g] || g; }).join(' ')).toLowerCase();
      return ws.every(function (w) { return hay.indexOf(w) > -1; });
    });
  }
  // publisher: the saved name, else the name Google puts at the end of the headline, else the web address
  function srcOf(it) {
    if (it.s) return it.s;
    var m = String(it.t).match(/\s-\s([^-]{2,40})$/);
    if (m) return m[1].trim();
    try { return new URL(it.u).hostname.replace('www.', ''); } catch (e) { return 'the source'; }
  }
  function markText(text) {
    var ws = words().filter(function (w) { return w.length >= 2; });
    if (!ws.length) return esc(text);
    var re = new RegExp('(' + ws.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'ig'), out = '', last = 0, m;
    while ((m = re.exec(text))) {
      if (!m[0].length) { re.lastIndex++; continue; }
      out += esc(text.slice(last, m.index)) + "<mark style='background:rgba(var(--acc-rgb),.28);color:inherit;border-radius:3px;padding:0 2px'>" + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
    }
    return out + esc(text.slice(last));
  }
  function dateLabel(d) {
    var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], p = String(d).split('-');
    return p.length === 3 ? (+p[2]) + ' ' + m[+p[1] - 1] + ' ' + p[0] : d;
  }

  // one story as a card, built by the app's own news-card function so it looks the same as the main list
  function card(it, i) {
    var x = { title: it.t, url: it.u, date: it.d, src: srcOf(it) }, html;
    if (typeof window.newsRow3 === 'function') {
      html = window.newsRow3(x, i);
      html = html.replace(/(<div style='font-weight:700;line-height:1\.3;[^']*'>)([\s\S]*?)(<\/div>)/, function (all, a, b, c) { return a + markText(it.t) + c; });
    } else {
      html = "<div class='card'><a href='" + esc(it.u) + "' target='_blank' rel='noopener' style='color:var(--brand);font-weight:700'>" + markText(it.t) + "</a><div class='mute' style='font-size:12px;margin-top:6px'>" + esc(x.src) + '</div></div>';
    }
    var tk = (it.k || []).map(function (t) { return "<span class='chip'>" + esc(t) + '</span>'; }).join(' ');
    if (tk) html = html.replace(/<\/div>$/, "<div style='margin-top:8px'>" + tk + '</div></div>');
    return html;
  }

  function draw() {
    var box = document.querySelector('#nsr'), list = document.querySelector('#mlist'), st = document.querySelector('#nss');
    if (!box) return;
    var on = active();
    if (list) list.style.display = on ? 'none' : '';
    if (!on) {
      box.innerHTML = '';
      if (st) st.innerHTML = archive ? esc(archive.length + ' saved stories since ' + (archive.length ? dateLabel(archive[archive.length - 1].d) : '')) + " <button class='ghost' data-nsbrowse='1' style='margin-left:6px'>Browse all</button>" : (failed ? 'Saved news will appear after the next data update.' : 'Loading saved news...');
      return;
    }
    if (loading || (!archive && !failed)) { box.innerHTML = "<div class='mute' style='font-size:13px;padding:6px'>Loading saved news...</div>"; return; }
    if (failed) { box.innerHTML = "<div class='card mute' style='font-size:13px'>Saved news is not available yet. The first stories are saved the next time the data update runs.</div>"; return; }
    var res = matches(), n = archive.length;
    if (st) st.innerHTML = esc(res.length + ' of ' + n + ' saved stories, newest first') + (browse && !q.trim() && filter === 'all' ? " <button class='ghost' data-nsbrowse='0' style='margin-left:6px'>Back to latest</button>" : '');
    var html = '';
    res.slice(0, shown).forEach(function (it, i) { html += card(it, i); });
    if (!res.length) html += "<div class='card mute' style='font-size:13px'>No saved story matches. Try a shorter word, a company code like KCB, or a different filter.</div>";
    if (res.length > shown) html += "<button class='ghost' data-nsmore='1' style='width:100%;margin:4px 0 12px'>Show more (" + (res.length - shown) + ' left)</button>';
    box.innerHTML = html;
  }

  function chips() {
    return [['all', 'All'], ['ca', 'Corporate action'], ['dv', 'Dividends'], ['rs', 'Results'], ['my', 'My companies']].map(function (c) {
      return "<button data-nsf='" + c[0] + "' class='" + (filter === c[0] ? 'on' : '') + "'>" + c[1] + '</button>';
    }).join('');
  }

  function inject() {
    var h1 = document.querySelector('#app h1');
    if (!h1 || h1.textContent.trim() !== 'NSE news' || document.querySelector('#nsearch')) return;
    var list = document.querySelector('#mlist');
    if (!list) return;
    var c = document.createElement('div');
    c.id = 'nsearch'; c.className = 'card';
    c.innerHTML = "<b>Search saved news</b><div class='mute' style='font-size:12px;margin:4px 0 8px'>Every story is kept, so you can look back later. Try a word like levy, rights issue or KCB.</div>" +
      "<input id='nsq' type='search' placeholder='Search by keyword' autocomplete='off' style='width:100%' value='" + esc(q) + "'>" +
      "<div class='seg' id='nsf' style='margin-top:8px;flex-wrap:wrap'>" + chips() + "</div><div id='nss' class='mute' style='font-size:12px;margin-top:10px'></div>";
    var res = document.createElement('div');
    res.id = 'nsr';
    list.parentNode.insertBefore(c, list);
    list.parentNode.insertBefore(res, list);
    var t = null;
    c.addEventListener('input', function (e) {
      if (e.target.id !== 'nsq') return;
      e.stopPropagation();
      clearTimeout(t);
      t = setTimeout(function () { q = e.target.value; shown = 20; draw(); }, 150);
    });
    function onClick(e) {
      var f = e.target.closest && e.target.closest('[data-nsf]'), m = e.target.closest && e.target.closest('[data-nsmore]'), b = e.target.closest && e.target.closest('[data-nsbrowse]');
      if (!f && !m && !b) return;
      e.stopPropagation();
      if (f) { filter = f.getAttribute('data-nsf'); shown = 20; document.querySelector('#nsf').innerHTML = chips(); }
      else if (m) shown += 20;
      else browse = b.getAttribute('data-nsbrowse') === '1';
      draw();
    }
    c.addEventListener('click', onClick);
    res.addEventListener('click', onClick);
    load();
    draw();
  }

  if (window.__nseWatch) window.__nseWatch(inject);
  else new MutationObserver(inject).observe(document.body, { childList: true, subtree: true });
  inject();
})();
