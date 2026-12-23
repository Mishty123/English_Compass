/* 45-Day Phrase Practice (a tab on Line by Line).
   To add a day, copy one block in DAYS, paste it below the last one and change the words. */
(function () {
  var DAYS = [
    { title: "Can't quite [verb]", type: "Semi-fixed frame",
      how: "Native speakers pair \"can't quite\" with thinking or speaking verbs to mean \"almost able to, but just missing the mark.\"",
      frame: "I can't quite [VERB] (it / that / him / them / nothing).",
      use: "Polite hesitation when your brain is buffering.",
      after: [
        ["A pronoun or noun", "I can't quite reach <i>it</i> / <i>him</i> / <i>them</i> / <i>the top shelf</i>. I can't quite hear <i>you</i>."],
        ["Nothing at all", "Some verbs need no object: I can't quite <i>see</i>. It can't quite <i>fit</i>."],
        ["A clause or phrase", "I can't quite remember <i>where I left it</i>. I can't quite tell <i>if he's joking</i>."],
        ["A fixed phrase", "I can't quite put my finger on <i>it</i>. Here <i>it</i> is part of the phrase and doesn't change."]
      ],
      afterNote: "<i>It</i> and <i>that</i> are the most common, because you usually point back to something already mentioned: I can't quite explain <i>it</i>. But <i>me, you, him, her, us, them</i> all work when the verb takes a person as its object.",
      swaps: ["phrase", "explain", "place", "put my finger on"],
      end: "...you know what I mean? (check-in tag)",
      drill: "I can't quite ___",
      cards: [
        ["You recognize an actor's face, but forgot the movie.", "I can't quite place him."],
        ["You have an idea in your head, but the words are not coming.", "I can't quite phrase it."],
        ["A friend asks why you like a song, and you are not sure how to say it.", "I can't quite explain it."],
        ["Something feels different at home today, but you don't know what.", "I can't quite put my finger on it."]
      ],
      line: "Sorry, I can't quite phrase it, you know what I mean, right?",
      sounds: "\"cant-quite\" and \"know-whadda-mean.\"" }
  ];
  var TOTAL = 45, KEY = 'phrase45-examples-v1';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  /* Remember which page of the practice is open, so a refresh stays there. */
  var VIEWKEY = 'phrase45-view-v1', view = 'how', card = 0, flipped = false;
  try { var v0 = localStorage.getItem(VIEWKEY); if (v0 && v0 !== 'how' && DAYS[+v0]) view = +v0; } catch (e) {}
  var box = document.getElementById('p45');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function howTo() {
    return '<h2>How to Practice These Notes</h2>' +
      '<p class="meaning">One phrase a day for 45 days. Learn it, swap the words, then say it out loud.</p>' + practice(DAYS[0]);
  }

  function practice(d) {
    return '<div class="pat"><h3><span class="num">1</span>The 3-swap drill</h3><p>Cover the swaps, look only at the frame (<b>' + esc(d.drill) + '</b>) and say three versions out loud in under five seconds.</p></div>' +
      '<div class="pat"><h3><span class="num">2</span>Front-and-back flashcards</h3>' + flashcard(d) + '</div>' +
      '<div class="pat"><h3><span class="num">3</span>Audio shadowing</h3><p>Listen, then repeat at natural speed, linking the words: <b>' + esc(d.line) + '</b></p>' +
      ('speechSynthesis' in window ? '<p class="p45-row"><button type="button" class="btn" data-say="0.95">&#9654; Play</button><button type="button" class="btn" data-say="0.65">&#9654; Play slowly</button></p>' : '') +
      '<p>It sounds like ' + esc(d.sounds) + ' Play is a computer voice. For real human voices, search the phrase on <a href="https://youglish.com" target="_blank" rel="noopener">YouGlish</a>.</p></div>';
  }

  function flashcard(d) {
    var c = d.cards[card % d.cards.length];
    return '<div class="p45-card" aria-live="polite"><small>' + (flipped ? 'Back' : 'Front') + ' &middot; Card ' + (card % d.cards.length + 1) + ' of ' + d.cards.length + '</small><p>' + esc(c[flipped ? 1 : 0]) + '</p></div>' +
      '<p class="p45-row"><button type="button" class="btn" data-card="-1">&larr; Previous</button><button type="button" class="btn" data-flip>' + (flipped ? 'Show question' : 'Show answer') + '</button><button type="button" class="btn" data-card="1">Next &rarr;</button></p>';
  }

  /* Reads the line aloud with the best English voice this device has.
     Order: natural / neural / premium / enhanced, then Google US English (Chrome),
     then Google UK English, then Samantha / Ava, then any en-US, then any English. */
  var VOICE_ORDER = [/natural|neural|premium|enhanced/i, /google us english/i, /google uk english/i, /samantha|ava|allison|zoe/i];
  function bestVoice() {
    var list = speechSynthesis.getVoices();
    var us = list.filter(function (v) { return /^en[-_]US/i.test(v.lang); });
    var en = list.filter(function (v) { return /^en/i.test(v.lang); });
    for (var i = 0; i < VOICE_ORDER.length; i++) {
      var hit = us.concat(en).filter(function (v) { return VOICE_ORDER[i].test(v.name); })[0];
      if (hit) return hit;
    }
    return us[0] || en[0] || null;
  }
  function speakNow(text, rate) {
    var best = bestVoice();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = best ? best.lang : 'en-US'; u.rate = rate; if (best) u.voice = best;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function say(text, rate) {
    /* Chrome loads its voice list late, so wait for it on the very first click. */
    if (speechSynthesis.getVoices().length) { speakNow(text, rate); return; }
    var done = false;
    function go() { if (done) return; done = true; speakNow(text, rate); }
    speechSynthesis.addEventListener('voiceschanged', go, { once: true });
    setTimeout(go, 800);
  }
  if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged', function () { speechSynthesis.getVoices(); }); }

  /* What can come after the verb (optional per day). The text is trusted HTML written in DAYS above. */
  function afterHtml(d) {
    if (!d.after) return '';
    return '<p><b>After the verb:</b> what follows depends on the verb, and it isn&rsquo;t always <i>it</i>.</p><ul class="p45-after">' +
      d.after.map(function (a) { return '<li><b>' + esc(a[0]) + ':</b> ' + a[1] + '</li>'; }).join('') + '</ul>' +
      (d.afterNote ? '<p>' + d.afterNote + '</p>' : '');
  }

  function day(i) {
    var d = DAYS[i];
    return '<h2>Day ' + (i + 1) + ': ' + esc(d.title) + '</h2><p class="meaning">' + esc(d.type) + '</p>' +
      '<div class="pat"><p><b>How it works:</b> ' + esc(d.how) + '</p><p><b>The frame:</b> ' + esc(d.frame) + '</p>' +
      '<p><b>Vibe / use:</b> ' + esc(d.use) + '</p>' + afterHtml(d) + '<p><b>Common swaps:</b> ' + d.swaps.map(esc).join(' / ') + '</p>' +
      '<p><b>End chunk:</b> ' + esc(d.end) + '</p>' +
      '<div class="turn"><label for="p45ex">My example</label><textarea id="p45ex" data-day="' + i + '" placeholder="Write one sentence about your own day using the frame">' + esc(saved[i] || '') + '</textarea></div></div>' + practice(d);
  }

  function render() {
    var item = function (v, label) { return '<button type="button" data-v="' + v + '" aria-current="' + (String(view) === String(v)) + '">' + label + '</button>'; };
    var menu = item('how', 'How to Practice These Notes') +
      '<span class="p45-head">45 Days <small>' + DAYS.length + '/' + TOTAL + ' added</small></span>' +
      DAYS.map(function (d, i) { return item(i, 'Day ' + (i + 1) + ': ' + esc(d.title)); }).join('');
    box.innerHTML = '<nav class="p45-menu" aria-label="45-Day Phrase Practice">' + menu + '</nav><div class="p45-body">' + (view === 'how' ? howTo() : day(view)) + '</div>';
  }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var d = DAYS[view === 'how' ? 0 : view];
    if (b.hasAttribute('data-say')) { say(d.line, +b.getAttribute('data-say')); return; }
    if (b.hasAttribute('data-flip')) flipped = !flipped;
    else if (b.hasAttribute('data-card')) { card = (card + +b.getAttribute('data-card') + d.cards.length) % d.cards.length; flipped = false; }
    else if (b.hasAttribute('data-v')) {
      var v = b.getAttribute('data-v'); view = v === 'how' ? v : +v; card = 0; flipped = false;
      try { localStorage.setItem(VIEWKEY, v); } catch (err) {}
    } else return;
    var y = window.scrollY; render(); window.scrollTo(0, y);
  });
  box.addEventListener('input', function (e) {
    var t = e.target.closest('textarea[data-day]'); if (!t) return;
    saved[t.getAttribute('data-day')] = t.value;
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) {}
  });
  render();
})();
