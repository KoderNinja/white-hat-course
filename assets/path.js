/* Renders a learning path page (beginner.html / advanced.html): <body data-path="beginner"> */
(function(){
  var C = window.EECurriculum, P = window.EEProgress, X = window.EEPlatform, esc = window.EEShell.esc;
  var track = document.body.getAttribute('data-path'), path = C.PATHS[track];
  var root = document.getElementById('pathRoot'), course = window.EECourse;
  var TERM = window.EETerminalTitles || {};

  function lessonTitle(id){ var l = course && course.get(id); return l ? l.title : id; }
  function linkFor(l){
    if (l.kind === 'lesson'){ var c = course && course.get(l.id); return c ? course.url(c) : 'lesson.html?id=' + encodeURIComponent(l.id); }
    if (l.kind === 'lab') return 'labs.html#' + encodeURIComponent(l.id);
    if (l.kind === 'range') return 'cyber-range.html?s=' + encodeURIComponent(l.id);
    if (l.kind === 'terminal') return 'terminal.html?c=' + encodeURIComponent(l.id);
    return l.id;
  }
  function itemDone(l, st){
    if (l.kind === 'lesson') return !!((st.lessons || {})[l.id] || {}).done;
    if (l.kind === 'lab') return !!(st.labs || {})[l.id];
    if (l.kind === 'range') return !!((st.range2 || {})[l.id] || {}).verified;
    if (l.kind === 'terminal') return !!(st.terminal || {})[l.id];
    return false;
  }
  var KIND = {lesson: '📖 Lesson', lab: '🧪 Code lab', range: '🎯 Cyber Range', terminal: '⌨️ Terminal', page: '🧱 Practice'};
  function shuffle(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function header(){
    var st = P.state(), other = track === 'beginner' ? 'advanced' : 'beginner';
    var done = X.modulesDone(st, track), total = path.modules.length;
    return '<div class="kicker ' + (track === 'beginner' ? 'beg' : 'adv') + '">Path ' + (track === 'beginner' ? 'A' : 'B') + ' · ' + esc(path.label) + '</div>' +
      '<h1>' + esc(path.name) + '</h1><p class="sub">' + esc(path.blurb) + '</p>' +
      '<div class="panel accent ' + (track === 'beginner' ? 'beg' : 'adv') + '" id="pathHead"><div class="row" style="justify-content:space-between">' +
        '<div style="flex:1;min-width:220px"><div class="stat-n" id="pDone">' + done + '/' + total + '</div><div class="stat-l">modules complete</div><div class="bar"><i id="pBar" style="width:' + X.pct(done, total) + '%"></i></div></div>' +
        '<div class="row" id="pathActions"></div></div>' +
        '<p class="small muted" style="margin:12px 0 0">A module is complete when you finish its practical exercise <b>and</b> score at least 70% on its knowledge check. ' +
        (track === 'advanced' ? 'This path assumes the Beginner material. Unsure? <a href="assessments.html#placement">Take the placement test</a>.' : 'Already comfortable with Linux, networking and code? <a href="assessments.html#placement">Take the placement test</a> or jump to the <a href="advanced.html">Advanced path</a>.') + '</p></div>';
  }
  function renderActions(){
    var st = P.state(), el = document.getElementById('pathActions');
    if (st.track === track) el.innerHTML = '<span class="pill ' + (track === 'beginner' ? 'beg' : 'adv') + '">✓ Your current path</span>';
    else el.innerHTML = '<button class="btn ' + (track === 'beginner' ? 'btn-beg' : 'btn-adv') + '" type="button" id="makeMine">Make this my path</button>';
    var b = document.getElementById('makeMine');
    if (b) b.addEventListener('click', function(){ P.setTrack(track); window.EEShell.toast('Switched to the ' + path.label + ' path. Your progress in both paths is kept.'); });
  }

  function moduleHtml(m, i){
    var h = '<details class="mod" id="' + m.id + '" style="--c:var(' + path.color + ')">' +
      '<summary><span class="num">' + m.id + '</span><span><span class="mt">' + esc(m.title) + (m.isNew ? ' <span class="pill">new</span>' : '') + '</span><br><span class="ms">' + esc(m.summary) + ' · ' + esc(m.time) + '</span></span>' +
      '<span class="mstate" data-state="' + m.id + '"></span></summary><div class="mod-body">';
    h += '<h4>Learning objectives</h4><ul>' + m.objectives.map(function(o){ return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>';
    if (m.glossary) h += '<h4>Key terms (no jargon assumed)</h4><dl class="gloss">' + m.glossary.map(function(g){ return '<dt>' + esc(g[0]) + '</dt><dd>' + esc(g[1]) + '</dd>'; }).join('') + '</dl>';
    h += '<h4>Concepts</h4>' + m.concepts.map(function(c){ return '<p><b>' + esc(c[0]) + '.</b> ' + c[1] + '</p>'; }).join('');
    h += '<h4>Example</h4><p class="small muted">' + esc(m.example.caption) + '</p><pre><code>' + esc(m.example.code) + '</code></pre>';
    h += '<h4>Practical exercise</h4><p>' + esc(m.exercise.prompt) + '</p><div class="exbox" data-ex="' + m.id + '"></div>';
    h += '<h4>Knowledge check</h4><div class="kc" data-kc="' + m.id + '"></div>';
    h += '<h4>Labs and lessons</h4><ul class="list" data-labs="' + m.id + '"></ul>';
    h += '<div class="checklist" data-chk="' + m.id + '"></div></div></details>';
    return h;
  }

  function renderExercise(m, el){
    var ex = m.exercise, st = P.state();
    if (ex.type === 'terminal'){
      var titles = (window.EETerminal ? window.EETerminal.CHALLENGES : []).reduce(function(o, c){ o[c.id] = c.title; return o; }, {});
      el.innerHTML = '<ul class="list">' + ex.ids.map(function(id){ var ok = !!(st.terminal || {})[id];
        return '<li><span class="pill ' + (ok ? 'ok' : '') + '">' + (ok ? '✓' : '○') + '</span><a href="terminal.html?c=' + id + '">' + esc(titles[id] || id) + '</a></li>'; }).join('') + '</ul>' +
        '<a class="btn btn-sm" href="terminal.html?c=' + (ex.ids.filter(function(id){ return !(st.terminal || {})[id]; })[0] || ex.ids[0]) + '">Open the simulated terminal →</a>';
      return;
    }
    if (ex.type === 'range'){
      var r = (st.range2 || {})[ex.id] || {};
      el.innerHTML = '<div class="row"><span class="pill ' + (r.verified ? 'ok' : r.exploited ? 'warn' : '') + '">' + (r.verified ? '✓ verified' : r.exploited ? 'exploited, run the tests' : 'not started') + '</span>' +
        '<a class="btn btn-sm" href="cyber-range.html?s=' + ex.id + '">Open in the Cyber Range →</a></div>';
      return;
    }
    var done = !!((st.modules || {})[m.id] || {}).exercise;
    if (ex.type === 'match'){
      var rights = shuffle(ex.pairs.map(function(p){ return p[1]; }).filter(function(v, i, a){ return a.indexOf(v) === i; }));
      el.innerHTML = '<div class="grid" style="gap:8px">' + ex.pairs.map(function(p, i){
        return '<div class="req" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><label for="mx-' + m.id + '-' + i + '" style="font-family:var(--body);font-size:14px;color:var(--text)">' + esc(p[0]) + '</label><select id="mx-' + m.id + '-' + i + '"><option value="">Choose…</option>' +
          rights.map(function(r){ return '<option>' + esc(r) + '</option>'; }).join('') + '</select></div>'; }).join('') + '</div>' +
        '<div class="row" style="margin-top:10px"><button class="btn btn-sm btn-pri" type="button">Check matches</button><span class="small fb"></span></div>';
      el.querySelector('button').addEventListener('click', function(){
        var right = 0;
        ex.pairs.forEach(function(p, i){ var s = document.getElementById('mx-' + m.id + '-' + i); var ok = s.value === p[1]; s.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)'; if (ok) right++; });
        var fb = el.querySelector('.fb');
        if (right === ex.pairs.length){ fb.innerHTML = '<span style="color:var(--ok)">✓ All correct.</span>'; P.setModuleExercise(m.id, m.id + ' exercise'); }
        else fb.textContent = right + '/' + ex.pairs.length + ' correct. Red ones need another look.';
      });
      if (done) el.insertAdjacentHTML('afterbegin', '<p class="small" style="color:var(--ok)">✓ Completed. You can practise again below.</p>');
      return;
    }
    if (ex.type === 'spot'){
      el.innerHTML = '<div class="code" role="group" aria-label="Code lines, click to select" style="white-space:normal;padding:8px 0">' + ex.code.map(function(line, i){
        return '<button type="button" class="spotl" data-i="' + i + '" aria-pressed="false" style="display:block;width:100%;text-align:left;background:none;border:0;border-left:3px solid transparent;color:inherit;font:inherit;padding:2px 12px;cursor:pointer;white-space:pre"><span style="opacity:.45">' + ('  ' + (i + 1)).slice(-2) + '  </span>' + esc(line || ' ') + '</button>'; }).join('') + '</div>' +
        '<div class="row"><button class="btn btn-sm btn-pri" type="button" data-go>Check my selection</button><span class="small fb"></span></div><div class="qexp" hidden></div>';
      var sel = {};
      [].forEach.call(el.querySelectorAll('.spotl'), function(b){
        b.addEventListener('click', function(){ var i = b.getAttribute('data-i'); sel[i] = !sel[i]; b.setAttribute('aria-pressed', sel[i] ? 'true' : 'false'); b.style.borderLeftColor = sel[i] ? 'var(--accent)' : 'transparent'; b.style.background = sel[i] ? 'rgba(245,183,73,.12)' : 'none'; });
      });
      el.querySelector('[data-go]').addEventListener('click', function(){
        var picked = Object.keys(sel).filter(function(k){ return sel[k]; }).map(Number).sort(), want = ex.answer.slice().sort();
        var ok = picked.length === want.length && picked.every(function(v, i){ return v === want[i]; });
        var fb = el.querySelector('.fb'), e = el.querySelector('.qexp');
        if (ok){ fb.innerHTML = '<span style="color:var(--ok)">✓ Correct.</span>'; P.setModuleExercise(m.id, m.id + ' exercise'); }
        else fb.textContent = picked.length ? 'Not quite. ' + (picked.filter(function(v){ return want.indexOf(v) >= 0; }).length) + ' of your picks are right, ' + want.length + ' line(s) needed.' : 'Select at least one line.';
        if (ok || picked.length){ e.hidden = !ok; e.innerHTML = '<b>Why:</b> ' + esc(ex.explain); }
      });
      if (done) el.insertAdjacentHTML('afterbegin', '<p class="small" style="color:var(--ok)">✓ Completed.</p>');
      return;
    }
    if (ex.type === 'fill'){
      el.innerHTML = '<pre><code>' + esc(ex.code) + '</code></pre>' + ex.blanks.map(function(b, i){
        return '<div class="req" style="margin-bottom:8px"><label for="fx-' + m.id + '-' + i + '">' + esc(b[0]) + '</label><input type="text" id="fx-' + m.id + '-' + i + '" spellcheck="false" autocomplete="off"></div>'; }).join('') +
        '<div class="row"><button class="btn btn-sm btn-pri" type="button" data-go>Check</button><button class="btn btn-sm" type="button" data-show>Show answers</button><span class="small fb"></span></div>';
      el.querySelector('[data-go]').addEventListener('click', function(){
        var right = 0;
        ex.blanks.forEach(function(b, i){ var inp = document.getElementById('fx-' + m.id + '-' + i); var ok = b[1].test(inp.value.trim()); inp.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)'; if (ok) right++; });
        var fb = el.querySelector('.fb');
        if (right === ex.blanks.length){ fb.innerHTML = '<span style="color:var(--ok)">✓ All indicators extracted.</span>'; P.setModuleExercise(m.id, m.id + ' exercise'); }
        else fb.textContent = right + '/' + ex.blanks.length + ' correct.';
      });
      el.querySelector('[data-show]').addEventListener('click', function(){ ex.blanks.forEach(function(b, i){ document.getElementById('fx-' + m.id + '-' + i).placeholder = b[2]; }); el.querySelector('.fb').textContent = 'Answers shown as placeholders. Type them in to complete the exercise.'; });
      if (done) el.insertAdjacentHTML('afterbegin', '<p class="small" style="color:var(--ok)">✓ Completed.</p>');
    }
  }

  function refresh(){
    var st = P.state(), done = X.modulesDone(st, track), total = path.modules.length;
    document.getElementById('pDone').textContent = done + '/' + total;
    document.getElementById('pBar').style.width = X.pct(done, total) + '%';
    renderActions();
    path.modules.forEach(function(m){
      var exOk = C.exerciseDone(m, st), ck = ((st.modules || {})[m.id] || {}).check, ckOk = C.checkPassed(m, st), all = exOk && ckOk;
      var det = document.getElementById(m.id); det.classList.toggle('done', all);
      det.querySelector('[data-state]').innerHTML = all ? '<span class="pill ok">✓ complete</span>' : '<span class="pill">' + ((exOk ? 1 : 0) + (ckOk ? 1 : 0)) + '/2</span>';
      det.querySelector('[data-chk]').innerHTML =
        '<span class="pill ' + (exOk ? 'ok' : '') + '">' + (exOk ? '✓' : '○') + ' exercise</span>' +
        '<span class="pill ' + (ckOk ? 'ok' : ck ? 'warn' : '') + '">' + (ckOk ? '✓' : '○') + ' knowledge check' + (ck ? ' (best ' + ck.score + '/' + ck.total + ')' : '') + '</span>' +
        '<span class="pill ' + (all ? 'ok' : '') + '">' + (all ? '✓ module complete' : 'module incomplete') + '</span>';
      det.querySelector('[data-labs]').innerHTML = m.labs.map(function(l){
        var ok = itemDone(l, st);
        return '<li><span class="pill ' + (ok ? 'ok' : '') + '" style="min-width:26px;text-align:center">' + (ok ? '✓' : '·') + '</span><span><span class="small muted">' + KIND[l.kind] + '</span> <a href="' + esc(linkFor(l)) + '">' + esc(l.kind === 'lesson' ? l.id + ' ' + lessonTitle(l.id) : l.label) + '</a></span></li>';
      }).join('');
      var exEl = det.querySelector('[data-ex]');
      if (m.exercise.type === 'terminal' || m.exercise.type === 'range') renderExercise(m, exEl);
    });
  }

  root.innerHTML = header() + '<h2>Modules</h2><div class="mods">' + path.modules.map(moduleHtml).join('') + '</div>' +
    '<h2>Finish the path</h2><div class="grid g2">' +
    '<a class="panel" href="assessments.html#final-' + track + '" style="text-decoration:none"><h3>📝 ' + esc(path.label) + ' final assessment</h3><p class="muted small">Mixed question types with explanations. Pass with 70% to unlock the capstone.</p></a>' +
    '<a class="panel" href="capstone.html" style="text-decoration:none"><h3>💼 Professional practice capstone</h3><p class="muted small">A simulated security assessment of a fictional company, scored on accuracy, understanding, explanations, remediation and report quality.</p></a></div>';

  path.modules.forEach(function(m){
    var det = document.getElementById(m.id);
    renderExercise(m, det.querySelector('[data-ex]'));
    window.EEQuiz.render(det.querySelector('[data-kc]'), m.check, {onDone: function(score, total){
      P.setModuleCheck(m.id, score, total, m.id + ' knowledge check');
      if (score / total >= C.PASS) window.EEShell.toast(m.id + ' knowledge check passed (' + score + '/' + total + ').');
    }});
    det.addEventListener('toggle', function(){ if (det.open) try{ history.replaceState(null, '', '#' + m.id); }catch(e){} });
  });
  refresh();
  P.onChange(refresh);
  var h = location.hash.slice(1);
  var target = h && document.getElementById(h);
  if (!target){ var cm = path.modules.filter(function(m){ return !C.moduleDone(m, P.state()); })[0]; target = cm && document.getElementById(cm.id); }
  if (target && target.tagName === 'DETAILS'){ target.open = true; if (h) setTimeout(function(){ target.scrollIntoView({block: 'start'}); }, 50); }
})();
