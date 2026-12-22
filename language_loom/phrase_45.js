/* 45-Day Phrase Practice (a tab on Line by Line).
   To add a day, copy one block in DAYS, paste it below the last one and change the words. */
(function () {
  var DAYS = [
    { title: "Can't quite [verb]", type: "Semi-fixed frame",
      how: "Native speakers pair \"can't quite\" with thinking or speaking verbs to mean \"almost able to, but just missing the mark.\"",
      frame: "I can't quite [VERB] it.",
      use: "Polite hesitation when your brain is buffering.",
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
  var view = 'how';
  var box = document.getElementById('p45');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function howTo() {
    return '<h2>How to Practice These Notes</h2>' +
      '<p class="meaning">One phrase a day for 45 days. Learn it, swap the words, then say it out loud.</p>' +
      '<div class="pat"><h3><span class="num">1</span>The 3-swap drill</h3><p>Cover the swaps, look only at the frame (<b>I can\'t quite ___</b>) and say three versions out loud in under five seconds.</p></div>' +
      '<div class="pat"><h3><span class="num">2</span>Front-and-back flashcards</h3><p><b>Front:</b> You recognize an actor\'s face, but forgot the movie.<br><b>Back:</b> I can\'t quite place him.</p>' +
      '<p><b>Front:</b> You have an idea in your head, but the words are not coming.<br><b>Back:</b> I can\'t quite phrase it.</p>' +
      '<p><b>Front:</b> A friend asks why you like a song, and you are not sure how to say it.<br><b>Back:</b> I can\'t quite explain it.</p>' +
      '<p><b>Front:</b> Something feels different at home today, but you don\'t know what.<br><b>Back:</b> I can\'t quite put my finger on it.</p></div>' +
      '<div class="pat"><h3><span class="num">3</span>Audio shadowing</h3><p>Say the whole line at natural speed, linking the words: <b>Sorry, I can\'t quite phrase it, you know what I mean, right?</b></p><p>It sounds like "cant-quite" and "know-whadda-mean." For real human voices, search the phrase on <a href="https://youglish.com" target="_blank" rel="noopener">YouGlish</a>.</p></div>';
  }

  function practice(d) {
    return '<div class="pat"><h3><span class="num">1</span>The 3-swap drill</h3><p>Cover the swaps, look only at the frame (<b>' + esc(d.drill) + '</b>) and say three versions out loud in under five seconds.</p></div>' +
      '<div class="pat"><h3><span class="num">2</span>Front-and-back flashcards</h3>' +
      d.cards.map(function (c) { return '<p><b>Front:</b> ' + esc(c[0]) + '<br><b>Back:</b> ' + esc(c[1]) + '</p>'; }).join('') + '</div>' +
      '<div class="pat"><h3><span class="num">3</span>Audio shadowing</h3><p>Say the whole line at natural speed, linking the words: <b>' + esc(d.line) + '</b></p><p>It sounds like ' + esc(d.sounds) + ' For real human voices, search the phrase on <a href="https://youglish.com" target="_blank" rel="noopener">YouGlish</a>.</p></div>';
  }

  function day(i) {
    var d = DAYS[i];
    return '<h2>Day ' + (i + 1) + ': ' + esc(d.title) + '</h2><p class="meaning">' + esc(d.type) + '</p>' +
      '<div class="pat"><p><b>How it works:</b> ' + esc(d.how) + '</p><p><b>The frame:</b> ' + esc(d.frame) + '</p>' +
      '<p><b>Vibe / use:</b> ' + esc(d.use) + '</p><p><b>Common swaps:</b> ' + d.swaps.map(esc).join(' / ') + '</p>' +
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
    var b = e.target.closest('button[data-v]'); if (!b) return;
    var v = b.getAttribute('data-v'); view = v === 'how' ? v : +v; render();
  });
  box.addEventListener('input', function (e) {
    var t = e.target.closest('textarea[data-day]'); if (!t) return;
    saved[t.getAttribute('data-day')] = t.value;
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) {}
  });
  render();
})();
