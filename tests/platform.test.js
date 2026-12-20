/* Automated tests for the Ethical Edge platform engines. Run: node --test tests/
   No dependencies: sql.js is vendored in assets/vendor/sqljs. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const A = (f) => path.join(ROOT, 'assets', f);
const T = require(A('terminal-engine.js'));
const R = require(A('range-engine.js'));
const C = require(A('curriculum.js'));
const Q = require(A('questions.js'));
const X = require(A('platform.js'));
const K = require(A('capstone.js'));
const initSqlJs = require(A('vendor/sqljs/sql-wasm.js'));

const sqlReady = initSqlJs({locateFile: (f) => A('vendor/sqljs/' + f)}).then((SQL) => R.init(SQL));

function out(t, line){ return t.run(line).lines.map((l) => l.segs ? l.segs.map((s) => s[0]).join('') : l[0]).join('\n'); }

/* ---------------- terminal ---------------- */
test('terminal: beginner commands work on the virtual filesystem', () => {
  const t = new T.Terminal();
  assert.equal(out(t, 'pwd'), '/home/student');
  assert.match(out(t, 'ls -a'), /\.secret_flag/);
  assert.doesNotMatch(out(t, 'ls'), /\.secret_flag/);
  out(t, 'mkdir -p lab/scans'); out(t, 'cd lab'); out(t, 'touch notes.txt');
  out(t, 'echo "scope > lab only" > notes.txt'); out(t, 'echo more >> notes.txt');
  assert.equal(out(t, 'cat notes.txt'), 'scope > lab only\nmore');
  assert.equal(out(t, 'whoami'), 'student');
  assert.equal(out(t, 'hostname'), 'edge-lab');
  out(t, 'cd ..'); assert.equal(out(t, 'pwd'), '/home/student');
  assert.match(out(t, 'help'), /Basics:/);
  assert.ok(t.run('clear').clear);
});

test('terminal: advanced commands produce realistic, educational output', () => {
  const t = new T.Terminal();
  assert.match(out(t, 'ip a'), /inet 10\.10\.0\.15\/24/);
  assert.match(out(t, 'ping -c 2 target.lab'), /2 packets transmitted, 2 received/);
  assert.equal(out(t, 'dig +short target.lab'), '10.10.0.20');
  assert.match(out(t, 'nslookup intranet.lab'), /Address: 10\.10\.0\.21/);
  assert.match(out(t, 'curl -I http://target.lab'), /Server: nginx\/1\.18\.0/);
  assert.equal(out(t, 'grep "Failed password" /var/log/auth.log | grep 203.0.113.42 | wc -l'), '6');
  assert.equal(out(t, 'find /opt -name "*.bak"'), '/opt/lab/backup/config.php.bak');
  out(t, 'chmod 600 ~/.ssh/id_rsa'); assert.match(out(t, 'ls -l ~/.ssh'), /-rw------- .* id_rsa\n/);
  out(t, 'chmod u+x ~/readme.txt'); assert.equal(t.node('/home/student/readme.txt').mode, '744');
  assert.match(out(t, 'ss -tulpn'), /0\.0\.0\.0:6379/);
  assert.match(out(t, 'netstat -tulpn'), /redis-server/);
  assert.match(out(t, 'ps aux'), /1337 .*kworkerd/);
});

test('terminal: helpful errors, suggestions and no host access', () => {
  const t = new T.Terminal();
  assert.match(out(t, 'cd nowhere'), /No such file or directory[\s\S]*ls/);
  assert.match(out(t, 'sl'), /Did you mean "ss"/);
  assert.match(out(t, 'cat /etc/shadow'), /Permission denied/);
  assert.match(out(t, 'echo x > /etc/passwd'), /Permission denied/);
  assert.match(out(t, 'curl https://example.com'), /External sites are blocked/);
  assert.match(out(t, 'ping 8.8.8.8'), /no internet access|packet loss/);
  assert.match(out(t, 'python3 -c "import os"'), /not available in the simulator/);
  assert.match(out(t, 'sudo id'), /not available/);
  assert.match(out(t, 'env'), /not available/);
  /* environment variables are never read from the host */
  assert.equal(out(t, 'echo $PATH $AWS_SECRET_ACCESS_KEY $HOME'), '  /home/student');
  assert.equal(out(t, 'echo $SECRET'), '');
  assert.match(out(t, 'cat $(whoami)'), /No such file/);
  assert.match(out(t, 'x'.repeat(600)), /too long/);
});

