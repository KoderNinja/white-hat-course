/* Ethical Edge platform logic shared by the dashboard, path pages, achievements and capstone.
   Pure functions over the progress state (window.EEProgress.state()). */
(function(root, factory){
  var api = factory(root.EECurriculum || (typeof require === 'function' ? require('./curriculum.js') : null));
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EEPlatform = api;
})(this, function(C){
  'use strict';
  var TERMINAL_IDS = {beginner: ['b-pwd', 'b-hidden', 'b-flag', 'b-nav', 'b-workspace', 'b-scope', 'b-identity'],
    advanced: ['a-ip', 'a-ping', 'a-dns', 'a-logs', 'a-count', 'a-find', 'a-chmod', 'a-ports', 'a-proc', 'a-curl', 'a-robots']};
  var RANGE_IDS = ['sqli', 'xss', 'auth', 'idor', 'misconfig', 'validation', 'access'];
  var LAB_TOTAL = 34, CLASSIC_RANGE = 6, PASS = 0.7;

  function count(o){ var n = 0; for (var k in (o || {})) if (o[k]) n++; return n; }
  function pct(a, b){ return b ? Math.round(a / b * 100) : 0; }
  function finalPassed(st, track){ var a = (st.assessments || {})['final-' + track]; return !!(a && a.total && a.best / a.total >= PASS); }
  function rangeVerified(st){ return RANGE_IDS.filter(function(id){ return ((st.range2 || {})[id] || {}).verified; }).length; }
  function terminalDone(st, lv){ var ids = lv ? TERMINAL_IDS[lv] : TERMINAL_IDS.beginner.concat(TERMINAL_IDS.advanced); return ids.filter(function(id){ return (st.terminal || {})[id]; }).length; }
  function modulesDone(st, track){ return C.PATHS[track].modules.filter(function(m){ return C.moduleDone(m, st); }).length; }

  /* Overall completion for the chosen path, weighted:
     path modules 50%, Cyber Range 15%, terminal challenges 15%, final assessment 10%, capstone 10%. */
  function overall(st){
    var track = st.track || 'beginner', mods = C.PATHS[track].modules;
    var termIds = track === 'beginner' ? TERMINAL_IDS.beginner : TERMINAL_IDS.beginner.concat(TERMINAL_IDS.advanced);
    var parts = {
      modules: modulesDone(st, track) / mods.length,
      range: rangeVerified(st) / RANGE_IDS.length,
      terminal: termIds.filter(function(id){ return (st.terminal || {})[id]; }).length / termIds.length,
      final: finalPassed(st, track) ? 1 : 0,
      capstone: ((st.capstone || {})[track] || {}).best >= 60 ? 1 : 0
    };
    var w = {modules: 50, range: 15, terminal: 15, final: 10, capstone: 10}, tot = 0;
    for (var k in w) tot += w[k] * parts[k];
    return {pct: Math.round(tot), parts: parts};
  }

  function currentModule(st){
    var track = st.track || 'beginner';
    return C.PATHS[track].modules.filter(function(m){ return !C.moduleDone(m, st); })[0] || null;
  }

  function recommend(st){
    var track = st.track || 'beginner', m = currentModule(st), page = track + '.html';
    if (!st.track) return {label: 'Choose your learning path', href: 'dashboard.html#onboard', why: 'Pick Beginner or Advanced, or take the placement test.'};
    if (m){
      var lesson = m.labs.filter(function(l){ return l.kind === 'lesson' && !((st.lessons || {})[l.id] || {}).done; })[0];
      if (!C.exerciseDone(m, st)){
        var ex = m.exercise, href = page + '#' + m.id;
        if (ex.type === 'terminal'){ var open = ex.ids.filter(function(id){ return !(st.terminal || {})[id]; })[0]; href = 'terminal.html?c=' + open; }
        if (ex.type === 'range') href = 'cyber-range.html?s=' + ex.id;
        return {label: m.id + ' · ' + m.title + ': practical exercise', href: href, why: m.exercise.prompt};
      }
      if (!C.checkPassed(m, st)) return {label: m.id + ' · ' + m.title + ': knowledge check', href: page + '#' + m.id, why: 'Score 70% or more to complete the module.'};
      if (lesson) return {label: 'Lesson ' + lesson.id + ': ' + lesson.label, href: 'lesson.html?id=' + encodeURIComponent(lesson.id), why: 'Go deeper with the full lesson for ' + m.id + '.'};
    }
    if (!finalPassed(st, track)) return {label: (track === 'beginner' ? 'Beginner' : 'Advanced') + ' final assessment', href: 'assessments.html#final-' + track, why: 'Pass with 70% to unlock the capstone.'};
    if (!((st.capstone || {})[track] || {}).best) return {label: 'Professional practice capstone', href: 'capstone.html', why: 'Run a full simulated security assessment and submit a report.'};
    if (track === 'beginner') return {label: 'Start the Advanced path', href: 'advanced.html', why: 'You have finished Foundations.'};
    return {label: 'Specialise: pick a career path', href: 'index.html#paths', why: 'Red team, blue team, web/bug bounty, IR and more.'};
  }

  function capstoneUnlocked(st, track){
    if (track === 'beginner') return finalPassed(st, 'beginner') || modulesDone(st, 'beginner') === C.beginner.length || finalPassed(st, 'advanced');
    return finalPassed(st, 'advanced');
  }

  var ACH = [
    {id: 'path', icon: '🧭', title: 'Pathfinder', desc: 'Choose a learning path.', test: function(s){ return !!s.track; }},
    {id: 'placement', icon: '📐', title: 'Know thyself', desc: 'Complete the placement assessment.', test: function(s){ return !!(s.assessments || {}).placement; }},
    {id: 'term1', icon: '⌨️', title: 'Hello, shell', desc: 'Solve your first terminal challenge.', test: function(s){ return terminalDone(s) >= 1; }},
    {id: 'termB', icon: '🐚', title: 'Terminal rookie', desc: 'Solve every beginner terminal challenge.', test: function(s){ return terminalDone(s, 'beginner') === TERMINAL_IDS.beginner.length; }},
    {id: 'termA', icon: '🛰️', title: 'Shell operator', desc: 'Solve every advanced terminal challenge.', test: function(s){ return terminalDone(s, 'advanced') === TERMINAL_IDS.advanced.length; }},
    {id: 'range1', icon: '🎯', title: 'First blood', desc: 'Verify your first Cyber Range scenario.', test: function(s){ return rangeVerified(s) >= 1; }},
    {id: 'clean', icon: '🧊', title: 'No hints needed', desc: 'Verify a Range scenario without revealing any hints.', test: function(s){ return RANGE_IDS.some(function(id){ var r = (s.range2 || {})[id] || {}; return r.verified && !r.hints; }); }},
    {id: 'rangeAll', icon: '🏆', title: 'Range master', desc: 'Verify all 7 Cyber Range scenarios.', test: function(s){ return rangeVerified(s) === RANGE_IDS.length; }},
    {id: 'classic', icon: '🧱', title: 'Warmed up', desc: 'Patch all 6 classic Range levels.', test: function(s, x){ return x && x.classicRange >= CLASSIC_RANGE; }},
    {id: 'mod1', icon: '📗', title: 'Module complete', desc: 'Complete any module (exercise + knowledge check).', test: function(s){ return C.allModules().some(function(m){ return C.moduleDone(m, s); }); }},
    {id: 'foundations', icon: '🧱', title: 'Solid foundations', desc: 'Complete all 8 Beginner modules.', test: function(s){ return modulesDone(s, 'beginner') === C.beginner.length; }},
    {id: 'researcher', icon: '🔬', title: 'Security researcher', desc: 'Complete all 12 Advanced modules.', test: function(s){ return modulesDone(s, 'advanced') === C.advanced.length; }},
    {id: 'gradB', icon: '🎓', title: 'Foundations graduate', desc: 'Pass the Beginner final assessment (70%+).', test: function(s){ return finalPassed(s, 'beginner'); }},
    {id: 'gradA', icon: '🥷', title: 'Ethical hacker', desc: 'Pass the Advanced final assessment (70%+).', test: function(s){ return finalPassed(s, 'advanced'); }},
    {id: 'perfect', icon: '💯', title: 'Flawless', desc: 'Score 100% on a final assessment.', test: function(s){ return ['beginner', 'advanced'].some(function(t){ var a = (s.assessments || {})['final-' + t]; return a && a.best === a.total; }); }},
    {id: 'labs10', icon: '🧪', title: 'Lab rat', desc: 'Mark 10 code labs done.', test: function(s){ return count(s.labs) >= 10; }},
    {id: 'lessons10', icon: '📚', title: 'Bookworm', desc: 'Complete 10 lessons.', test: function(s){ var n = 0; for (var k in (s.lessons || {})) if (s.lessons[k].done) n++; return n >= 10; }},
    {id: 'report', icon: '📝', title: 'First report', desc: 'Submit a capstone security report.', test: function(s){ return count(s.capstone) >= 1; }},
    {id: 'consultant', icon: '💼', title: 'Trusted consultant', desc: 'Score 85+ on a capstone engagement.', test: function(s){ for (var k in (s.capstone || {})) if (s.capstone[k].best >= 85) return true; return false; }}
  ];
  function achievements(st, extra){ return ACH.map(function(a){ return {id: a.id, icon: a.icon, title: a.title, desc: a.desc, got: !!a.test(st, extra)}; }); }

  return {TERMINAL_IDS: TERMINAL_IDS, RANGE_IDS: RANGE_IDS, LAB_TOTAL: LAB_TOTAL, PASS: PASS,
    overall: overall, currentModule: currentModule, recommend: recommend, capstoneUnlocked: capstoneUnlocked,
    finalPassed: finalPassed, rangeVerified: rangeVerified, terminalDone: terminalDone, modulesDone: modulesDone,
    achievements: achievements, count: count, pct: pct};
});
