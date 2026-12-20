/* Ethical Edge progress tracking. Everything lives in this browser's localStorage. */
(function(){
  var KEY = 'ee-progress-v1', RANGE_KEY = 'wh-range-v1', RANGE_TOTAL = 6;

  function read(k){ try{ return JSON.parse(localStorage.getItem(k)) || {}; }catch(e){ return {}; } }
  function load(){
    var s = read(KEY);
    s.lessons = s.lessons || {};   // id -> {opened:ts, done:ts}
    s.labs = s.labs || {};         // lab id -> ts
    s.quizzes = s.quizzes || {};   // lesson id -> {seen:[idx], total:n}
    s.track = s.track || null;     // 'beginner' | 'advanced' (chosen on the dashboard)
    s.modules = s.modules || {};   // module id -> {check:{score,total,ts}, exercise:ts, done:ts}
    s.assessments = s.assessments || {}; // assessment id -> {best,last,total,attempts,ts,areas}
    s.terminal = s.terminal || {}; // terminal challenge id -> ts
    s.range2 = s.range2 || {};     // cyber range scenario id -> {exploited:ts, verified:ts, hints:n}
    s.capstone = s.capstone || {}; // engagement id -> {score, total, parts, ts}
    s.activity = s.activity || []; // newest first: {t, kind, id, label}
    return s;
  }
  function save(s){ try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){} fire(); }
  function log(s, kind, id, label){
    s.activity = (s.activity || []).filter(function(a){ return !(a.kind === kind && a.id === id); });
    s.activity.unshift({t: Date.now(), kind: kind, id: id, label: label || id});
    if (s.activity.length > 40) s.activity.length = 40;
  }
  /* Only plain JSON objects with known keys are accepted on import. */
  var IMPORT_KEYS = ['lessons','labs','quizzes','track','modules','assessments','terminal','range2','capstone','activity'];
  var listeners = [];
  function fire(){ listeners.forEach(function(f){ try{ f(); }catch(e){} }); }

  var P = {
    onChange: function(f){ listeners.push(f); },
    state: load,
    lesson: function(id){ return load().lessons[id] || {}; },
    openLesson: function(id){
      var s = load(); s.lessons[id] = s.lessons[id] || {};
      if (!s.lessons[id].opened){ s.lessons[id].opened = Date.now(); save(s); }
    },
    setLessonDone: function(id, done){
      var s = load(); s.lessons[id] = s.lessons[id] || {};
      if (done){ s.lessons[id].done = Date.now(); s.lessons[id].opened = s.lessons[id].opened || Date.now(); log(s, 'lesson', id); }
      else delete s.lessons[id].done;
      save(s);
    },
    labDone: function(id){ return !!load().labs[id]; },
    setLabDone: function(id, done){
      var s = load(); if (done){ s.labs[id] = Date.now(); log(s, 'lab', id); } else delete s.labs[id]; save(s);
    },
    /* ---- platform (dashboard / paths / terminal / range / assessments / capstone) ---- */
    track: function(){ return load().track; },
    setTrack: function(t){
      var s = load(); s.track = (t === 'beginner' || t === 'advanced') ? t : null;
      if (s.track) log(s, 'track', s.track, (s.track === 'beginner' ? 'Beginner' : 'Advanced') + ' path selected');
      save(s);
    },
    module: function(id){ return load().modules[id] || {}; },
    setModuleCheck: function(id, score, total, label){
      var s = load(), m = s.modules[id] = s.modules[id] || {};
      var prev = m.check || {};
      m.check = {score: Math.max(score, prev.score || 0), total: total, last: score, ts: Date.now()};
      log(s, 'check', id, label); save(s);
    },
    setModuleExercise: function(id, label){
      var s = load(), m = s.modules[id] = s.modules[id] || {};
      if (!m.exercise){ m.exercise = Date.now(); log(s, 'exercise', id, label); save(s); }
    },
    setModuleDone: function(id, done, label){
      var s = load(), m = s.modules[id] = s.modules[id] || {};
      if (done){ m.done = m.done || Date.now(); log(s, 'module', id, label); } else delete m.done;
      save(s);
    },
    recordAssessment: function(id, score, total, areas, label){
      var s = load(), a = s.assessments[id] = s.assessments[id] || {attempts: 0};
      a.attempts++; a.last = score; a.total = total; a.ts = Date.now();
      a.best = Math.max(a.best || 0, score); if (areas) a.areas = areas;
      log(s, 'assessment', id, label); save(s);
    },
    terminalDone: function(id){ return !!load().terminal[id]; },
    setTerminalDone: function(id, label){
      var s = load(); if (!s.terminal[id]){ s.terminal[id] = Date.now(); log(s, 'terminal', id, label); save(s); }
    },
    scenario: function(id){ return load().range2[id] || {}; },
    setScenario: function(id, field, label){
      var s = load(), r = s.range2[id] = s.range2[id] || {};
      if (field === 'hint'){ r.hints = (r.hints || 0) + 1; save(s); return; }
      if (!r[field]){ r[field] = Date.now(); if (field === 'verified') log(s, 'range', id, label); save(s); }
    },
    recordCapstone: function(id, result, label){
      var s = load(), prev = s.capstone[id] || {};
      result.ts = Date.now(); result.attempts = (prev.attempts || 0) + 1;
      result.best = Math.max(prev.best || 0, result.score);
      s.capstone[id] = result; log(s, 'capstone', id, label); save(s);
    },
    exportCode: function(){
      try{ return btoa(unescape(encodeURIComponent(JSON.stringify(load())))); }catch(e){ return ''; }
    },
    importCode: function(code){
      var obj;
      try{ obj = JSON.parse(decodeURIComponent(escape(atob(String(code).trim())))); }catch(e){ return false; }
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
      var clean = {};
      IMPORT_KEYS.forEach(function(k){ if (k in obj) clean[k] = obj[k]; });
      if (clean.track !== 'beginner' && clean.track !== 'advanced') clean.track = null;
      if (!Array.isArray(clean.activity)) clean.activity = [];
      ['lessons','labs','quizzes','modules','assessments','terminal','range2','capstone'].forEach(function(k){
        if (!clean[k] || typeof clean[k] !== 'object' || Array.isArray(clean[k])) clean[k] = {};
      });
      save(clean); return true;
    },
    quizSeen: function(id, idx, total){
      var s = load(); var q = s.quizzes[id] = s.quizzes[id] || {seen:[], total: total};
      q.total = total;
      if (q.seen.indexOf(idx) < 0){ q.seen.push(idx); save(s); }
    },
    range: function(){
      var r = read(RANGE_KEY), n = 0;
      for (var k in (r.patched || {})) if (r.patched[k]) n++;
      return {beaten: Math.min(n, RANGE_TOTAL), total: RANGE_TOTAL};
    },
    reset: function(){
      try{ localStorage.removeItem(KEY); localStorage.removeItem(RANGE_KEY); }catch(e){}
      fire();
    },
    /* "1.2plus-identity-logs" -> "1.2+", "C1-pentest-report" -> "C.1" */
    lessonForLab: function(labId){
      var n = labId.split('-')[0].replace('plus', '+');
      return /^C\d$/.test(n) ? 'C.' + n.slice(1) : n;
    }
  };
  window.EEProgress = P;

  /* ---- Auto-wire on-site lesson pages: <body data-lesson="2.9"> ---- */
  document.addEventListener('DOMContentLoaded', function(){
    var id = document.body.getAttribute('data-lesson');
    if (!id) return;
    P.openLesson(id);

    var qs = document.querySelectorAll('details.q');
    [].forEach.call(qs, function(d, i){
      d.addEventListener('toggle', function(){ if (d.open) P.quizSeen(id, i, qs.length); });
    });

    var main = document.querySelector('main .wrap') || document.querySelector('main');
    if (!main) return;
    var box = document.createElement('div');
    box.className = 'ee-done-box';
    box.innerHTML = '<div><b>Finished this lesson?</b><span class="ee-done-sub"></span></div><button type="button" class="btn btn-pri ee-done-btn"></button>';
    main.appendChild(box);
    var btn = box.querySelector('button'), sub = box.querySelector('.ee-done-sub');
    function render(){
      var done = !!P.lesson(id).done, q = load().quizzes[id];
      btn.textContent = done ? '✓ Completed (undo)' : 'Mark lesson complete';
      btn.setAttribute('aria-pressed', done ? 'true' : 'false');
      box.classList.toggle('is-done', done);
      sub.textContent = q && q.total ? ' Quiz answers checked: ' + q.seen.length + '/' + q.total + '.' : '';
    }
    btn.addEventListener('click', function(){ P.setLessonDone(id, !P.lesson(id).done); });
    P.onChange(render); render();
  });
})();

/* Lesson pages get step N of M + prev/next from assets/course.js. Load it if the page didn't. */
(function(){
  var me = document.currentScript && document.currentScript.src;
  if (!me || window.EECourse || document.querySelector('script[src*="course.js"]')) return;
  var s = document.createElement('script');
  s.src = me.replace(/progress\.js(\?.*)?$/, 'course.js');
  document.head.appendChild(s);
})();