test('terminal: engine source never touches host execution APIs', () => {
  const src = fs.readFileSync(A('terminal-engine.js'), 'utf8');
  for (const bad of ['child_process', 'require(', 'eval(', 'new Function', 'process.env', 'XMLHttpRequest', 'fetch(', 'import(']) {
    assert.ok(!src.includes(bad), 'terminal engine must not use ' + bad);
  }
});

test('terminal: history, autocomplete and reset', () => {
  const t = new T.Terminal();
  out(t, 'pwd'); out(t, 'ls');
  assert.match(out(t, 'history'), /1  pwd\n  2  ls/);
  assert.equal(t.complete('wh').line, 'whoami ');
  assert.equal(t.complete('cat no').line, 'cat notes/');
  assert.deepEqual(t.complete('c').options.slice(0, 3), ['cat', 'cd', 'chmod']);
  out(t, 'mkdir junk'); out(t, 'reset');
  assert.equal(t.node('/home/student/junk'), null);
});

test('terminal: every challenge is solvable and tracked', () => {
  const t = new T.Terminal();
  const script = ['pwd', 'ls -a', 'cat .secret_flag', 'cd /var/log', 'cd ~', 'mkdir lab', 'touch lab/notes.txt', 'echo scope > lab/notes.txt',
    'whoami', 'hostname', 'submit edge-lab', 'submit 10.10.0.15', 'ping -c 3 target.lab', 'submit 10.10.0.25', 'submit 203.0.113.42', 'submit 6',
    'submit Summer2024!', 'chmod 600 .ssh/id_rsa', 'submit 6379', 'submit 1337', 'submit nginx/1.18.0', 'submit /admin-old'];
  script.forEach((l) => t.run(l));
  const missing = T.CHALLENGES.filter((c) => !t.solved[c.id]).map((c) => c.id);
  assert.deepEqual(missing, []);
  assert.match(out(t, 'submit wrong'), /not the answer/);
  assert.deepEqual([...X.TERMINAL_IDS.beginner, ...X.TERMINAL_IDS.advanced].sort(), T.CHALLENGES.map((c) => c.id).sort());
});

/* ---------------- cyber range ---------------- */
test('range: every scenario has the 10 required parts', () => {
  for (const s of R.scenarios) {
    for (const k of ['scenario', 'objectives', 'environment', 'steps', 'challenges', 'hints', 'expected', 'explanation', 'secureCode', 'legit']) {
      assert.ok(s[k] && (s[k].length || typeof s[k] === 'string'), s.id + ' missing ' + k);
    }
    assert.ok(s.vulnerableCode, s.id + ' needs vulnerable code');
  }
  assert.deepEqual(R.scenarios.map((s) => s.id), X.RANGE_IDS);
});

test('range: reference exploit works on vulnerable apps and the verification suite passes', async () => {
  await sqlReady;
  for (const s of R.scenarios) {
    const v = R.verify(s.id, s.solution);
    assert.ok(v.passed, s.id + ': ' + v.tests.filter((x) => !x.pass).map((x) => x.name).join('; '));
  }
});

test('range: verification fails without a working exploit', async () => {
  await sqlReady;
  for (const s of R.scenarios) assert.equal(R.verify(s.id, [s.start]).passed, false, s.id);
});

test('range: SQL injection runs against real SQLite and the secure version is parameterised', async () => {
  await sqlReady;
  const v = new R.Session('sqli', 'vulnerable');
  assert.equal(v.send({url: "/search?q='"}).res.status, 500);
  assert.match(v.send({url: "/search?q=' OR 1=1--"}).res.body, /Unreleased/);
  const s = new R.Session('sqli', 'secure');
  assert.equal(s.send({url: "/search?q='"}).res.status, 200);
  assert.doesNotMatch(s.send({url: "/search?q=' UNION SELECT username, password FROM users--"}).res.body, /FLAG/);
});

