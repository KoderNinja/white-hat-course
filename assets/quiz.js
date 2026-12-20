/* Shared interactive quiz renderer. Every answer gets an explanation of WHY, not just right/wrong.
   EEQuiz.render(el, questions, {onDone: function(score, total, byArea){}, title, retake:true}) */
(function(){
  var TYPES = {mc: 'Multiple choice', tf: 'True or false', vuln: 'Identify the vulnerability', code: 'Analyze the code', output: 'Interpret the output', fix: 'Choose the fix'};
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function render(el, qs, opts){
    opts = opts || {};
    var orig = qs;
    var answered = 0, score = 0, areas = {};
    el.innerHTML = '';
    var wrap = document.createElement('div'); wrap.className = 'qz'; el.appendChild(wrap);
    var foot = document.createElement('div'); foot.className = 'row'; foot.style.marginTop = '12px';
    foot.innerHTML = '<span class="qscore" aria-live="polite">0/' + qs.length + ' answered</span>';
    el.appendChild(foot);
    var scoreEl = foot.querySelector('.qscore');

    /* Shuffle answer order (except true/false) so the right answer is not always in the same slot. */
    qs = qs.map(function(q){
      if (q.type === 'tf' || opts.shuffle === false) return q;
      var idx = q.options.map(function(_, i){ return i; });
      for (var i = idx.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
      var c = {}; for (var k in q) c[k] = q[k];
      c.options = idx.map(function(i){ return q.options[i]; });
      c.answer = idx.indexOf(q.answer);
      if (q.why) c.why = idx.map(function(i){ return q.why[i]; });
      return c;
    });
    qs.forEach(function(q, qi){
      var box = document.createElement('div'); box.className = 'qq';
      var area = q.area || '';
      if (area){ areas[area] = areas[area] || {score: 0, total: 0}; areas[area].total++; }
      box.innerHTML = '<div class="qtype">' + (qi + 1) + ' · ' + esc(TYPES[q.type] || 'Question') + (area ? ' · ' + esc(area) : '') + '</div>' +
        '<div class="qtext">' + esc(q.q) + '</div>' + (q.code ? '<pre><code>' + esc(q.code) + '</code></pre>' : '') +
        '<div class="qopts" role="group" aria-label="Answers for question ' + (qi + 1) + '">' + q.options.map(function(o, i){ return '<button type="button" class="qopt" data-i="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>';
      wrap.appendChild(box);
      var btns = box.querySelectorAll('.qopt');
      [].forEach.call(btns, function(b){
        b.addEventListener('click', function(){
          var pick = +b.getAttribute('data-i'), ok = pick === q.answer;
          [].forEach.call(btns, function(x, i){ x.disabled = true; if (i === q.answer) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          b.setAttribute('aria-pressed', 'true');
          var exp = document.createElement('div'); exp.className = 'qexp' + (ok ? '' : ' bad');
          var whyPick = q.why && q.why[pick] ? '<div style="margin-top:4px">' + esc(q.why[pick]) + '</div>' : '';
          exp.innerHTML = (ok ? '<b>Correct.</b> ' : '<b>Not quite.</b> You chose "' + esc(q.options[pick]) + '". The answer is "' + esc(q.options[q.answer]) + '". ') + esc(q.explain) + (ok ? '' : whyPick);
          box.appendChild(exp);
          answered++; if (ok){ score++; if (area) areas[area].score++; }
          scoreEl.textContent = answered + '/' + qs.length + ' answered · ' + score + ' correct';
          if (answered === qs.length) finish();
        });
      });
    });

    function finish(){
      var pct = Math.round(score / qs.length * 100);
      scoreEl.innerHTML = '<b>Score: ' + score + '/' + qs.length + ' (' + pct + '%)</b>';
      if (opts.retake !== false){
        var r = document.createElement('button'); r.type = 'button'; r.className = 'btn btn-sm'; r.textContent = '↺ Retake';
        r.addEventListener('click', function(){ render(el, orig, opts); el.scrollIntoView({behavior: 'smooth', block: 'start'}); });
        foot.appendChild(r);
      }
      if (opts.onDone) opts.onDone(score, qs.length, areas);
    }
  }
  window.EEQuiz = {render: render, TYPES: TYPES};
})();
