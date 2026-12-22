(function () {
  /* Reads the "Lines" tab of the Page to Phrase sheet. */
  var SHEET_LIVE = 'https://docs.google.com/spreadsheets/d/1M2sRm-pwJTl4-x2Ht2OhwfA5PqVOJboLJjTg5KKwaDM/gviz/tq?tqx=out:csv&headers=1&sheet=Lines';
  var SET_SIZE = 12;
  var STARTER = [
    { line: "I don't think that's something for you to say when you ran away from home in high school.", img: "images/for_you_to.png", pats: [
      { p: "for + object pronoun + to-infinitive (for you to say)", m: "In the frame \"That's not something for you to say\", it calls out hypocrisy: the other person can't criticise this, because of their own past actions. Similar: \"You're not one to talk.\"",
        e: ["I don't think that's something for you to say when you always show up late.", "You're not one to talk. You haven't started your part yet either."],
        g: "\"for you to say\" = for + object pronoun + to-infinitive. \"you\" is the doer of \"to say\", and the whole phrase describes \"something\"." },
      { p: "when + contradicting fact (when you ran away…)", m: "Here \"when\" works like \"considering that\" or \"given that\". It brings in the fact that weakens the other person's point.",
        e: ["How can you lecture me on spending when you just bought a new phone?", "You're telling me to sleep early when you were up till 2 a.m.?"], g: "" },
      { p: "phrasal verb: run away (ran away from home)", m: "Phrasal verb: to leave home secretly or suddenly without permission, usually because of conflict or unhappiness.",
        e: ["He threatened to run away from home after an argument with his parents.", "Our cat ran away for two days and came back like nothing happened."], g: "" }
    ] }
  ];

  var KEY = 'line-by-line-known-v1', TABKEY = 'line-by-line-tab-v1';
  var known = {};
  try { known = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  function saveKnown() { try { localStorage.setItem(KEY, JSON.stringify(known)); } catch (e) {} }
  var tab = '0';
  try { tab = localStorage.getItem(TABKEY) || '0'; } catch (e) {}

  var lines = [], view = [], openKey = null, drafts = {}, shown = {};
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function keyOf(l) { return l.line.toLowerCase().trim(); }
  function isKnown(l) { return !!known[keyOf(l)]; }

  function parseCSV(text) {
    var out = [], row = [], f = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(f); out.push(row); row = []; f = '';
      } else f += c;
    }
    if (f !== '' || row.length) { row.push(f); out.push(row); }
    return out;
  }

  /* Google Drive share links become direct picture links. */
  function imgURL(u) {
    if (!u) return '';
    /* Just a file name: the picture is in the repo's language_loom/images folder. */
    if (!/^https?:\/\//i.test(u)) return /^[^\/\\]+\.(png|jpe?g|gif|webp|svg|avif)$/i.test(u) ? 'images/' + encodeURIComponent(u) : '';
    var m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{10,})/);
    return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1000' : u;
  }

  /* Rows become lines: a row with an empty Line joins the line above. */
  function toLines(table) {
    table = table.filter(function (r) { return r.some(function (c) { return c.trim(); }); });
    if (!table.length) return [];
    var h = table[0].map(function (c) { return c.trim().toLowerCase(); });
    var find = function (re) { for (var i = 0; i < h.length; i++) if (re.test(h[i])) return i; return -1; };
    var L = find(/^line|transcri|heard|quote/), P = find(/pattern|phrase|frame|expression/), M = find(/meaning|function/),
        E1 = find(/example\s*1|example$/), E2 = find(/example\s*2/), G = find(/grammar|note/),
        I = find(/image|picture|photo|scene/);
    if (L < 0 || P < 0) throw new Error('not the Lines tab');
    var out = [], cur = null, cell = function (r, i) { return i > -1 ? (r[i] || '').trim() : ''; };
    table.slice(1).forEach(function (r) {
      var line = cell(r, L);
      if (line) { cur = { line: line.replace(/^["“]|["”]$/g, ''), pats: [], img: imgURL(cell(r, I)) }; out.push(cur); }
      else if (cur && !cur.img) cur.img = imgURL(cell(r, I));
      if (!cur) return;
      var p = { p: cell(r, P), m: cell(r, M), e: [cell(r, E1), cell(r, E2)].filter(Boolean), g: cell(r, G) };
      if (p.p || p.m || p.e.length || p.g) cur.pats.push(p);
    });
    return out;
  }

  function tabItems() {
    var items = lines.map(function (l, i) { return { l: l, set: Math.floor(i / SET_SIZE) + 1 }; });
    if (tab === 'unknown') items = items.filter(function (x) { return !isKnown(x.l); });
    else items = items.filter(function (x) { return x.set === +tab + 1; });
    var words = $('q').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    items = items.filter(function (x) {
      var hay = (x.l.line + ' ' + x.l.pats.map(function (p) { return [p.p, p.m, p.e.join(' '), p.g].join(' '); }).join(' ')).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    });
    return items.filter(function (x) { return !isKnown(x.l); }).concat(items.filter(function (x) { return isKnown(x.l); }));
  }

  function renderTabs() {
    var n = Math.max(1, Math.ceil(lines.length / SET_SIZE)), html = '';
    if (tab !== 'unknown' && +tab >= n) tab = '0';
    for (var s = 0; s < n; s++) {
      var part = lines.slice(s * SET_SIZE, (s + 1) * SET_SIZE);
      html += '<button class="settab" type="button" role="tab" data-tab="' + s + '" aria-selected="' + (tab === String(s)) + '">Set ' + (s + 1) + '<small>' + part.filter(isKnown).length + '/' + part.length + '</small></button>';
    }
    html += '<button class="settab unk" type="button" role="tab" data-tab="unknown" aria-selected="' + (tab === 'unknown') + '">Unknown<small>' + lines.filter(function (l) { return !isKnown(l); }).length + '</small></button>';
    html += '<button class="settab" type="button" role="tab" data-tab="p45" aria-selected="' + (tab === 'p45') + '">45-Day Phrase Practice</button>';
    $('setTabs').innerHTML = html;
  }

  function refresh() {
    renderTabs();
    $('p45').hidden = tab !== 'p45';
    $('lineView').hidden = tab === 'p45';
    if (tab === 'p45') return;
    view = tabItems();
    var k = view.filter(function (x) { return isKnown(x.l); }).length;
    $('count').textContent = tab === 'unknown'
      ? view.length + ' lines still to learn, from all sets'
      : 'Set ' + (+tab + 1) + ' · ' + view.length + ' lines · ' + k + ' known';
    renderGrid(); renderDetail();
  }

  function renderGrid() {
    if (!view.length) {
      $('grid').innerHTML = '<p class="empty">' + ($('q').value.trim() ? 'No lines match your search.' : (tab === 'unknown' ? 'You know every line. Well done!' : 'No lines in this set yet.')) + '</p>';
      return;
    }
    var html = '', div = false;
    view.forEach(function (x, i) {
      var k = isKnown(x.l);
      if (k && !div && i > 0) { html += '<div class="divider">Known</div>'; div = true; }
      html += '<article class="tile' + (k ? ' known' : '') + (openKey === keyOf(x.l) ? ' active' : '') + '" data-i="' + i + '" tabindex="0" aria-label="Open line: ' + esc(x.l.line) + '">' +
        (tab === 'unknown' ? '<span class="tag">Set ' + x.set + '</span>' : '') +
        (x.l.img ? '<img class="thumb" src="' + esc(x.l.img) + '" alt="" loading="lazy" onerror="this.outerHTML=\'<div class=qm aria-hidden=true>&ldquo;</div>\'">' : '<div class="qm" aria-hidden="true">&ldquo;</div>') +
        '<p class="lineq">' + esc(x.l.line) + '</p>' +
        '<div class="chips">' + x.l.pats.map(function (p) { return '<span>' + esc(p.p) + '</span>'; }).join('') + '</div>' +
        '<div class="foot"><label class="known-toggle"><input type="checkbox" data-k="' + i + '"' + (k ? ' checked' : '') + '> I know this</label></div></article>';
    });
    $('grid').innerHTML = html;
  }

  function renderDetail() {
    var idx = -1;
    view.forEach(function (x, i) { if (keyOf(x.l) === openKey) idx = i; });
    if (idx < 0) { $('detail').hidden = true; $('detail').innerHTML = ''; return; }
    var l = view[idx].l, notes = l.pats.filter(function (p) { return p.g; });
    var html = '<div class="detail-top"><span class="heard">Heard it</span><div class="detail-nav">' +
      '<button class="btn" type="button" data-nav="-1"' + (view.length < 2 ? ' disabled' : '') + '>&larr; Back</button>' +
      '<button class="btn" type="button" data-nav="1"' + (view.length < 2 ? ' disabled' : '') + '>Next &rarr;</button>' +
      '<button class="btn" type="button" data-close>Close</button></div></div>' +
      (l.img ? '<figure class="scene"><img src="' + esc(l.img) + '" alt="Scene for this line" onerror="this.parentNode.remove()"></figure>' : '') +
      '<blockquote class="bigq">' + esc(l.line) + '</blockquote>';
    l.pats.forEach(function (p, j) {
      var id = openKey + '#' + j, isShown = !!shown[id];
      html += '<div class="pat"><h3><span class="num">' + (j + 1) + '</span>' + esc(p.p) + '</h3>' +
        (p.m ? '<p class="meaning">' + esc(p.m) + '</p>' : '') +
        (p.e.length ? '<div class="turn"><label for="t' + j + '">Your turn</label>' +
          '<textarea id="t' + j + '" data-d="' + esc(id) + '" placeholder="Make your own sentence with this pattern, say it out loud, then check.">' + esc(drafts[id] || '') + '</textarea>' +
          '<div class="row"><button class="btn" type="button" data-show="' + esc(id) + '" aria-expanded="' + isShown + '">' + (isShown ? 'Hide examples' : 'Show examples') + '</button></div></div>' +
          (isShown ? '<ul class="ex">' + p.e.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>' : '') : '') +
        '</div>';
    });
    if (notes.length) html += '<div class="gnote"><h4>Grammar note</h4>' + notes.map(function (p) { return '<p>' + esc(p.g).replace(/&quot;([^&]+?)&quot;/g, '<b>$1</b>') + '</p>'; }).join('') + '</div>';
    $('detail').innerHTML = html;
    $('detail').hidden = false;
  }

  function openAt(i, scroll) {
    openKey = keyOf(view[i].l);
    renderGrid(); renderDetail();
    if (scroll) $('detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('setTabs').addEventListener('click', function (e) {
    var b = e.target.closest('.settab'); if (!b) return;
    tab = b.getAttribute('data-tab'); openKey = null;
    try { localStorage.setItem(TABKEY, tab); } catch (err) {}
    refresh();
  });
  $('grid').addEventListener('click', function (e) {
    if (e.target.closest('.known-toggle')) return;
    var t = e.target.closest('.tile'); if (t) openAt(+t.getAttribute('data-i'), true);
  });
  $('grid').addEventListener('keydown', function (e) {
    var t = e.target.closest('.tile');
    if (t && e.target === t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openAt(+t.getAttribute('data-i'), true); }
  });
  $('grid').addEventListener('change', function (e) {
    var c = e.target.closest('input[data-k]'); if (!c) return;
    var l = view[+c.getAttribute('data-k')].l;
    if (c.checked) known[keyOf(l)] = 1; else delete known[keyOf(l)];
    saveKnown(); refresh();
  });
  $('detail').addEventListener('input', function (e) {
    var t = e.target.closest('textarea[data-d]'); if (t) drafts[t.getAttribute('data-d')] = t.value;
  });
  $('detail').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-close')) { openKey = null; renderGrid(); renderDetail(); return; }
    if (b.hasAttribute('data-show')) { var id = b.getAttribute('data-show'); shown[id] = !shown[id]; renderDetail(); return; }
    if (b.hasAttribute('data-nav')) {
      var idx = 0; view.forEach(function (x, i) { if (keyOf(x.l) === openKey) idx = i; });
      openAt((idx + +b.getAttribute('data-nav') + view.length) % view.length, false);
    }
  });
  $('q').addEventListener('input', refresh);

  /* After a refresh, reopen the 45-day tab right away, at the same scroll position. */
  var SCROLLKEY = 'line-by-line-scroll';
  window.addEventListener('pagehide', function () { try { sessionStorage.setItem(SCROLLKEY, window.scrollY); } catch (e) {} });
  if (tab === 'p45') {
    refresh();
    window.addEventListener('load', function () { try { window.scrollTo(0, +sessionStorage.getItem(SCROLLKEY) || 0); } catch (e) {} });
  }

  fetch(SHEET_LIVE + '&t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (text) {
      if (/^\s*</.test(text)) throw new Error('not csv');
      var got = toLines(parseCSV(text));
      if (!got.length) throw new Error('empty');
      lines = got; $('status').textContent = 'Live from your Google Sheet'; refresh();
    })
    .catch(function () { lines = STARTER; $('status').textContent = 'No Lines tab in your sheet yet, so this is the starter line.'; refresh(); });
})();