test('range: requests can never leave the sandbox', () => {
  for (const url of ['https://example.com/', 'http://169.254.169.254/', '//evil.test/x', 'file:///etc/passwd', 'javascript:alert(1)']) {
    assert.ok(R.buildRequest({url}).error, url + ' must be refused');
  }
  const src = fs.readFileSync(A('range-engine.js'), 'utf8');
  for (const bad of ['fetch(', 'XMLHttpRequest', 'child_process', 'eval(', 'new Function', 'WebSocket']) assert.ok(!src.includes(bad), 'range engine must not use ' + bad);
});

/* ---------------- curriculum, assessments, progress logic ---------------- */
const course = JSON.parse(fs.readFileSync(A('course.js'), 'utf8').split('/*COURSE-DATA*/')[1].split('/*END-COURSE-DATA*/')[0]);

test('curriculum: required modules, structure and valid references', () => {
  assert.deepEqual(C.beginner.map((m) => m.title), ['Introduction to Cybersecurity', 'Linux and Terminal Fundamentals', 'Networking Fundamentals', 'HTTP, DNS, and Web Technologies', 'Python for Cybersecurity', 'Introduction to Vulnerabilities', 'Web Security Fundamentals', 'Introductory Security Labs']);
  assert.equal(C.advanced.length, 12);
  const lessonIds = new Set(course.lessons.map((l) => l.id));
  const labIds = new Set(fs.readdirSync(path.join(ROOT, 'labs')));
  const termIds = new Set(T.CHALLENGES.map((c) => c.id));
  const used = new Set();
  for (const m of C.allModules()) {
    assert.ok(m.objectives.length >= 3 && m.concepts.length >= 3 && m.example.code && m.exercise && m.check.length >= 3 && m.labs.length, m.id + ' incomplete');
    if (C.beginner.includes(m)) assert.ok(m.glossary && m.glossary.length >= 3, m.id + ' needs a glossary for beginners');
    for (const l of m.labs) {
      if (l.kind === 'lesson') { assert.ok(lessonIds.has(l.id), m.id + ' lesson ' + l.id); used.add(l.id); }
      if (l.kind === 'lab') assert.ok(labIds.has(l.id), m.id + ' lab ' + l.id);
      if (l.kind === 'terminal') assert.ok(termIds.has(l.id), m.id + ' terminal ' + l.id);
      if (l.kind === 'range') assert.ok(R.get(l.id), m.id + ' range ' + l.id);
      if (l.kind === 'page') assert.ok(fs.existsSync(path.join(ROOT, l.id)), m.id + ' page ' + l.id);
    }
    if (m.exercise.type === 'terminal') m.exercise.ids.forEach((id) => assert.ok(termIds.has(id)));
    if (m.exercise.type === 'range') assert.ok(R.get(m.exercise.id));
    if (m.exercise.type === 'spot') m.exercise.answer.forEach((i) => assert.ok(i < m.exercise.code.length));
  }
  /* every existing lesson is placed in at least one module (no content dropped) */
  assert.deepEqual(course.lessons.map((l) => l.id).filter((id) => !used.has(id)), []);
});

test('assessments: question banks are well-formed and cover every type', () => {
  const all = [...Q.placement, ...Q.finals.beginner, ...Q.finals.advanced, ...C.allModules().flatMap((m) => m.check)];
  for (const q of all) {
    assert.ok(q.q && q.explain && q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length, q.q);
  }
  assert.deepEqual([...new Set(all.map((q) => q.type))].sort(), ['code', 'fix', 'mc', 'output', 'tf', 'vuln']);
  const areas = {}; Q.placement.forEach((q) => { areas[q.area] = (areas[q.area] || 0) + 1; });
  assert.deepEqual(Object.keys(areas).sort(), ['Linux', 'Networking', 'Programming', 'Security', 'Web']);
});

