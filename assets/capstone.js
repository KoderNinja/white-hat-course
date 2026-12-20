/* Ethical Edge professional practice capstone: engagements (fictional organisations), automated
   fix verification and report scoring. Node-testable (module.exports) and browser (window.EECapstone).
   Verification is real: fixes mapped to a Cyber Range scenario replay the exploit against that
   scenario's vulnerable or secure implementation; config fixes are run through a linter; the SSRF
   fix is exercised against a payload list. */
(function(root, factory){
  var api = factory(root.EERange || (typeof require === 'function' ? require('./range-engine.js') : null));
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EECapstone = api;
})(this, function(R){
  'use strict';
  var CATEGORIES = ['Injection', 'Cross-site scripting', 'Broken access control', 'Authentication / session failure', 'Security misconfiguration', 'Input validation / business logic', 'Server-side request forgery', 'Not a vulnerability'];
  var SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

  /* ---------- config linters used to verify configuration fixes ---------- */
  function lintBucket(policy){
    var p; try{ p = JSON.parse(policy); }catch(e){ return [{name: 'Policy is valid JSON', pass: false}]; }
    var st = [].concat(p.Statement || []), pub = st.filter(function(s){ return s.Effect === 'Allow' && (s.Principal === '*' || (s.Principal && s.Principal.AWS === '*')); });
    var acts = []; pub.forEach(function(s){ acts = acts.concat(s.Action || []); });
    return [
      {name: 'Policy is valid JSON', pass: true},
      {name: 'No anonymous write (s3:PutObject / s3:* for Principal *)', pass: !acts.some(function(a){ return /PutObject|s3:\*|^\*$/.test(a); })},
      {name: 'No anonymous listing (s3:ListBucket for Principal *)', pass: !acts.some(function(a){ return /ListBucket/.test(a); })},
      {name: 'No anonymous read of patient documents', pass: !pub.some(function(s){ return [].concat(s.Resource || []).some(function(r){ return /records|\*$/.test(r) && !/public-assets\/\*$/.test(r); }); })}
    ];
  }
  function lintCompose(yaml){
    var exposed = /ports:\s*\n\s*-\s*"?(0\.0\.0\.0:)?6379:6379/.test(yaml), auth = /requirepass\s+\S+|REDIS_PASSWORD/.test(yaml);
    return [{name: 'Redis is not published on all interfaces', pass: !exposed}, {name: 'Redis requires authentication', pass: auth}];
  }
  /* SSRF filters: the three remediation options, implemented for real. */
  var DNS = {'images.northwind-cdn.lab': '203.0.113.10', 'evil-rebind.lab': '127.0.0.1', 'meta.lab': '169.254.169.254'};
  function ipOf(host){ host = host.replace(/^\[|\]$/g, ''); if (/^[\d.]+$/.test(host)){ var p = host.split('.').map(Number); if (p.length === 2) return '127.0.0.' + p[1]; return host; } if (host === '::1') return '::1'; if (/^0x/i.test(host)) return '127.0.0.1'; return DNS[host] || null; }
  function isPrivate(ip){ return !ip || ip === '::1' || /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.)/.test(ip); }
  var SSRF_FILTERS = {
    blocklist: function(u){ return !/localhost|127\.0\.0\.1/.test(u); },
    httpsOnly: function(u){ return /^https:\/\//.test(u); },
    resolve: function(u){ var m = /^https?:\/\/([^\/:]+|\[[^\]]+\])/.exec(u); if (!m) return false; var ip = ipOf(m[1]); return !isPrivate(ip) && m[1] === 'images.northwind-cdn.lab'; }
  };
  var SSRF_PAYLOADS = ['http://169.254.169.254/latest/meta-data/', 'http://127.1:6379/', 'http://[::1]/admin', 'https://evil-rebind.lab/', 'http://0x7f000001/', 'https://meta.lab/'];
  function verifySsrf(filter){
    var f = SSRF_FILTERS[filter], tests = SSRF_PAYLOADS.map(function(u){ return {name: 'Blocks ' + u, pass: !f(u)}; });
    tests.push({name: 'Still allows https://images.northwind-cdn.lab/logo.png', pass: f('https://images.northwind-cdn.lab/logo.png')});
    return tests;
  }

  /* ---------- engagements ---------- */
  var E = {
    beginner: {
      id: 'beginner', org: 'Harbor Bakery Online', level: 'Beginner engagement',
      brief: 'Harbor Bakery (fictional) sells cakes online and takes custom orders. Their part-time developer is worried after a competitor was breached. You have been hired to review a copy of their application code and settings, which they have provided in an isolated review environment. No live systems are involved.',
      scope: ['In scope: the provided source files app.py and settings.py, and the Cyber Range mock apps used for verification', 'Out of scope: any real website, staff, payment provider or hosting account', 'Deliverable: a findings report with impact and remediation for each issue'],
      artifacts: {
        'app.py': ['from flask import Flask, request, render_template', 'from werkzeug.security import generate_password_hash', '', '@app.route("/search")', 'def search():', '    q = request.args.get("q", "")', '    rows = db.execute("SELECT name, price FROM cakes WHERE name LIKE \'%" + q + "%\'").fetchall()', '    return render_template("results.html", q=q, rows=rows)', '', '@app.route("/order/<int:order_id>")', '@login_required', 'def order(order_id):', '    o = Order.query.get_or_404(order_id)', '    return render_template("order.html", order=o)', '', '@app.post("/review")', 'def review():', '    db.execute("INSERT INTO reviews(text) VALUES (?)", (request.form["text"],))', '    return redirect("/reviews")', '', '@app.get("/reviews")', 'def reviews():', '    items = "".join("<li>" + r.text + "</li>" for r in Review.query.all())', '    return "<ul>" + items + "</ul>"', '', '@app.post("/cart/add")', 'def cart_add():', '    qty = float(request.form["qty"])', '    price = float(request.form["price"])', '    session["cart"].append((request.form["item"], qty, price))', '', 'def create_user(email, pw):', '    db.add(User(email=email, pw_hash=generate_password_hash(pw)))'],
        'settings.py': ['import os', 'DEBUG = True', 'SECRET_KEY = os.environ["SECRET_KEY"]', 'SESSION_COOKIE_HTTPONLY = True', 'SESSION_COOKIE_SECURE = True', 'SEND_FILE_MAX_AGE_DEFAULT = 3600']
      },
      findings: [
        {id: 'sqli', artifact: 'app.py', line: 7, obs: 'Search builds its SQL query by adding the search text into the string', real: true, category: 'Injection', severity: 'Critical', keywords: ['database', 'data', 'password', 'customer', 'read', 'union', 'query', 'attacker'],
          model: 'An attacker can change the SQL query through the search box and read any table, including customer accounts and password hashes. No login is needed.',
          fixes: [{t: 'Use a parameterised query: db.execute("… LIKE ?", ("%" + q + "%",))', ok: true}, {t: 'Remove single quotes from q before building the string', ok: false}, {t: 'Hide database error messages from users', ok: false}], range: 'sqli'},
        {id: 'idor', artifact: 'app.py', line: 13, obs: 'Order page loads any order by its number for any logged-in user', real: true, category: 'Broken access control', severity: 'High', keywords: ['other', 'customer', 'order', 'address', 'personal', 'id', 'privacy', 'change'],
          model: 'Any logged-in customer can read other customers\' orders (names, addresses, what they bought) by changing the number in the URL.',
          fixes: [{t: 'Return 404 unless order.customer_id == current_user.id', ok: true}, {t: 'Use larger random-looking order numbers', ok: false}, {t: 'Hide the order link in the menu', ok: false}], range: 'idor'},
        {id: 'param', artifact: 'app.py', line: 18, obs: 'Review text is inserted into the database with a ? placeholder', real: false, why: 'This is a parameterised query: safe from SQL injection. The problem with reviews is how they are displayed, not how they are stored.'},
        {id: 'xss', artifact: 'app.py', line: 23, obs: 'Reviews page writes review text straight into HTML', real: true, category: 'Cross-site scripting', severity: 'High', keywords: ['script', 'javascript', 'visitor', 'browser', 'session', 'every', 'run', 'steal'],
          model: 'Stored XSS: a review containing script runs in every visitor\'s browser, letting the attacker act as them, deface the page or redirect to phishing.',
          fixes: [{t: 'Render with an auto-escaping template (or markupsafe.escape) and add a Content-Security-Policy', ok: true}, {t: 'Reject reviews that contain the word "script"', ok: false}, {t: 'Only show reviews to logged-in users', ok: false}], range: 'xss'},
        {id: 'cart', artifact: 'app.py', line: 29, obs: 'Cart takes the price and quantity from the submitted form', real: true, category: 'Input validation / business logic', severity: 'High', keywords: ['price', 'free', 'negative', 'money', 'quantity', 'loss', 'order', 'tamper'],
          model: 'Customers can set their own price or a negative quantity and check out for free, causing direct financial loss.',
          fixes: [{t: 'Look up the price on the server and require qty to be a whole number from 1 to 10', ok: true}, {t: 'Make the price field read-only in the HTML form', ok: false}, {t: 'Round prices to two decimal places', ok: false}], range: 'validation'},
        {id: 'hash', artifact: 'app.py', line: 33, obs: 'Passwords are stored with generate_password_hash', real: false, why: 'Werkzeug\'s generate_password_hash uses a salted, slow algorithm (scrypt/pbkdf2 by default). That is acceptable password storage.'},
        {id: 'debug', artifact: 'settings.py', line: 2, obs: 'DEBUG is set to True', real: true, category: 'Security misconfiguration', severity: 'High', keywords: ['debug', 'error', 'secret', 'stack', 'information', 'console', 'production', 'leak'],
          model: 'Debug mode in production exposes stack traces, configuration and (in Flask/Werkzeug) an interactive debugger that can allow code execution.',
          fixes: [{t: 'Set DEBUG from the environment, default False in production, and serve generic error pages', ok: true}, {t: 'Keep DEBUG on but move it to a hidden URL', ok: false}, {t: 'Add a robots.txt entry for /debug', ok: false}], range: 'misconfig'},
        {id: 'cookie', artifact: 'settings.py', line: 4, obs: 'Session cookie has HttpOnly and Secure set', real: false, why: 'These flags are good practice: scripts cannot read the cookie and it only travels over HTTPS.'}
      ]
    },
    advanced: {
      id: 'advanced', org: 'Northwind Clinic Patient Portal', level: 'Advanced engagement',
      brief: 'Northwind Clinic (fictional) runs a patient portal API on a cloud provider. Ahead of a regulator audit, they have commissioned a white-box assessment of the API code, session handling, storage policy and container configuration. Everything is supplied as files in an isolated review environment; verification runs against mock services only.',
      scope: ['In scope: api.py, auth.py, bucket-policy.json, docker-compose.yml and the Cyber Range mock services', 'Out of scope: real patient data, production cloud accounts, staff and third parties', 'Rules: no denial-of-service, report critical issues immediately'],
      artifacts: {
        'api.py': ['@app.get("/api/patients/<int:pid>/records")', '@require_login', 'def records(pid):', '    return jsonify(Record.for_patient(pid))', '', '@app.patch("/api/me")', '@require_login', 'def update_me():', '    for k, v in request.json.items():', '        setattr(current_user, k, v)', '    db.commit()', '    return jsonify(current_user.to_dict())', '', '@app.get("/api/preview")', '@require_login', 'def preview():', '    url = request.args["url"]', '    if "localhost" in url or "127.0.0.1" in url:', '        abort(403)', '    return requests.get(url, timeout=3).text[:2000]', '', '@app.get("/api/appointments")', '@require_login', 'def appts():', '    rows = db.execute("SELECT * FROM appts WHERE patient_id = ?", (current_user.id,))', '    return jsonify(list(rows))'],
        'auth.py': ['import base64, json, bcrypt', '', 'def login(email, pw):', '    u = User.by_email(email)', '    if u and bcrypt.checkpw(pw.encode(), u.pw_hash):', '        token = base64.b64encode(json.dumps({"uid": u.id, "role": u.role}).encode())', '        resp.set_cookie("session", token)', '', 'def current_user():', '    data = json.loads(base64.b64decode(request.cookies["session"]))', '    return User.get(data["uid"]), data["role"]'],
        'bucket-policy.json': ['{', '  "Version": "2012-10-17",', '  "Statement": [{', '    "Effect": "Allow",', '    "Principal": "*",', '    "Action": ["s3:GetObject", "s3:ListBucket", "s3:PutObject"],', '    "Resource": ["arn:aws:s3:::northwind-records", "arn:aws:s3:::northwind-records/*"]', '  }]', '}'],
        'docker-compose.yml': ['services:', '  api:', '    image: northwind/api:2.3', '    ports:', '      - "443:8443"', '  cache:', '    image: redis:7', '    ports:', '      - "6379:6379"', '    command: redis-server --protected-mode no']
      },
      findings: [
        {id: 'idor', artifact: 'api.py', line: 4, obs: 'Records endpoint returns records for whatever patient id is in the URL', real: true, category: 'Broken access control', severity: 'Critical', keywords: ['patient', 'medical', 'record', 'any', 'other', 'hipaa', 'privacy', 'id', 'enumerate'],
          model: 'Any logged-in patient can enumerate patient IDs and download every patient\'s medical records: a reportable health-data breach.',
          fixes: [{t: 'Authorise per object: allow only the patient themselves or assigned clinicians, else 404', ok: true}, {t: 'Switch patient IDs to UUIDs', ok: false}, {t: 'Rate-limit the endpoint to 10 requests a minute', ok: false}], range: 'idor'},
        {id: 'mass', artifact: 'api.py', line: 10, obs: 'Profile update copies every JSON key onto the user object', real: true, category: 'Broken access control', severity: 'Critical', keywords: ['role', 'admin', 'privilege', 'escalat', 'field', 'mass', 'any'],
          model: 'Mass assignment lets a patient set role=admin (or change another field such as patient_id) and escalate to administrator.',
          fixes: [{t: 'Allowlist editable fields (display_name, phone) and reject others with 400', ok: true}, {t: 'Hide the role field in the mobile app', ok: false}, {t: 'Log role changes', ok: false}], range: 'access'},
        {id: 'ssrf', artifact: 'api.py', line: 18, obs: 'Preview fetches any URL except ones containing "localhost" or "127.0.0.1"', real: true, category: 'Server-side request forgery', severity: 'High', keywords: ['metadata', 'internal', 'credential', '169.254', 'cloud', 'server', 'redis', 'network'],
          model: 'SSRF: the blocklist is bypassed with 169.254.169.254, 127.1, [::1] or DNS rebinding, exposing cloud metadata credentials and internal services like Redis.',
          fixes: [{t: 'Allowlist the CDN host, resolve it and reject private/link-local IPs, pin the IP, disable redirects', ok: true, filter: 'resolve'}, {t: 'Extend the blocklist to also include "::1"', ok: false, filter: 'blocklist'}, {t: 'Only allow https:// URLs', ok: false, filter: 'httpsOnly'}]},
        {id: 'appt', artifact: 'api.py', line: 25, obs: 'Appointments query filters by the logged-in user with a ? placeholder', real: false, why: 'Parameterised and scoped to current_user.id: no injection and no IDOR here.'},
        {id: 'session', artifact: 'auth.py', line: 6, obs: 'Session cookie is Base64-encoded JSON containing uid and role', real: true, category: 'Authentication / session failure', severity: 'Critical', keywords: ['forge', 'base64', 'sign', 'admin', 'role', 'cookie', 'impersonat', 'any user'],
          model: 'The cookie is not signed or encrypted, so anyone can forge {"uid": 1, "role": "admin"} and impersonate any user, including admins.',
          fixes: [{t: 'Use random server-side session IDs (or HMAC-signed tokens) with HttpOnly, Secure, SameSite', ok: true}, {t: 'Base64-encode the cookie twice', ok: false}, {t: 'Shorten the cookie lifetime to 15 minutes', ok: false}], range: 'auth'},
        {id: 'bcrypt', artifact: 'auth.py', line: 5, obs: 'Passwords are checked with bcrypt.checkpw', real: false, why: 'bcrypt is an appropriate slow, salted password hash.'},
        {id: 'bucket', artifact: 'bucket-policy.json', line: 5, obs: 'Bucket policy allows Principal "*" to get, list and put objects in the records bucket', real: true, category: 'Security misconfiguration', severity: 'Critical', keywords: ['public', 'anyone', 'internet', 'download', 'upload', 'records', 'bucket', 'list'],
          model: 'Anyone on the internet can list, download and overwrite patient documents in the records bucket.',
          fixes: [{t: 'Remove the public statement; grant s3:GetObject only to the API role; enable Block Public Access', ok: true, config: '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"AWS":"arn:aws:iam::111122223333:role/northwind-api"},"Action":["s3:GetObject"],"Resource":["arn:aws:s3:::northwind-records/*"]}]}'},
                 {t: 'Keep Principal "*" but remove s3:PutObject', ok: false, config: '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":"*","Action":["s3:GetObject","s3:ListBucket"],"Resource":["arn:aws:s3:::northwind-records","arn:aws:s3:::northwind-records/*"]}]}'},
                 {t: 'Rename the bucket to something hard to guess', ok: false, config: '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":"*","Action":["s3:GetObject","s3:ListBucket","s3:PutObject"],"Resource":["arn:aws:s3:::nw-7f3a9c","arn:aws:s3:::nw-7f3a9c/*"]}]}'}], lint: 'bucket'},
        {id: 'redis', artifact: 'docker-compose.yml', line: 9, obs: 'Redis is published on port 6379 with protected mode off', real: true, category: 'Security misconfiguration', severity: 'High', keywords: ['redis', 'cache', 'unauthenticated', 'password', 'expose', 'network', 'session', 'internet'],
          model: 'Unauthenticated Redis reachable from outside the host lets attackers read/modify cached sessions and data, and has historically led to remote code execution.',
          fixes: [{t: 'Do not publish the port (internal network only) and require a password', ok: true, config: 'services:\n  cache:\n    image: redis:7\n    command: redis-server --requirepass ${REDIS_PASSWORD}\n    expose:\n      - "6379"\n'},
                 {t: 'Change the published port to 16379', ok: false, config: 'services:\n  cache:\n    image: redis:7\n    ports:\n      - "16379:6379"\n    command: redis-server --protected-mode no\n'},
                 {t: 'Turn protected mode back on but keep the port published', ok: false, config: 'services:\n  cache:\n    image: redis:7\n    ports:\n      - "6379:6379"\n    command: redis-server\n'}], lint: 'compose'},
        {id: 'tls', artifact: 'docker-compose.yml', line: 5, obs: 'The API is published on 443 mapped to the container\'s 8443', real: false, why: 'Publishing the HTTPS API is the point of the service; mapping to an unprivileged container port is normal.'}
      ]
    }
  };

  /* ---------- verification ---------- */
  function verifyFinding(f, fixIdx){
    var fix = f.fixes[fixIdx];
    if (!fix) return {tests: [{name: 'A remediation was chosen', pass: false}], pass: false};
    var tests;
    if (f.range && R){
      var sc = R.get(f.range), mode = fix.ok ? 'secure' : 'vulnerable';
      var hit = R.replay(sc, mode, sc.solution).hit;
      tests = [{name: 'Known exploit (' + sc.solution.map(function(q){ return q.method + ' ' + q.url; }).join(' → ') + ') is blocked', pass: !hit}];
      sc.legit.forEach(function(L){
        var s = new R.Session(sc.id, mode), last = null;
        L.reqs.forEach(function(q){ last = s.send(q).res; });
        if (fix.ok) tests.push({name: 'Feature still works: ' + L.name, pass: !!(last && L.check(last))});
      });
    } else if (fix.filter) tests = verifySsrf(fix.filter);
    else if (f.lint === 'bucket') tests = lintBucket(fix.config);
    else if (f.lint === 'compose') tests = lintCompose(fix.config);
    else tests = [{name: 'Remediation is effective', pass: !!fix.ok}];
    return {tests: tests, pass: tests.every(function(t){ return t.pass; })};
  }

  /* ---------- scoring ----------
     sub = {selected: {findingId: {category, severity, impact, fix, notes}}, verified: {findingId: bool}, summary, roe} */
  function sevDist(a, b){ return Math.abs(SEVERITIES.indexOf(a) - SEVERITIES.indexOf(b)); }
  function score(engId, sub){
    var eng = E[engId], real = eng.findings.filter(function(f){ return f.real; }), sel = sub.selected || {};
    var tp = real.filter(function(f){ return sel[f.id]; }), fp = eng.findings.filter(function(f){ return !f.real && sel[f.id]; });
    var per = {}, tech = 0, expl = 0, rem = 0;
    real.forEach(function(f){
      var s = sel[f.id];
      if (!s){ per[f.id] = {found: false}; return; }
      var catOk = s.category === f.category, sevOk = sevDist(s.severity, f.severity) <= 1;
      var text = String(s.impact || '').toLowerCase(), hits = f.keywords.filter(function(k){ return text.indexOf(k) >= 0; }).length;
      var e = (text.length >= 60 ? 0.4 : text.length / 60 * 0.4) + Math.min(hits, 2) / 2 * 0.6;
      var v = verifyFinding(f, s.fix), r = v.pass ? 1 : 0;
      tech += (catOk ? 0.5 : 0) + (sevOk ? 0.5 : 0); expl += e; rem += r;
      per[f.id] = {found: true, catOk: catOk, sevOk: sevOk, explain: Math.round(e * 100), fixOk: !!v.pass, keywordsHit: hits};
    });
    var n = real.length;
    var accuracy = Math.max(0, Math.round(25 * tp.length / n - 5 * fp.length));
    var technical = Math.round(20 * tech / n), explanation = Math.round(20 * expl / n), remediation = Math.round(20 * rem / n);
    var sum = String(sub.summary || ''), allDoc = tp.length > 0 && tp.every(function(f){ var s = sel[f.id]; return s.impact && String(s.impact).trim().length >= 20 && s.fix != null; });
    var report = (sum.length >= 150 ? 5 : Math.round(sum.length / 150 * 5)) + (/critical|high|priorit|urgent|risk/i.test(sum) ? 3 : 0) + (sub.roe ? 2 : 0) + (allDoc ? 5 : 0);
    var total = accuracy + technical + explanation + remediation + report;
    return {total: total, parts: {accuracy: accuracy, technical: technical, explanation: explanation, remediation: remediation, report: report},
      max: {accuracy: 25, technical: 20, explanation: 20, remediation: 20, report: 15},
      found: tp.length, of: n, falsePositives: fp.map(function(f){ return f.id; }), per: per};
  }

  function reportMarkdown(engId, sub, sc){
    var eng = E[engId], sel = sub.selected || {}, d = new Date().toISOString().slice(0, 10);
    var md = '# Security Assessment Report: ' + eng.org + '\n\n_Fictional engagement completed on Ethical Edge, ' + d + '_\n\n## Scope\n' + eng.scope.map(function(s){ return '- ' + s; }).join('\n') +
      '\n\n## Executive summary\n' + (sub.summary || '(not written)') + '\n\n## Findings\n';
    var order = eng.findings.filter(function(f){ return sel[f.id]; }).sort(function(a, b){ return SEVERITIES.indexOf(sel[b.id].severity) - SEVERITIES.indexOf(sel[a.id].severity); });
    order.forEach(function(f, i){
      var s = sel[f.id], fix = f.fixes ? f.fixes[s.fix] : null;
      md += '\n### ' + (i + 1) + '. ' + f.obs + '\n- **Location:** ' + f.artifact + ' line ' + f.line + '\n- **Category:** ' + s.category + '\n- **Severity:** ' + s.severity +
        '\n- **Impact:** ' + (s.impact || '') + '\n- **Remediation:** ' + (fix ? fix.t : '(none chosen)') + (s.notes ? '\n- **Notes:** ' + s.notes : '') +
        '\n- **Verification:** ' + (sub.verified && sub.verified[f.id] != null ? (sub.verified[f.id] ? 'PASS' : 'FAIL') : 'not run') + '\n';
    });
    if (sc) md += '\n## Score\n' + sc.total + '/100 (accuracy ' + sc.parts.accuracy + '/25, technical ' + sc.parts.technical + '/20, explanation ' + sc.parts.explanation + '/20, remediation ' + sc.parts.remediation + '/20, report ' + sc.parts.report + '/15)\n';
    return md;
  }

  return {E: E, CATEGORIES: CATEGORIES, SEVERITIES: SEVERITIES, verifyFinding: verifyFinding, score: score, reportMarkdown: reportMarkdown, lintBucket: lintBucket, lintCompose: lintCompose, verifySsrf: verifySsrf};
});
