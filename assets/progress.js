/* Ethical Edge progress tracking. Everything lives in this browser's localStorage. */
(function(){
  var KEY = 'ee-progress-v1', RANGE_KEY = 'wh-range-v1', RANGE_TOTAL = 6;

  function read(k){ try{ return JSON.parse(localStorage.getItem(k)) || {}; }catch(e){ return {}; } }
  function load(){
    var s = read(KEY);
    s.lessons = s.lessons || {};   // id -> {opened:ts, done:ts}
    s.labs = s.labs || {};         // lab id -> ts
    s.quizzes = s.quizzes || {};   // lesson id -> {seen:[idx], total:n}
    return s;
  }
  function save(s){ try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){} fire(); }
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
      if (done){ s.lessons[id].done = Date.now(); s.lessons[id].opened = s.lessons[id].opened || Date.now(); }
      else delete s.lessons[id].done;
      save(s);
    },
    labDone: function(id){ return !!load().labs[id]; },
    setLabDone: function(id, done){
      var s = load(); if (done) s.labs[id] = Date.now(); else delete s.labs[id]; save(s);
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