test('assessments: placement recommends a level', () => {
  const strong = {Linux: {score: 3, total: 3}, Networking: {score: 3, total: 3}, Programming: {score: 2, total: 3}, Web: {score: 3, total: 3}, Security: {score: 2, total: 3}};
  assert.equal(Q.recommend(13, 15, strong).level, 'advanced');
  const weak = {Linux: {score: 1, total: 3}, Networking: {score: 0, total: 3}, Programming: {score: 2, total: 3}, Web: {score: 1, total: 3}, Security: {score: 1, total: 3}};
  const r = Q.recommend(5, 15, weak);
  assert.equal(r.level, 'beginner'); assert.ok(r.review.includes('B3'));
});

test('platform: module completion, overall progress, recommendations, achievements', () => {
  const st = {track: 'beginner', lessons: {}, labs: {}, modules: {}, assessments: {}, terminal: {}, range2: {}, capstone: {}, activity: []};
  assert.equal(X.overall(st).pct, 0);
  assert.match(X.recommend(st).label, /B1/);
  st.modules.B1 = {exercise: 1, check: {score: 3, total: 3}};
  assert.ok(C.moduleDone(C.findModule('B1'), st));
  X.TERMINAL_IDS.beginner.forEach((id) => { st.terminal[id] = 1; });
  st.modules.B2 = {check: {score: 2, total: 4}};
  assert.ok(C.exerciseDone(C.findModule('B2'), st));
  assert.ok(!C.moduleDone(C.findModule('B2'), st), '50% check is not a pass');
  assert.ok(X.overall(st).pct > 0);
  assert.equal(X.capstoneUnlocked(st, 'beginner'), false);
  st.assessments['final-beginner'] = {best: 9, total: 12};
  assert.equal(X.capstoneUnlocked(st, 'beginner'), true);
  assert.equal(X.capstoneUnlocked(st, 'advanced'), false);
  const got = X.achievements(st).filter((a) => a.got).map((a) => a.id);
  for (const id of ['path', 'term1', 'termB', 'mod1', 'gradB']) assert.ok(got.includes(id), id);
});

/* ---------------- capstone ---------------- */
test('capstone: correct fixes verify, wrong fixes fail, scoring rewards accuracy', async () => {
  await sqlReady;
  for (const id of ['beginner', 'advanced']) {
    const eng = K.E[id], real = eng.findings.filter((f) => f.real);
    assert.ok(eng.findings.some((f) => !f.real), id + ' needs decoys');
    for (const f of real) f.fixes.forEach((fx, i) => assert.equal(K.verifyFinding(f, i).pass, fx.ok, id + '/' + f.id + ' fix ' + i));
    const perfect = {selected: {}, roe: true, summary: 'Overall risk is critical. Several high-severity issues let an attacker read or change sensitive data. Priority: fix the access control and injection problems first, then harden configuration and sessions.'};
    real.forEach((f) => { perfect.selected[f.id] = {category: f.category, severity: f.severity, impact: f.model, fix: f.fixes.findIndex((x) => x.ok)}; });
    assert.equal(K.score(id, perfect).total, 100);
    const sloppy = JSON.parse(JSON.stringify(perfect));
    const decoy = eng.findings.find((f) => !f.real);
    sloppy.selected[decoy.id] = {category: 'Injection', severity: 'High', impact: 'bad', fix: null};
    assert.ok(K.score(id, sloppy).parts.accuracy < 25);
    assert.match(K.reportMarkdown(id, perfect, K.score(id, perfect)), /## Executive summary[\s\S]*### 1\./);
  }
});

/* ---------------- pages ---------------- */
test('pages: every platform page exists and loads its scripts', () => {
  for (const p of ['dashboard', 'beginner', 'advanced', 'terminal', 'cyber-range', 'assessments', 'achievements', 'capstone']) {
    const html = fs.readFileSync(path.join(ROOT, p + '.html'), 'utf8');
    assert.match(html, /assets\/shell\.js/);
    for (const m of html.matchAll(/src="(assets\/[^"]+)"/g)) assert.ok(fs.existsSync(path.join(ROOT, m[1])), p + ' -> ' + m[1]);
  }
});
