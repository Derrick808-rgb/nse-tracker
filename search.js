// search.js: "Search saved news" box on the News tab.
// Every story the bot has collected is kept in news-archive-YYYY.json, so you can look back by keyword.
(function () {
  var CA = /result|profit|dividend|rights|warning|issue|acquisition|takeover|bond|AGM|loss|earnings/i; // same test the app uses for its "Corporate action" label
  var TOPIC = { ca: 'Corporate action', dv: 'Dividends', rs: 'Results', ipo: 'Listings', mk: 'Market', pol: 'Policy' };
  var archive = null, loading = false, failed = false;
  var q = '', filter = 'all', shown = 30;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function words() { return q.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 0; }); }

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
      archive = [].concat.apply([], parts).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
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
      var hay = (it.t + ' ' + (it.s || '') + ' ' + (it.k || []).join(' ') + ' ' + (it.g || []).map(function (g) { return TOPIC[g] || g; }).join(' ')).toLowerCase();
      return ws.every(function (w) { return hay.indexOf(w) > -1; });
    });
  }
  function mark(text) {
    var out = esc(text);
    words().forEach(function (w) {
      if (w.length < 2) return;
      var re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, "<mark style='background:rgba(61,255,170,.28);color:inherit;border-radius:3px;padding:0 2px'>$1</mark>");
    });
    return out;
  }
  function dateLabel(d) {
    var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], p = String(d).split('-');
    return p.length === 3 ? (+p[2]) + ' ' + m[+p[1] - 1] + ' ' + p[0] : d;
  }

  function draw() {
    var box = document.querySelector('#nsr');
    if (!box) return;
    if (loading || (!archive && !failed)) { box.innerHTML = "<div class='mute' style='font-size:12px'>Loading saved news...</div>"; return; }
    if (failed) { box.innerHTML = "<div class='mute' style='font-size:12px'>Saved news is not available yet. The first stories are saved the next time the data update runs.</div>"; return; }
    var all = archive, res = matches(), first = all.length ? all[all.length - 1].d : '', html = '';
    html += "<div class='mute' style='font-size:12px;margin:8px 0'>" + (q || filter !== 'all' ? res.length + ' of ' : '') + all.length + ' saved stories' + (first ? ' since ' + dateLabel(first) : '') + '</div>';
    res.slice(0, shown).forEach(function (it) {
      var tk = (it.k || []).map(function (t) { return "<span class='chip'>" + esc(t) + '</span>'; }).join(' ');
      html += "<div style='padding:8px 0;border-top:1px solid var(--line)'><a href='" + esc(it.u) + "' target='_blank' rel='noopener' style='color:var(--brand)'>" + mark(it.t) + "</a>" +
        "<div class='mute' style='font-size:12px;margin-top:4px'>" + esc(dateLabel(it.d)) + (it.s ? ' · ' + esc(it.s) : '') + (tk ? ' ' + tk : '') + '</div></div>';
    });
    if (!res.length) html += "<div class='mute' style='font-size:13px;padding:8px 0'>No saved story matches. Try a shorter word, a company code like KCB, or a different filter.</div>";
    if (res.length > shown) html += "<button class='ghost' data-nsmore='1' style='width:100%;margin-top:8px'>Show more (" + (res.length - shown) + ' left)</button>';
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
    var card = document.createElement('div');
    card.id = 'nsearch'; card.className = 'card';
    card.innerHTML = "<b>Search saved news</b><div class='mute' style='font-size:12px;margin:4px 0 8px'>Every story is kept, so you can look back later. Try a word like levy, rights issue or KCB.</div>" +
      "<input id='nsq' type='search' placeholder='Search by keyword' autocomplete='off' style='width:100%' value='" + esc(q) + "'>" +
      "<div class='seg' id='nsf' style='margin-top:8px;flex-wrap:wrap'>" + chips() + "</div><div id='nsr'></div>";
    list.parentNode.insertBefore(card, list);
    var t = null;
    card.addEventListener('input', function (e) {
      if (e.target.id !== 'nsq') return;
      e.stopPropagation();
      clearTimeout(t);
      t = setTimeout(function () { q = e.target.value; shown = 30; draw(); }, 150);
    });
    card.addEventListener('click', function (e) {
      var f = e.target.closest && e.target.closest('[data-nsf]'), m = e.target.closest && e.target.closest('[data-nsmore]');
      if (!f && !m) { return; }
      e.stopPropagation();
      if (f) { filter = f.getAttribute('data-nsf'); shown = 30; document.querySelector('#nsf').innerHTML = chips(); }
      else shown += 30;
      draw();
    });
    load();
    draw();
  }

  if (window.__nseWatch) window.__nseWatch(inject);
  else new MutationObserver(inject).observe(document.body, { childList: true, subtree: true });
  inject();
})();
