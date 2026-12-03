(function () {
  /* Fast link: reads the shared sheet directly, so changes show within seconds. The published link is the backup. */
  var SHEET_LIVE = 'https://docs.google.com/spreadsheets/d/1M2sRm-pwJTl4-x2Ht2OhwfA5PqVOJboLJjTg5KKwaDM/gviz/tq?tqx=out:csv';
  var SHEET_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTrpIUySN68RcZKXgL9Q0P-gktLP2rfB4_NlL_A4tiYac9Ixehv3fBdF2g6f5O4MCcx6YzYQHNsdO0D/pub?output=csv';
  var SET_SIZE = 12;
  var STARTER = [
    ["I'm listening to you.", "I'm all ears.", "Informal; shows eager attention."],
    ["I'm feeling sick.", "I'm feeling under the weather.", "Used for mild illness, fatigue, or feeling slightly off, not serious sickness."],
    ["I'm not interested.", "It's not my cup of tea.", "Polite way to express personal preference or lack of taste for an activity or thing."],
    ["I'll think about it.", "I'll sleep on it.", "Specifically means delaying a decision until the next day to think clearly."],
    ["I'm not sure.", "I'm on the fence.", "Means you are undecided between two specific options or viewpoints."],
    ["He's lazy.", "He's a couch potato.", "Describes someone who spends too much time sitting and watching TV or screens, rather than general laziness."]
  ];

  /* Built-in dialogues for the starter phrases. Sheet columns Everyday and Funny win over these. */
  var DIALOGUES = {
    "i'm all ears": ["A: Can I tell you about my day? It was a lot. | B: Of course, I'm all ears.",
                     "A: Mom, I have a plan so I never have to do homework again. | B: Interesting. I'm all ears."],
    "i'm feeling under the weather": ["A: You're quiet today. Are you okay? | B: I'm feeling a bit under the weather, so I'll rest tonight.",
                     "A: Why are you wrapped in three blankets? | B: I'm feeling under the weather. And under the blankets, apparently."],
    "it's not my cup of tea": ["A: Do you want to watch the horror movie tonight? | B: Thanks, but horror isn't my cup of tea.",
                     "A: Want to try my new green smoothie? | B: It's not my cup of tea. Or my cup of anything, honestly."],
    "i'll sleep on it": ["A: Are you going to take the job offer? | B: It's a big decision. Let me sleep on it.",
                     "A: Should we adopt a third cat? | B: Let me sleep on it, if the two cats on my bed leave me any room."],
    "i'm on the fence": ["A: Are you coming to the party on Saturday? | B: I'm on the fence. I'll let you know tomorrow.",
                     "A: Pizza or biryani for dinner? | B: I'm on the fence. Can we just order both?"],
    "he's a couch potato": ["A: What did your brother do this weekend? | B: Nothing much. He's a couch potato; he watched movies all day.",
                     "A: Where's your husband? | B: On the sofa, as usual. He's such a couch potato, the cushions know his shape."]
  };
  function normKey(t) { return t.toLowerCase().replace(/[.!?,]+$/, '').trim(); }
  function dialoguesFor(r) {
    var d = DIALOGUES[normKey(r[1])] || ['', ''];
    return [r[4] || d[0], r[5] || d[1]];
  }
  function highlightIdiom(text, natural) {
    var core = natural.replace(/[.!?]+$/, '').trim();
    var words = core.split(/\s+/), cands = [];
    for (var k = 0; k <= words.length - 2; k++) cands.push(words.slice(k).join(' '));
    if (words.length === 1) cands.push(core);
    var lower = text.toLowerCase();
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i].toLowerCase(), at = c.length > 2 ? lower.indexOf(c) : -1;
      if (at > -1) return esc(text.slice(0, at)) + '<mark>' + esc(text.slice(at, at + c.length)) + '</mark>' + esc(text.slice(at + c.length));
    }
    return esc(text);
  }
  function dialogueHTML(text, label, cls, natural) {
    if (!text) return '';
    var lines = text.split(/\s*\|\s*|\n+/).filter(function (l) { return l.trim(); });
    return '<div class="dlg ' + cls + '"><span class="dlg-label">' + label + '</span>' + lines.map(function (l) {
      var m = l.match(/^\s*([A-Za-z]{1,12})\s*:\s*(.*)$/);
      return '<p><b>' + esc(m ? m[1] : '') + '</b><span>' + highlightIdiom(m ? m[2] : l, natural) + '</span></p>';
    }).join('') + '</div>';
  }

  /* Picture clues: matched against the natural idiom first, then the basic sentence. An Icon column in the sheet wins over these. */
  var ICONS = [
    [/all ears/, '👂'], [/under the weather/, '🌧️'], [/cup of tea/, '🍵'], [/sleep on it/, '🛌'],
    [/on the fence/, '🚧'], [/couch potato/, '🛋️'], [/piece of cake/, '🍰'], [/break the ice/, '🧊'],
    [/hit the (sack|hay)/, '🛏️'], [/hit the road/, '🛣️'], [/hit the books/, '📚'], [/cost an arm and a leg|arm and a leg/, '💸'],
    [/once in a blue moon/, '🌙'], [/spill the beans/, '🫘'], [/let the cat out/, '🐈'], [/raining cats and dogs/, '🌧️'],
    [/bite the bullet/, '🦷'], [/call it a day/, '🌇'], [/beat around the bush/, '🌳'], [/no pain,? no gain/, '💪'],
    [/in hot water/, '♨️'], [/cold feet/, '🥶'], [/over the moon/, '🌕'], [/on cloud nine/, '☁️'],
    [/butterflies/, '🦋'], [/head in the clouds/, '☁️'], [/hold your horses/, '🐎'], [/time flies/, '⏳'],
    [/in a nutshell/, '🥜'], [/the last straw/, '🌾'], [/hit the nail/, '🔨'], [/barking up the wrong tree/, '🐕'],
    [/a dime a dozen/, '🪙'], [/up in the air/, '🎈'], [/on the same page/, '📖'], [/back to square one/, '🔲'],
    [/burn the midnight oil/, '🕯️'], [/see eye to eye/, '👀'], [/keep an eye on/, '👁️'], [/a blessing in disguise/, '🎁'],
    [/get the ball rolling/, '⚽'], [/ball is in your court/, '🎾'], [/jump on the bandwagon/, '🚌'], [/on thin ice/, '🧊'],
    [/out of the blue/, '🌀'], [/rain check/, '☔'], [/under the table/, '🍽️'], [/the elephant in the room/, '🐘'],
    [/in the same boat/, '⛵'], [/red tape/, '📜'], [/costs? peanuts|for peanuts/, '🥜'], [/a penny for your thoughts/, '🪙'],
    [/sit tight/, '🪑'], [/on the ball/, '🏀'], [/pull someone's leg|pulling your leg/, '🦵'], [/break a leg/, '🎭'],
    [/the tip of my tongue/, '👅'], [/heart of gold|heart/, '💛'], [/hands are tied/, '🪢'], [/give (me )?a hand|lend a hand/, '🤝'],
    [/in the dark/, '🌑'], [/light at the end/, '💡'], [/fish out of water/, '🐟'], [/early bird/, '🐦'],
    [/night owl/, '🦉'], [/rings a bell/, '🔔'], [/sleep|bed|tired|beat/, '😴'], [/money|pay|cost|cheap|expensive/, '💰'],
    [/listen|hear/, '👂'], [/sick|ill|unwell|cold/, '🤒'], [/sure|decid|think/, '🤔'], [/lazy|tv|sofa/, '🛋️'],
    [/happy|glad|excited/, '😊'], [/sad|upset|down/, '😔'], [/angry|mad|annoyed/, '😠'], [/hurry|quick|fast|late/, '⏰'],
    [/eat|food|hungry/, '🍽️'], [/work|job|busy/, '💼'], [/easy|simple/, '🍰'], [/hard|difficult/, '⛰️'],
    [/talk|say|tell|speak/, '💬'], [/like|love/, '💛'], [/not interested|don't like/, '🙅']
  ];
  function iconFor(r) {
    if (r[3]) return r[3];
    var a = r[1].toLowerCase(), b = r[0].toLowerCase(), i;
    for (i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(a)) return ICONS[i][1];
    for (i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(b)) return ICONS[i][1];
    return '💬';
  }

  var KEY = 'everyday-idioms-known-v1', TABKEY = 'everyday-idioms-tab-v1';
  var known = {};
  try { known = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  function saveKnown() { try { localStorage.setItem(KEY, JSON.stringify(known)); } catch (e) {} }
  var tab = '0';
  try { tab = localStorage.getItem(TABKEY) || '0'; } catch (e) {}

  var rows = [], view = [], mode = 'list', allOpen = false, open = {}, ci = 0, flipped = false;
  var $ = function (id) { return document.getElementById(id); };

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

  function toRows(table) {
    table = table.filter(function (r) { return r.some(function (c) { return c.trim(); }); });
    if (!table.length) return [];
    var h = table[0].map(function (c) { return c.trim().toLowerCase(); });
    var find = function (re) { for (var i = 0; i < h.length; i++) if (re.test(h[i])) return i; return -1; };
    var b = find(/basic|plain|simple/), n = find(/natural|idiom|alternative|advanced/), t = find(/note|nuance|usage|meaning/), ic = find(/icon|emoji|picture|image/), ev = find(/every\s*day|daily/), fu = find(/funny|fun|humou?r/);
    var hasHeader = b > -1 || n > -1;
    if (b < 0) b = 0; if (n < 0) n = 1; if (t < 0) t = 2;
    return table.slice(hasHeader ? 1 : 0).map(function (r) {
      return [(r[b] || '').trim(), (r[n] || '').trim(), (r[t] || '').trim(), ic > -1 ? (r[ic] || '').trim() : '', ev > -1 ? (r[ev] || '').trim() : '', fu > -1 ? (r[fu] || '').trim() : ''];
    }).filter(function (r) { return r[0] || r[1]; });
  }

  function keyOf(r) { return (r[0] + '|' + r[1]).toLowerCase(); }
  function isKnown(r) { return !!known[keyOf(r)]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function setCount() { return Math.max(1, Math.ceil(rows.length / SET_SIZE)); }

  /* Items of the current tab, each with its set number. Known items go to the bottom. */
  function tabItems() {
    var items = rows.map(function (r, i) { return { r: r, set: Math.floor(i / SET_SIZE) + 1, i: i }; });
    if (tab === 'unknown') items = items.filter(function (x) { return !isKnown(x.r); });
    else items = items.filter(function (x) { return x.set === +tab + 1; });
    var words = $('q').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    items = items.filter(function (x) {
      var hay = x.r.slice(0, 3).join(' ').toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    });
    return items.filter(function (x) { return !isKnown(x.r); }).concat(items.filter(function (x) { return isKnown(x.r); }));
  }

  function renderTabs() {
    var n = setCount(), html = '';
    if (tab !== 'unknown' && +tab >= n) tab = '0';
    for (var s = 0; s < n; s++) {
      var part = rows.slice(s * SET_SIZE, (s + 1) * SET_SIZE);
      var k = part.filter(isKnown).length;
      html += '<button class="settab" type="button" role="tab" data-tab="' + s + '" aria-selected="' + (tab === String(s)) + '">Set ' + (s + 1) + '<small>' + k + '/' + part.length + '</small></button>';
    }
    var unk = rows.filter(function (r) { return !isKnown(r); }).length;
    html += '<button class="settab unk" type="button" role="tab" data-tab="unknown" aria-selected="' + (tab === 'unknown') + '">Unknown<small>' + unk + '</small></button>';
    $('setTabs').innerHTML = html;
  }

  function refresh() {
    renderTabs();
    view = tabItems();
    var k = view.filter(function (x) { return isKnown(x.r); }).length;
    $('count').textContent = (tab === 'unknown'
      ? view.length + ' phrases still to learn, from all sets'
      : 'Set ' + (+tab + 1) + ' · ' + view.length + ' phrases · ' + k + ' known');
    if (ci >= view.length) ci = 0;
    render();
  }

  function render() {
    if (mode === 'list') {
      if (!view.length) {
        $('listView').innerHTML = '<p class="empty">' + ($('q').value.trim() ? 'No phrases match your search.' : (tab === 'unknown' ? 'You know every phrase. Well done!' : 'No phrases in this set yet.')) + '</p>';
        return;
      }
      var html = '', shownDivider = false;
      view.forEach(function (x, i) {
        var k = isKnown(x.r), isOpen = allOpen || open[keyOf(x.r)];
        if (k && !shownDivider && i > 0) { html += '<div class="divider">Known</div>'; shownDivider = true; }
        html += '<article class="tile' + (k ? ' known' : '') + '" data-i="' + i + '" tabindex="0" aria-label="' + esc(x.r[0]) + ', tap to ' + (isOpen ? 'hide' : 'check') + '">' +
          (tab === 'unknown' ? '<span class="tag">Set ' + x.set + '</span>' : '') +
          '<div class="ico" aria-hidden="true">' + esc(iconFor(x.r)) + '</div>' +
          (isOpen
            ? '<div class="back"><p class="was">' + esc(x.r[0]) + '</p><p class="natural">' + esc(x.r[1]) + '</p>' + (x.r[2] ? '<p class="note">' + esc(x.r[2]) + '</p>' : '') + '</div>'
            : '<div class="front"><p class="basic">' + esc(x.r[0]) + '</p><p class="hint">Say it naturally, then tap</p></div>') +
          '<div class="foot"><label class="known-toggle"><input type="checkbox" data-k="' + i + '"' + (k ? ' checked' : '') + '> I know this</label></div>' +
          '</article>';
      });
      $('listView').innerHTML = html;
    } else {
      var x = view[ci];
      if (!x) { $('flash').innerHTML = '<p class="hint">No phrases here.</p>'; $('pos').textContent = ''; return; }
      var r = x.r, d = dialoguesFor(r);
      $('flash').classList.toggle('flipped', flipped);
      $('flash').innerHTML = '<div class="flash-in"><div class="ico" aria-hidden="true">' + esc(iconFor(r)) + '</div>' + (flipped
        ? '<p class="natural">' + esc(r[1]) + '</p>' + (r[2] ? '<p class="note">' + esc(r[2]) + '</p>' : '') +
          ((d[0] || d[1]) ? '<div class="dlgs">' + dialogueHTML(d[0], 'Everyday', 'every', r[1]) + dialogueHTML(d[1], 'Just for fun', 'fun', r[1]) + '</div>' : '') +
          '<p class="hint">Read both dialogues aloud, playing A and B · tap to flip back</p>'
        : '<p class="q">' + esc(r[0]) + '</p><p class="hint">Say the natural way out loud, then tap</p>') + '</div>';
      $('pos').textContent = (ci + 1) + ' / ' + view.length;
    }
  }

  $('setTabs').addEventListener('click', function (e) {
    var b = e.target.closest('.settab');
    if (!b) return;
    tab = b.getAttribute('data-tab'); ci = 0; flipped = false;
    try { localStorage.setItem(TABKEY, tab); } catch (err) {}
    refresh();
  });
  function toggleTile(t) {
    var r = view[+t.getAttribute('data-i')].r, k = keyOf(r);
    if (allOpen) { allOpen = false; $('showAll').textContent = 'Show all answers'; view.forEach(function (x) { open[keyOf(x.r)] = true; }); }
    open[k] = !open[k];
    render();
  }
  $('listView').addEventListener('click', function (e) {
    if (e.target.closest('.known-toggle')) return;
    var t = e.target.closest('.tile');
    if (t) toggleTile(t);
  });
  $('listView').addEventListener('keydown', function (e) {
    var t = e.target.closest('.tile');
    if (t && e.target === t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggleTile(t); }
  });
  $('listView').addEventListener('change', function (e) {
    var c = e.target.closest('input[data-k]');
    if (!c) return;
    var r = view[+c.getAttribute('data-k')].r;
    if (c.checked) known[keyOf(r)] = 1; else delete known[keyOf(r)];
    saveKnown(); refresh();
  });
  $('q').addEventListener('input', refresh);
  $('showAll').addEventListener('click', function () {
    allOpen = !allOpen; open = {};
    this.textContent = allOpen ? 'Hide all answers' : 'Show all answers';
    render();
  });
  Array.prototype.forEach.call(document.querySelectorAll('.seg button'), function (b) {
    b.addEventListener('click', function () {
      mode = b.getAttribute('data-mode');
      Array.prototype.forEach.call(document.querySelectorAll('.seg button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $('listView').hidden = mode !== 'list';
      $('cardView').hidden = mode !== 'cards';
      $('showAll').hidden = mode !== 'list';
      flipped = false; render();
    });
  });
  function flip() { flipped = !flipped; render(); }
  $('flash').addEventListener('click', flip);
  $('flash').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  $('next').addEventListener('click', function () { if (view.length) { ci = (ci + 1) % view.length; flipped = false; render(); } });
  $('prev').addEventListener('click', function () { if (view.length) { ci = (ci - 1 + view.length) % view.length; flipped = false; render(); } });
  $('shuffle').addEventListener('click', function () {
    for (var i = view.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = view[i]; view[i] = view[j]; view[j] = t; }
    ci = 0; flipped = false; render();
  });

  function useStarter(msg) { rows = STARTER.map(function (r) { return r.concat(['', '', '']); }); $('status').textContent = msg; refresh(); }
  function load(url) {
    return fetch(url + '&t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (text) {
        if (/^\s*</.test(text)) throw new Error('not csv');
        var got = toRows(parseCSV(text));
        if (!got.length) throw new Error('empty');
        return got;
      });
  }
  load(SHEET_LIVE)
    .catch(function () { return load(SHEET_CSV); })
    .then(function (got) { rows = got; $('status').textContent = 'Live from your Google Sheet'; refresh(); })
    .catch(function () { useStarter('Could not reach your sheet, so these are the starter phrases.'); });
})();
