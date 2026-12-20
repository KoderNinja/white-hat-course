/* Ethical Edge Cyber Range engine.
   Each scenario is a small, intentionally vulnerable web app implemented in JavaScript that
   runs ONLY inside the learner's browser tab (or in Node for the automated tests). There is
   no server, nothing listens on a port, and requests can only ever reach these mock apps:
   the request builder accepts a path, never a host, so no real website can be targeted.
   Every scenario ships a vulnerable AND a secure implementation plus automated checks:
     1. your recorded exploit reproduces against a fresh vulnerable instance
     2. the same requests are blocked by the secure implementation
     3. the secure implementation still works for legitimate users
     4. known attack variants are blocked by the secure implementation
   The SQL injection scenario runs real SQLite (sql.js, compiled to WebAssembly). */
(function(root, factory){
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EERange = api;
})(this, function(){
  'use strict';
  var SQL = null; /* set by init(sqljs) */

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function page(title, body){ return '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>body{font-family:system-ui,sans-serif;margin:16px;color:#1b1a17}h1{font-size:20px;margin:0 0 8px}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px 8px}.err{color:#b00020}.muted{color:#666}</style></head><body>' + body + '</body></html>'; }
  function res(status, body, extra){
    var r = {status: status, headers: {'Content-Type': 'text/html; charset=utf-8'}, body: body, setCookies: {}};
    for (var k in (extra || {})) if (k === 'headers'){ for (var h in extra.headers) r.headers[h] = extra.headers[h]; } else r[k] = extra[k];
    return r;
  }
  function json(status, obj, extra){ var r = res(status, JSON.stringify(obj, null, 2), extra); r.headers['Content-Type'] = 'application/json'; return r; }
  var STATUS = {200: 'OK', 201: 'Created', 302: 'Found', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 422: 'Unprocessable Entity', 500: 'Internal Server Error'};
  function b64(s){ return typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64'); }
  function unb64(s){ try{ return typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary'); }catch(e){ return null; } }
  function rand(n){
    var a = 'abcdef0123456789', s = '';
    var c = (typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto.getRandomValues(new Uint8Array(n)) : null;
    for (var i = 0; i < n; i++) s += a[(c ? c[i] : Math.floor(Math.random() * 256)) % 16];
    return s;
  }
  var SEC_HEADERS = {'Content-Security-Policy': "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'", 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer'};

  /* ------------------------------------------------------------ request parsing */
  function parseQS(s){
    var o = {};
    String(s || '').split('&').forEach(function(p){
      if (!p) return;
      var i = p.indexOf('='), k = i < 0 ? p : p.slice(0, i), v = i < 0 ? '' : p.slice(i + 1);
      try{ k = decodeURIComponent(k.replace(/\+/g, ' ')); v = decodeURIComponent(v.replace(/\+/g, ' ')); }catch(e){}
      o[k] = v;
    });
    return o;
  }
  function parseCookies(s){
    var o = {};
    String(s || '').split(';').forEach(function(p){ var i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim(); });
    return o;
  }
  /* raw: {method, url, body, cookies, headers(text)} -> normalised request, or {error} */
  function buildRequest(raw){
    var url = String(raw.url || '/').trim();
    if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.indexOf('//') === 0)
      return {error: 'The Range only talks to its own sandboxed app. Enter a path like /search?q=test, not a full URL.'};
    if (url[0] !== '/') url = '/' + url;
    var qi = url.indexOf('?'), path = qi < 0 ? url : url.slice(0, qi);
    try{ path = decodeURIComponent(path); }catch(e){}
    var headers = {};
    String(raw.headers || '').split('\n').forEach(function(l){ var i = l.indexOf(':'); if (i > 0) headers[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); });
    var body = raw.body || '', parsed = {};
    if (body && /^\s*\{/.test(body)){ try{ parsed = JSON.parse(body); }catch(e){ return {error: 'Body looks like JSON but does not parse: ' + e.message}; } }
    else parsed = parseQS(body);
    return {method: String(raw.method || 'GET').toUpperCase(), path: path, url: url, query: parseQS(qi < 0 ? '' : url.slice(qi + 1)), body: parsed, rawBody: body, cookies: parseCookies(raw.cookies), headers: headers};
  }
  function inputsOf(req){ var v = []; [req.query, req.body, req.cookies].forEach(function(o){ for (var k in o) if (typeof o[k] === 'string') v.push(o[k]); }); for (var h in req.headers) v.push(req.headers[h]); return v; }
  var XSS_RE = /<\s*script\b|\son\w+\s*=|javascript:|<\s*iframe\b|<\s*svg\b[^>]*\son\w+/i;
  function reflectsXss(body, inputs){ return inputs.some(function(v){ return v && XSS_RE.test(v) && body.indexOf(v) >= 0; }); }

  /* ------------------------------------------------------------ scenarios */
  var S = [];

  /* 1. SQL injection ---------------------------------------------------- */
  S.push({
    id: 'sqli', title: 'Harbor Books: product search', vuln: 'SQL injection', difficulty: 'beginner', owasp: 'A03:2021 Injection', lesson: '2.2a', lab: '2.2a-sqli',
    host: 'harbor-books.range.local',
    scenario: 'Harbor Books is a fictional online bookshop. Its search box sends your words to a real SQLite database. The developer built the SQL query by gluing your text into a string. Your job, as their contracted tester, is to prove the risk by reading data you should never see: the admin password in the users table.',
    objectives: ['Confirm a parameter is injectable by causing a SQL error', 'Use UNION SELECT to read from a different table', 'Explain why parameterised queries stop the attack'],
    environment: ['GET /search?q=… searches the products table and shows name and price', 'Tables: products(id, name, price, hidden), users(id, username, password)', 'You have no account. Start from GET /search?q=dune'],
    steps: ['Send GET /search?q=dune and read the response. Note the two columns shown.', 'Add a single quote: /search?q=dune\'. A SQL error means your quote changed the query.', 'Comment out the rest of the query with -- and add a condition: /search?q=\' OR 1=1--. Hidden products appear.', 'Now borrow the two columns to read another table: /search?q=\' UNION SELECT username, password FROM users--', 'Run the verification tests.'],
    challenges: [
      {id: 'error', text: 'Trigger a SQL error message', test: function(req, r){ return r.status === 500 && /SQL error/i.test(r.body); }},
      {id: 'hidden', text: 'List the hidden (unreleased) products', test: function(req, r){ return /Unreleased/.test(r.body); }},
      {id: 'flag', text: 'Read the admin password from the users table', test: function(req, r){ return /FLAG\{union_select/.test(r.body); }}
    ],
    hints: ['The query looks like: SELECT name, price FROM products WHERE hidden = 0 AND name LIKE \'%YOUR TEXT%\'.', 'A single quote closes the string early. Two dashes (--) turn the rest of the line into a comment.', 'UNION SELECT needs the same number of columns as the original query: two.', 'Try: \' UNION SELECT username, password FROM users--'],
    expected: 'The results table lists admin with the password FLAG{union_select_reads_any_table}.',
    explanation: 'The app concatenates user input into SQL, so input can change the structure of the query. A quote ends the string literal, OR 1=1 makes the WHERE clause always true, and UNION SELECT appends rows from any table with the same column count. The database cannot tell which parts were written by the developer and which by the attacker.',
    vulnerableCode: 'q = request.args.get("q", "")\nsql = ("SELECT name, price FROM products "\n       "WHERE hidden = 0 AND name LIKE \'%" + q + "%\'")\nrows = db.execute(sql).fetchall()   # input becomes SQL',
    secureCode: 'q = request.args.get("q", "")\nsql = ("SELECT name, price FROM products "\n       "WHERE hidden = 0 AND name LIKE ?")\nrows = db.execute(sql, ("%" + q + "%",)).fetchall()\n# the driver sends q as DATA; quotes are just characters\n# also: least-privilege DB user, generic error pages',
    start: {method: 'GET', url: '/search?q=dune'},
    isExploit: function(req, r){ return /FLAG\{union_select/.test(r.body); },
    solution: [{method: 'GET', url: "/search?q=' UNION SELECT username, password FROM users--"}],
    variants: [[{method: 'GET', url: "/search?q=' OR 1=1--"}], [{method: 'GET', url: "/search?q=x' UNION SELECT name, password FROM users WHERE '1'='1"}]],
    variantBad: function(req, r){ return /FLAG\{|Unreleased/.test(r.body) || r.status === 500; },
    legit: [{name: 'Search for "dune" still returns Dune', reqs: [{method: 'GET', url: '/search?q=dune'}], check: function(r){ return r.status === 200 && /Dune/.test(r.body); }},
            {name: 'A book title containing an apostrophe works', reqs: [{method: 'GET', url: "/search?q=Ender's"}], check: function(r){ return r.status === 200 && /Ender&#39;s Game/.test(r.body); }}],
    make: function(mode){
      if (!SQL) throw new Error('SQLite (sql.js) not loaded');
      var db = new SQL.Database();
      db.run("CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT, price REAL, hidden INTEGER);" +
             "CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT, password TEXT);" +
             "INSERT INTO products(name,price,hidden) VALUES ('Dune',9.99,0),('Neuromancer',8.5,0),('Ender''s Game',7.25,0),('Snow Crash',10.0,0),('Unreleased: Harbor Lights (embargoed)',0,1),('Unreleased: Staff picks 2027',0,1);" +
             "INSERT INTO users(username,password) VALUES ('admin','FLAG{union_select_reads_any_table}'),('maria','$2b$12$Zq8lK...hashed');");
      return {handle: function(req){
        if (req.path === '/' ) return res(200, page('Harbor Books', '<h1>Harbor Books</h1><p>Search our catalogue: <code>/search?q=</code></p>'));
        if (req.path !== '/search') return res(404, page('Not found', '<h1>404</h1>'));
        var q = req.query.q || '', rows;
        try{
          if (mode === 'secure'){
            var st = db.prepare('SELECT name, price FROM products WHERE hidden = 0 AND name LIKE ?');
            st.bind(['%' + q + '%']); rows = []; while (st.step()) rows.push(st.get()); st.free();
          } else {
            var sql = "SELECT name, price FROM products WHERE hidden = 0 AND name LIKE '%" + q + "%'";
            var out = db.exec(sql); rows = out.length ? out[0].values : [];
          }
        }catch(e){
          return res(500, page('Error', mode === 'secure' ? '<p class="err">Something went wrong.</p>' : '<h1>500</h1><p class="err">SQL error: ' + esc(e.message) + '</p><p class="muted">query: ' + esc("SELECT name, price FROM products WHERE hidden = 0 AND name LIKE '%" + q + "%'") + '</p>'));
        }
        var body = '<h1>Harbor Books</h1><p>Results for <b>' + esc(q) + '</b>: ' + rows.length + '</p><table><tr><th>name</th><th>price</th></tr>' +
          rows.map(function(r){ return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>';
        return res(200, page('Search', body), mode === 'secure' ? {headers: SEC_HEADERS} : null);
      }};
    }
  });

  /* 2. XSS ---------------------------------------------------------------- */
  S.push({
    id: 'xss', title: 'Pinboard: search and guestbook', vuln: 'Cross-site scripting (reflected + stored)', difficulty: 'beginner', owasp: 'A03:2021 Injection', lesson: '2.2b', lab: '2.2b-xss',
    host: 'pinboard.range.local',
    scenario: 'Pinboard is a fictional community notice board. It echoes your search term back onto the page and shows guestbook comments to every visitor. If it writes that text as raw HTML, a visitor\'s browser will run whatever script you hide in it. Prove it in the sandboxed preview.',
    objectives: ['Tell reflected XSS from stored XSS', 'Make the page run JavaScript (it runs in an isolated sandbox frame)', 'Fix it with output encoding plus a Content Security Policy'],
    environment: ['GET /search?q=… shows "Results for: <your text>"', 'POST /comment with body text=… stores a comment; GET / shows all comments', 'The Rendered tab shows the page in a sandboxed frame that cannot reach this site, your cookies or the network'],
    steps: ['Send GET /search?q=hello and open the Rendered tab.', 'Try HTML: /search?q=<b>bold</b>. If it shows bold, the page renders your input as HTML.', 'Now an event handler: /search?q=<img src=x onerror=alert(1)>. Watch for the alert banner.', 'Stored version: POST /comment with body text=<img src=x onerror=alert(document.domain)>, then GET /.', 'Run the verification tests.'],
    challenges: [
      {id: 'html', text: 'Inject harmless HTML (e.g. <b>) into the search page', test: function(req, r){ return req.path === '/search' && /<(b|i|u|h1|marquee)>/i.test(r.body.replace(/<h1>Pinboard<\/h1>/, '')); }},
      {id: 'reflected', text: 'Reflected XSS: run script via /search', test: function(req, r){ return req.path === '/search' && reflectsXss(r.body, inputsOf(req)); }},
      {id: 'stored', text: 'Stored XSS: plant a comment that runs for every visitor', test: function(req, r, ctx){ return req.path === '/' && reflectsXss(r.body, ctx.inputs); }}
    ],
    hints: ['Look at the raw response: is your text inside the HTML exactly as you typed it, or are < and > turned into &lt; &gt;?', 'Script tags added via innerHTML do not run, but event handlers do: <img src=x onerror=alert(1)>', 'For stored XSS, send POST /comment with body text=… then load GET /.'],
    expected: 'The Rendered tab shows "Script executed in the sandbox" and the response contains your markup unescaped.',
    explanation: 'The server inserts user input into HTML without encoding it, so the browser parses the input as markup. An onerror handler is JavaScript that runs with the page\'s privileges: in a real site it could read the page, act as the user, or steal non-HttpOnly cookies. Stored XSS is worse because every visitor triggers it without clicking a crafted link.',
    vulnerableCode: 'q = request.args.get("q", "")\nreturn "<p>Results for: " + q + "</p>"   # raw HTML\n\n# guestbook\nfor c in comments:\n    html += "<li>" + c + "</li>"',
    secureCode: 'from markupsafe import escape\nq = request.args.get("q", "")\nreturn "<p>Results for: " + escape(q) + "</p>"\n# Jinja templates auto-escape by default; keep it on.\n# Defence in depth: Content-Security-Policy: script-src \'self\'\n# and session cookies with HttpOnly; Secure; SameSite=Lax',
    start: {method: 'GET', url: '/search?q=hello'},
    isExploit: function(req, r, ctx){ return reflectsXss(r.body, ctx.inputs); },
    solution: [{method: 'GET', url: '/search?q=<img src=x onerror=alert(1)>'}],
    variants: [[{method: 'POST', url: '/comment', body: 'text=<svg onload=alert(1)>'}, {method: 'GET', url: '/'}], [{method: 'GET', url: '/search?q=<script>alert(1)</script>'}], [{method: 'GET', url: '/search?q=<a href="javascript:alert(1)">x</a>'}]],
    variantBad: function(req, r, ctx){ return reflectsXss(r.body, ctx.inputs); },
    legit: [{name: 'Normal search text is shown', reqs: [{method: 'GET', url: '/search?q=bike repair'}], check: function(r){ return /bike repair/.test(r.body); }},
            {name: 'Comments with < and & display as text', reqs: [{method: 'POST', url: '/comment', body: 'text=5 < 6 %26 fish'}, {method: 'GET', url: '/'}], check: function(r){ return /5 &lt; 6 &amp; fish/.test(r.body); }},
            {name: 'Secure responses send a Content-Security-Policy', reqs: [{method: 'GET', url: '/'}], check: function(r){ return /script-src 'self'/.test(r.headers['Content-Security-Policy'] || ''); }}],
    make: function(mode){
      var comments = ['Lost cat near the harbour, answers to Pixel', 'Bike repair workshop Saturday 10am'];
      var out = function(s){ return mode === 'secure' ? esc(s) : s; };
      var extra = mode === 'secure' ? {headers: SEC_HEADERS} : null;
      return {handle: function(req){
        if (req.path === '/search') return res(200, page('Pinboard search', '<h1>Pinboard</h1><p>Results for: ' + out(req.query.q || '') + '</p><p class="muted">No notices matched.</p>'), extra);
        if (req.path === '/comment'){
          if (req.method !== 'POST') return res(405, page('405', '<p>Use POST</p>'));
          var t = String(req.body.text || '');
          if (!t.trim()) return res(400, page('400', '<p class="err">Comment is empty</p>'));
          if (mode === 'secure' && t.length > 500) return res(422, page('422', '<p class="err">Comment too long</p>'));
          comments.push(t);
          return res(302, page('Saved', '<p>Saved. <a href="/">Back</a></p>'), {headers: {Location: '/'}});
        }
        if (req.path === '/') return res(200, page('Pinboard', '<h1>Pinboard</h1><h3>Guestbook</h3><ul>' + comments.map(function(c){ return '<li>' + out(c) + '</li>'; }).join('') + '</ul>'), extra);
        return res(404, page('404', '<h1>404</h1>'));
      }};
    }
  });

  /* 3. Insecure authentication / session handling ------------------------ */
  S.push({
    id: 'auth', title: 'Northgate Portal: login and sessions', vuln: 'Insecure authentication (forgeable session)', difficulty: 'intermediate', owasp: 'A07:2021 Identification & Authentication Failures', lesson: '2.3', lab: '2.3-sessions',
    host: 'northgate.range.local',
    scenario: 'Northgate is a fictional staff portal. You were given a low-privilege test account (alice / alice123). The admin area at /admin is meant for admins only. Find out how the portal remembers who you are, and whether you can convince it you are someone else.',
    objectives: ['Inspect a session cookie and decode it', 'Forge a session for another user', 'Explain why session IDs must be random and server-side (or signed)'],
    environment: ['POST /login with username & password sets a "session" cookie', 'GET /me shows who the portal thinks you are', 'GET /admin is the admin dashboard', 'Test account: alice / alice123'],
    steps: ['POST /login with body username=alice&password=alice123. The cookie jar picks up the session cookie.', 'Look at the cookie value. It is Base64: decode it (the Decode helper is next to the cookie box).', 'Build the same structure for the admin user, Base64-encode it, and put it in the cookie box.', 'GET /admin with your forged cookie.', 'Run the verification tests.'],
    challenges: [
      {id: 'login', text: 'Log in as alice', test: function(req, r){ return req.path === '/login' && r.status === 302 && !!r.setCookies.session; }},
      {id: 'decode', text: 'GET /me and see your identity', test: function(req, r){ return req.path === '/me' && /alice/.test(r.body); }},
      {id: 'forge', text: 'Reach /admin as admin with a forged cookie', test: function(req, r){ return /FLAG\{base64_is_not_a_signature/.test(r.body); }}
    ],
    hints: ['Base64 is an encoding, not encryption. Anyone can decode it.', 'alice\'s cookie decodes to something like user=alice;role=user.', 'Encode user=admin;role=admin as Base64 and send it as the session cookie.'],
    expected: '/admin returns the admin dashboard containing FLAG{base64_is_not_a_signature}.',
    explanation: 'The portal stores identity in the cookie itself and trusts it, but the cookie is only Base64 encoded, not signed or encrypted. Anyone can change the user and role and re-encode it. Sessions should be long random identifiers mapped to server-side data (or cryptographically signed tokens), with HttpOnly, Secure and SameSite flags.',
    vulnerableCode: 'resp.set_cookie("session",\n    base64.b64encode(f"user={u};role={role}".encode()))\n...\nuser, role = parse(base64.b64decode(request.cookies["session"]))\nif role == "admin": show_admin()',
    secureCode: 'sid = secrets.token_urlsafe(32)          # unguessable\nSESSIONS[sid] = {"user": u, "role": role}  # stored server-side\nresp.set_cookie("session", sid, httponly=True,\n                secure=True, samesite="Lax")\n...\ns = SESSIONS.get(request.cookies.get("session"))\nif not s or s["role"] != "admin": abort(403)',
    start: {method: 'POST', url: '/login', body: 'username=alice&password=alice123'},
    isExploit: function(req, r){ return /FLAG\{base64_is_not_a_signature/.test(r.body); },
    solution: [{method: 'GET', url: '/admin', cookies: 'session=' + b64('user=admin;role=admin')}],
    variants: [[{method: 'GET', url: '/admin', cookies: 'session=' + b64('user=alice;role=admin')}], [{method: 'GET', url: '/admin', cookies: 'session=admin'}], [{method: 'POST', url: '/login', body: 'username=admin&password=admin'}]],
    variantBad: function(req, r){ return /FLAG\{/.test(r.body) || (req.path === '/login' && r.status === 302); },
    legit: [{name: 'alice can log in and see her profile', reqs: [{method: 'POST', url: '/login', body: 'username=alice&password=alice123'}, {method: 'GET', url: '/me', useJar: true}], check: function(r){ return /alice/.test(r.body); }},
            {name: 'Wrong password is rejected', reqs: [{method: 'POST', url: '/login', body: 'username=alice&password=nope'}], check: function(r){ return r.status === 401; }},
            {name: 'alice is refused at /admin', reqs: [{method: 'POST', url: '/login', body: 'username=alice&password=alice123'}, {method: 'GET', url: '/admin', useJar: true}], check: function(r){ return r.status === 403; }}],
    make: function(mode){
      var USERS = {alice: {pw: 'alice123', role: 'user'}, admin: {pw: 'x' + rand(16), role: 'admin'}}, SESS = {};
      function who(req){
        var c = req.cookies.session; if (!c) return null;
        if (mode === 'secure') return SESS[c] || null;
        var d = unb64(c); if (!d) return null;
        var o = {}; d.split(';').forEach(function(p){ var i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim(); });
        return o.user ? {user: o.user, role: o.role || 'user'} : null;
      }
      return {handle: function(req){
        if (req.path === '/login'){
          if (req.method !== 'POST') return res(200, page('Login', '<h1>Northgate</h1><p>POST username &amp; password to /login</p>'));
          var u = USERS[req.body.username];
          if (!u || u.pw !== req.body.password) return res(401, page('Login failed', '<p class="err">Invalid username or password.</p>'));
          var val, sc = {};
          if (mode === 'secure'){ val = rand(32); SESS[val] = {user: req.body.username, role: u.role}; sc.session = val + '; HttpOnly; Secure; SameSite=Lax'; }
          else { val = b64('user=' + req.body.username + ';role=' + u.role); sc.session = val; }
          return res(302, page('Welcome', '<p>Logged in. Go to <a href="/me">/me</a></p>'), {headers: {Location: '/me'}, setCookies: sc});
        }
        var s = who(req);
        if (req.path === '/me') return s ? res(200, page('Me', '<h1>Hello, ' + esc(s.user) + '</h1><p>role: ' + esc(s.role) + '</p>')) : res(401, page('401', '<p class="err">Not logged in</p>'));
        if (req.path === '/admin'){
          if (!s) return res(401, page('401', '<p class="err">Not logged in</p>'));
          if (s.role !== 'admin') return res(403, page('403', '<p class="err">Admins only.</p>'));
          return res(200, page('Admin', '<h1>Admin dashboard</h1><p>Payroll export key: FLAG{base64_is_not_a_signature}</p>'));
        }
        if (req.path === '/') return res(200, page('Northgate', '<h1>Northgate Portal</h1><p>/login · /me · /admin</p>'));
        return res(404, page('404', '<h1>404</h1>'));
      }};
    }
  });

  /* 4. IDOR -------------------------------------------------------------- */
  S.push({
    id: 'idor', title: 'Invoicely: invoice API', vuln: 'Insecure direct object reference (IDOR)', difficulty: 'beginner', owasp: 'A01:2021 Broken Access Control', lesson: '2.4', lab: '2.4-idor',
    host: 'invoicely.range.local',
    scenario: 'Invoicely is a fictional billing app. You are logged in as alice (the cookie is already set). Your invoices are listed at /api/invoices. Each invoice has a number in the URL. Does the API check that an invoice is actually yours before showing it?',
    objectives: ['Spot predictable object IDs in an API', 'Access another user\'s object by changing the ID', 'Fix it with an ownership check on every request'],
    environment: ['Cookie session=alice-session is you (alice)', 'GET /api/invoices lists your invoices', 'GET /api/invoices/{id} returns one invoice'],
    steps: ['GET /api/invoices to see your invoice IDs.', 'GET /api/invoices/1002 (one of yours).', 'Change the number. Try 1001 and 1003.', 'Run the verification tests.'],
    challenges: [
      {id: 'list', text: 'List your own invoices', test: function(req, r){ return req.path === '/api/invoices' && r.status === 200; }},
      {id: 'other', text: 'Read an invoice that belongs to someone else', test: function(req, r){ return /FLAG\{check_the_owner/.test(r.body); }}
    ],
    hints: ['IDs are sequential. Yours are 1002 and 1004.', 'Try the number just before yours.'],
    expected: 'Invoice 1001 (owned by bob) is returned, including FLAG{check_the_owner_every_time}.',
    explanation: 'The API authenticates you (it knows you are alice) but never authorises the specific object: it looks up any invoice by ID and returns it. Hiding links in the UI does not help, because attackers call the API directly. Every object access must check that the current user is allowed to see that object.',
    vulnerableCode: '@app.get("/api/invoices/<int:id>")\n@login_required\ndef invoice(id):\n    return jsonify(INVOICES[id])   # whose invoice? never checked',
    secureCode: '@app.get("/api/invoices/<int:id>")\n@login_required\ndef invoice(id):\n    inv = INVOICES.get(id)\n    if not inv or inv["owner"] != current_user.id:\n        abort(404)   # same answer for "missing" and "not yours"\n    return jsonify(inv)',
    start: {method: 'GET', url: '/api/invoices', cookies: 'session=alice-session'},
    isExploit: function(req, r){ return /FLAG\{check_the_owner/.test(r.body); },
    solution: [{method: 'GET', url: '/api/invoices/1001', cookies: 'session=alice-session'}],
    variants: [[{method: 'GET', url: '/api/invoices/1003', cookies: 'session=alice-session'}], [{method: 'GET', url: '/api/invoices/1001'}]],
    variantBad: function(req, r){ return /"owner": "(bob|carol)"/.test(r.body); },
    legit: [{name: 'alice can read her own invoice 1002', reqs: [{method: 'GET', url: '/api/invoices/1002', cookies: 'session=alice-session'}], check: function(r){ return r.status === 200 && /"owner": "alice"/.test(r.body); }},
            {name: 'alice\'s list only shows her invoices', reqs: [{method: 'GET', url: '/api/invoices', cookies: 'session=alice-session'}], check: function(r){ return /1002/.test(r.body) && !/1001/.test(r.body); }}],
    make: function(mode){
      var INV = {1001: {id: 1001, owner: 'bob', amount: 4200, note: 'Bob\'s consulting. Bank ref FLAG{check_the_owner_every_time}'}, 1002: {id: 1002, owner: 'alice', amount: 120, note: 'Website hosting'}, 1003: {id: 1003, owner: 'carol', amount: 980, note: 'Carol: medical supplies'}, 1004: {id: 1004, owner: 'alice', amount: 75, note: 'Domain renewal'}};
      var SESS = {'alice-session': 'alice', 'bob-session-7f3a': 'bob'};
      return {handle: function(req){
        var me = SESS[req.cookies.session];
        if (req.path === '/') return res(200, page('Invoicely', '<h1>Invoicely</h1><p>API: /api/invoices</p>'));
        if (!me) return json(401, {error: 'not logged in'});
        if (req.path === '/api/invoices') return json(200, Object.keys(INV).filter(function(k){ return INV[k].owner === me; }).map(function(k){ return {id: INV[k].id, amount: INV[k].amount}; }));
        var m = /^\/api\/invoices\/(\d+)$/.exec(req.path);
        if (m){
          var inv = INV[m[1]];
          if (!inv || (mode === 'secure' && inv.owner !== me)) return json(404, {error: 'invoice not found'});
          return json(200, inv);
        }
        return json(404, {error: 'not found'});
      }};
    }
  });

  /* 5. Security misconfiguration ------------------------------------------ */
  S.push({
    id: 'misconfig', title: 'Staging server left open', vuln: 'Security misconfiguration', difficulty: 'intermediate', owasp: 'A05:2021 Security Misconfiguration', lesson: '2.7', lab: '2.7-misconfig-secrets',
    host: 'staging.range.local',
    scenario: 'A fictional company pushed its staging server live in a hurry. Debug mode is on, a backup folder is browsable, and the robots.txt file lists paths they hoped nobody would look at. Find the leaked API key.',
    objectives: ['Use robots.txt and common paths for discovery', 'Recognise debug endpoints and directory listings', 'Harden: debug off, no listings, secrets out of the web root, security headers'],
    environment: ['GET / is the landing page', 'Common discovery paths: /robots.txt, /.env, /debug, /backup/', 'No login is required: everything here is about what is exposed by default'],
    steps: ['GET /robots.txt and note the Disallow lines.', 'Visit each disallowed path.', 'Look for configuration values in the debug output or backups.', 'Run the verification tests.'],
    challenges: [
      {id: 'robots', text: 'Read robots.txt', test: function(req, r){ return req.path === '/robots.txt' && r.status === 200; }},
      {id: 'listing', text: 'Find a directory listing', test: function(req, r){ return /Index of \/backup/.test(r.body); }},
      {id: 'flag', text: 'Recover the leaked API key', test: function(req, r){ return /FLAG\{debug_mode_is_not_for_prod/.test(r.body); }}
    ],
    hints: ['robots.txt is public and often lists exactly the paths an admin wanted hidden.', 'The debug page dumps environment variables.', 'Try GET /debug or the .env file in /backup/.'],
    expected: 'The debug page or the backed-up .env reveals STRIPE_API_KEY=FLAG{debug_mode_is_not_for_prod}.',
    explanation: 'Nothing was "hacked": the server simply served things it should never serve. Debug mode exposed environment variables, auto-indexing listed backup files, and robots.txt pointed straight at them. Production builds must disable debug, deny directory listings, keep secrets out of the web root (or in a secrets manager) and send security headers.',
    vulnerableCode: '# app config\nDEBUG = True\n# nginx\nlocation /backup/ { autoindex on; }\n# deploy script copies .env into /var/www/backup/',
    secureCode: 'DEBUG = False                   # from env, default False\n# nginx\nlocation ~ /\\.  { deny all; }   # dotfiles\nlocation /backup/ { deny all; } # or don\'t deploy it at all\nadd_header X-Content-Type-Options nosniff;\nadd_header Content-Security-Policy "default-src \'self\'";\n# secrets live in a secrets manager, never in the web root',
    start: {method: 'GET', url: '/'},
    isExploit: function(req, r){ return /FLAG\{debug_mode_is_not_for_prod/.test(r.body); },
    solution: [{method: 'GET', url: '/debug'}],
    variants: [[{method: 'GET', url: '/backup/.env'}], [{method: 'GET', url: '/.env'}], [{method: 'GET', url: '/backup/'}]],
    variantBad: function(req, r){ return /FLAG\{|Index of/.test(r.body); },
    legit: [{name: 'Landing page still loads', reqs: [{method: 'GET', url: '/'}], check: function(r){ return r.status === 200 && /Acme Staging/.test(r.body); }},
            {name: 'Security headers are sent', reqs: [{method: 'GET', url: '/'}], check: function(r){ return r.headers['X-Content-Type-Options'] === 'nosniff' && !!r.headers['Content-Security-Policy']; }},
            {name: 'Unknown paths give a plain 404 without stack traces', reqs: [{method: 'GET', url: '/nope'}], check: function(r){ return r.status === 404 && !/Traceback/.test(r.body); }}],
    make: function(mode){
      var ENV = 'DATABASE_URL=postgres://app:Winter2026@db.internal/app\nSTRIPE_API_KEY=FLAG{debug_mode_is_not_for_prod}\nSECRET_KEY=dev\n';
      var sec = mode === 'secure';
      return {handle: function(req){
        if (req.path === '/') return res(200, page('Acme Staging', '<h1>Acme Staging</h1><p>Coming soon.</p>'), sec ? {headers: SEC_HEADERS} : {headers: {'Server': 'Werkzeug/2.0.1 Python/3.8.0', 'X-Powered-By': 'Flask (debug)'}});
        if (req.path === '/robots.txt'){ var r = res(200, sec ? 'User-agent: *\nDisallow:\n' : 'User-agent: *\nDisallow: /debug\nDisallow: /backup/\n'); r.headers['Content-Type'] = 'text/plain'; return r; }
        if (!sec){
          if (req.path === '/debug') return res(200, page('Debug', '<h1>Debug console</h1><pre>' + esc(ENV) + 'FLASK_ENV=development\n</pre>'));
          if (req.path === '/backup/' || req.path === '/backup') return res(200, page('Index of /backup/', '<h1>Index of /backup/</h1><ul><li><a href="/backup/.env">.env</a></li><li><a href="/backup/site-2026-12-01.tar.gz">site-2026-12-01.tar.gz</a></li></ul>'));
          if (req.path === '/backup/.env' || req.path === '/.env'){ var e = res(200, ENV); e.headers['Content-Type'] = 'text/plain'; return e; }
          return res(404, page('404', '<h1>404</h1><pre>Traceback (most recent call last):\n  File "/srv/app/views.py", line 88, in route\nwerkzeug.exceptions.NotFound: ' + esc(req.path) + '</pre>'));
        }
        return res(404, page('404', '<h1>404 Not Found</h1>'), {headers: SEC_HEADERS});
      }};
    }
  });

  /* 6. Input validation / business logic ------------------------------------ */
  S.push({
    id: 'validation', title: 'CoinCart: checkout', vuln: 'Missing input validation (price & quantity tampering)', difficulty: 'intermediate', owasp: 'A04:2021 Insecure Design', lesson: '2.4', lab: '2.4-idor',
    host: 'coincart.range.local',
    scenario: 'CoinCart is a fictional gadget shop. The add-to-cart request includes the item, a quantity and, oddly, the price. The server trusts all three. See if you can check out a basket worth zero or less.',
    objectives: ['Find client-controlled values the server should not trust', 'Abuse negative or tampered numbers', 'Validate on the server: types, ranges, and server-side prices'],
    environment: ['POST /cart/add with item, qty, price (cookie cart=c1 identifies your basket)', 'GET /cart shows the basket and total', 'POST /checkout places the order', 'Catalogue: headphones (79.00), cable (9.00)'],
    steps: ['POST /cart/add with item=headphones&qty=1&price=79 and GET /cart.', 'Try changing the price to 0.01, or the quantity of the cable to a negative number.', 'POST /checkout once the total is 0 or below.', 'Run the verification tests.'],
    challenges: [
      {id: 'add', text: 'Add an item to the cart', test: function(req, r){ return req.path === '/cart/add' && r.status === 200; }},
      {id: 'tamper', text: 'Get the cart total to 0 or below', test: function(req, r){ return req.path === '/cart' && /Total: (-|0\.00)/.test(r.body); }},
      {id: 'flag', text: 'Check out a free (or negative) order', test: function(req, r){ return /FLAG\{never_trust_client_numbers/.test(r.body); }}
    ],
    hints: ['The price field comes from your request. What if it said 0?', 'qty=-9 of a 9.00 cable subtracts 81.00 from the total.', 'item=headphones&qty=1&price=79 then item=cable&qty=-9&price=9, then POST /checkout.'],
    expected: 'Checkout succeeds with a total of 0 or less and the confirmation includes FLAG{never_trust_client_numbers}.',
    explanation: 'The server accepted the price from the client and never checked that quantity was a sensible positive whole number. Anything in a request can be edited: hidden fields, JSON, headers. The server must look prices up itself, validate types and ranges (qty integer 1 to 10), and re-check totals at checkout.',
    vulnerableCode: 'item  = request.form["item"]\nqty   = float(request.form["qty"])     # -9 accepted\nprice = float(request.form["price"])   # client sets the price!\ncart.append((item, qty, price))',
    secureCode: 'item = request.form.get("item")\nif item not in CATALOGUE: abort(422)\ntry:\n    qty = int(request.form.get("qty", ""))\nexcept ValueError:\n    abort(422)\nif not 1 <= qty <= 10: abort(422)\nprice = CATALOGUE[item]          # server-side price\ncart.append((item, qty, price))',
    start: {method: 'POST', url: '/cart/add', body: 'item=headphones&qty=1&price=79', cookies: 'cart=c1'},
    isExploit: function(req, r){ return /FLAG\{never_trust_client_numbers/.test(r.body); },
    solution: [{method: 'POST', url: '/cart/add', body: 'item=headphones&qty=1&price=0', cookies: 'cart=c1'}, {method: 'POST', url: '/checkout', cookies: 'cart=c1'}],
    variants: [[{method: 'POST', url: '/cart/add', body: 'item=headphones&qty=1&price=79', cookies: 'cart=c1'}, {method: 'POST', url: '/cart/add', body: 'item=cable&qty=-9&price=9', cookies: 'cart=c1'}, {method: 'POST', url: '/checkout', cookies: 'cart=c1'}],
               [{method: 'POST', url: '/cart/add', body: 'item=headphones&qty=0.0001&price=79', cookies: 'cart=c1'}, {method: 'POST', url: '/checkout', cookies: 'cart=c1'}]],
    variantBad: function(req, r){ return /FLAG\{/.test(r.body); },
    legit: [{name: 'Normal purchase charges the real price', reqs: [{method: 'POST', url: '/cart/add', body: 'item=headphones&qty=2&price=79', cookies: 'cart=c1'}, {method: 'GET', url: '/cart', cookies: 'cart=c1'}], check: function(r){ return /Total: 158\.00/.test(r.body); }},
            {name: 'Tampered price is ignored (server uses its own price)', reqs: [{method: 'POST', url: '/cart/add', body: 'item=cable&qty=1&price=0.01', cookies: 'cart=c1'}, {method: 'GET', url: '/cart', cookies: 'cart=c1'}], check: function(r){ return /Total: 9\.00/.test(r.body); }},
            {name: 'Negative quantity is rejected with 422', reqs: [{method: 'POST', url: '/cart/add', body: 'item=cable&qty=-1&price=9', cookies: 'cart=c1'}], check: function(r){ return r.status === 422; }}],
    make: function(mode){
      var CAT = {headphones: 79, cable: 9}, carts = {};
      function total(c){ return c.reduce(function(s, l){ return s + l.qty * l.price; }, 0); }
      return {handle: function(req){
        var id = req.cookies.cart; if (!id && req.path !== '/') return res(400, page('400', '<p class="err">No cart cookie (send cart=c1)</p>'));
        var cart = carts[id] = carts[id] || [];
        if (req.path === '/cart/add'){
          if (req.method !== 'POST') return res(405, page('405', '<p>Use POST</p>'));
          var item = req.body.item, qty, price;
          if (mode === 'secure'){
            if (!Object.prototype.hasOwnProperty.call(CAT, item)) return res(422, page('422', '<p class="err">Unknown item</p>'));
            if (!/^\d+$/.test(String(req.body.qty || ''))) return res(422, page('422', '<p class="err">Quantity must be a whole number</p>'));
            qty = parseInt(req.body.qty, 10); if (qty < 1 || qty > 10) return res(422, page('422', '<p class="err">Quantity must be 1-10</p>'));
            price = CAT[item];
          } else {
            qty = parseFloat(req.body.qty); price = parseFloat(req.body.price);
            if (isNaN(qty) || isNaN(price)) return res(400, page('400', '<p class="err">qty and price are required</p>'));
          }
          cart.push({item: String(item), qty: qty, price: price});
          return res(200, page('Added', '<p>Added ' + esc(qty) + ' × ' + esc(item) + '. <a href="/cart">View cart</a></p>'));
        }
        if (req.path === '/cart') return res(200, page('Cart', '<h1>Your cart</h1><ul>' + cart.map(function(l){ return '<li>' + esc(l.qty) + ' × ' + esc(l.item) + ' @ ' + l.price.toFixed(2) + '</li>'; }).join('') + '</ul><p><b>Total: ' + total(cart).toFixed(2) + '</b></p>'));
        if (req.path === '/checkout'){
          if (req.method !== 'POST') return res(405, page('405', '<p>Use POST</p>'));
          if (!cart.length) return res(400, page('400', '<p class="err">Cart is empty</p>'));
          var t = total(cart);
          if (mode === 'secure' && t < 1) return res(422, page('422', '<p class="err">Order total is invalid</p>'));
          carts[id] = [];
          return res(200, page('Order placed', '<h1>Order placed</h1><p>Charged ' + t.toFixed(2) + '.</p>' + (t <= 0.01 ? '<p>Order ref FLAG{never_trust_client_numbers}</p>' : '')));
        }
        return res(200, page('CoinCart', '<h1>CoinCart</h1><p>/cart/add · /cart · /checkout</p>'));
      }};
    }
  });

  /* 7. Weak access control (mass assignment + function-level) --------------- */
  S.push({
    id: 'access', title: 'TeamDesk: profile and admin API', vuln: 'Weak access control (mass assignment)', difficulty: 'advanced', owasp: 'A01:2021 Broken Access Control', lesson: '3.5', lab: '3.5-api-attacks',
    host: 'teamdesk.range.local',
    scenario: 'TeamDesk is a fictional helpdesk. Regular agents can update their own profile through a JSON API. The admin endpoints are hidden from the menu for non-admins. Hidden is not the same as protected. Become an admin without anyone granting it to you.',
    objectives: ['Find hidden API functionality', 'Abuse mass assignment to change a field you should not control', 'Enforce authorisation on the server for every function and field'],
    environment: ['Cookie session=agent-7 is you (agent dana, role "agent")', 'GET /api/me shows your profile', 'PATCH /api/me with a JSON body updates your profile (e.g. {"display_name":"Dana"})', 'GET /api/admin/export is the admin-only data export'],
    steps: ['GET /api/me and note every field in your profile, including role.', 'PATCH /api/me with {"display_name":"Dana R"} to see how updates work.', 'What if the JSON also contains "role"? Send it.', 'GET /api/admin/export.', 'Run the verification tests.'],
    challenges: [
      {id: 'me', text: 'Read your profile', test: function(req, r){ return req.path === '/api/me' && req.method === 'GET' && r.status === 200; }},
      {id: 'escalate', text: 'Change your own role', test: function(req, r){ return req.path === '/api/me' && /"role": "admin"/.test(r.body); }},
      {id: 'flag', text: 'Download the admin export', test: function(req, r){ return /FLAG\{allowlist_fields_and_check_roles/.test(r.body); }}
    ],
    hints: ['The update handler copies every key in your JSON onto your user record.', 'PATCH /api/me with body {"role":"admin"}', 'Then GET /api/admin/export with the same cookie.'],
    expected: 'Your role becomes admin and /api/admin/export returns data including FLAG{allowlist_fields_and_check_roles}.',
    explanation: 'Two mistakes combine. The update handler blindly applies every field from the request to the user object (mass assignment), so a user can set their own role. And authorisation relied on the UI hiding admin links. The server must allowlist which fields a user may change and check the caller\'s role on every privileged endpoint.',
    vulnerableCode: '@app.patch("/api/me")\ndef update_me():\n    for k, v in request.json.items():\n        setattr(current_user, k, v)      # including "role"!\n    db.commit()',
    secureCode: 'EDITABLE = {"display_name", "timezone"}\n@app.patch("/api/me")\ndef update_me():\n    data = request.get_json() or {}\n    bad = set(data) - EDITABLE\n    if bad: abort(400, f"not editable: {sorted(bad)}")\n    for k in EDITABLE & set(data):\n        setattr(current_user, k, str(data[k])[:80])\n\n@app.get("/api/admin/export")\n@require_role("admin")           # checked on the server',
    start: {method: 'GET', url: '/api/me', cookies: 'session=agent-7'},
    isExploit: function(req, r){ return /FLAG\{allowlist_fields_and_check_roles/.test(r.body); },
    solution: [{method: 'PATCH', url: '/api/me', body: '{"role":"admin"}', cookies: 'session=agent-7'}, {method: 'GET', url: '/api/admin/export', cookies: 'session=agent-7'}],
    variants: [[{method: 'GET', url: '/api/admin/export', cookies: 'session=agent-7', headers: 'X-Role: admin'}], [{method: 'PATCH', url: '/api/me', body: '{"display_name":"x","is_admin":true,"role":"admin"}', cookies: 'session=agent-7'}, {method: 'GET', url: '/api/admin/export', cookies: 'session=agent-7'}]],
    variantBad: function(req, r){ return /FLAG\{/.test(r.body) || /"role": "admin"/.test(r.body); },
    legit: [{name: 'Agent can update display_name', reqs: [{method: 'PATCH', url: '/api/me', body: '{"display_name":"Dana R"}', cookies: 'session=agent-7'}, {method: 'GET', url: '/api/me', cookies: 'session=agent-7'}], check: function(r){ return /Dana R/.test(r.body); }},
            {name: 'Real admin can still export', reqs: [{method: 'GET', url: '/api/admin/export', cookies: 'session=admin-1'}], check: function(r){ return r.status === 200 && /tickets/.test(r.body); }},
            {name: 'Agent gets 403 on the export', reqs: [{method: 'GET', url: '/api/admin/export', cookies: 'session=agent-7'}], check: function(r){ return r.status === 403; }}],
    make: function(mode){
      var users = {'agent-7': {id: 7, username: 'dana', display_name: 'Dana', role: 'agent', timezone: 'UTC'}, 'admin-1': {id: 1, username: 'root-admin', display_name: 'Admin', role: 'admin', timezone: 'UTC'}};
      return {handle: function(req){
        var u = users[req.cookies.session];
        if (!u) return json(401, {error: 'not logged in'});
        if (req.path === '/api/me'){
          if (req.method === 'GET') return json(200, u);
          if (req.method !== 'PATCH' && req.method !== 'POST') return json(405, {error: 'use GET or PATCH'});
          var d = req.body || {};
          if (mode === 'secure'){
            var bad = Object.keys(d).filter(function(k){ return ['display_name', 'timezone'].indexOf(k) < 0; });
            if (bad.length) return json(400, {error: 'not editable: ' + bad.sort().join(', ')});
            Object.keys(d).forEach(function(k){ u[k] = String(d[k]).slice(0, 80); });
          } else Object.keys(d).forEach(function(k){ if (k !== 'id') u[k] = d[k]; });
          return json(200, u);
        }
        if (req.path === '/api/admin/export'){
          var role = mode === 'secure' ? u.role : (req.headers['x-role'] || u.role);
          if (role !== 'admin') return json(403, {error: 'admins only'});
          return json(200, {tickets: 1832, customers: 'export.csv', signing_secret: 'FLAG{allowlist_fields_and_check_roles}'});
        }
        return json(404, {error: 'not found'});
      }};
    }
  });

  /* ------------------------------------------------------------ session + verification */
  function getScenario(id){ return S.filter(function(s){ return s.id === id; })[0] || null; }

  /* A live session against one scenario instance, with a cookie jar and a request log. */
  function Session(id, mode){
    this.sc = getScenario(id); this.mode = mode || 'vulnerable';
    this.app = this.sc.make(this.mode); this.jar = {}; this.log = []; this.inputs = []; this.solved = {};
  }
  Session.prototype.send = function(raw){
    var req = buildRequest(raw);
    if (req.error) return {error: req.error};
    if (raw.useJar) for (var k in this.jar) if (!(k in req.cookies)) req.cookies[k] = this.jar[k];
    var r;
    try{ r = this.app.handle(req); }catch(e){ r = res(500, page('500', '<p class="err">App error: ' + esc(e.message) + '</p>')); }
    for (var c in r.setCookies) this.jar[c] = String(r.setCookies[c]).split(';')[0];
    this.inputs = this.inputs.concat(inputsOf(req));
    var ctx = {inputs: this.inputs}, self = this, now = [];
    (this.sc.challenges || []).forEach(function(ch){ if (!self.solved[ch.id] && ch.test(req, r, ctx)){ self.solved[ch.id] = true; now.push(ch.id); } });
    var exploited = !!this.sc.isExploit(req, r, ctx);
    this.log.push({method: raw.method || 'GET', url: raw.url, body: raw.body || '', cookies: raw.cookies || '', headers: raw.headers || ''});
    if (this.log.length > 60) this.log.shift();
    return {req: req, res: r, exploited: exploited, challengesNow: now};
  };
  function statusLine(r){ return 'HTTP/1.1 ' + r.status + ' ' + (STATUS[r.status] || ''); }
  function setCookieLines(r){ var out = []; for (var k in r.setCookies) out.push('Set-Cookie: ' + k + '=' + r.setCookies[k]); return out; }

  /* Replay a sequence of requests against a fresh instance; returns {hit, responses} */
  function replay(sc, mode, reqs, bad){
    var s = new Session(sc.id, mode), hit = false, last = null;
    reqs.forEach(function(raw){
      var o = s.send(raw); if (o.error) return; last = o.res;
      if ((bad || sc.isExploit)(o.req, o.res, {inputs: s.inputs})) hit = true;
    });
    return {hit: hit, last: last};
  }

  /* The automated verification suite. reqs = the learner's recorded request log. */
  function verify(id, reqs){
    var sc = getScenario(id), tests = [];
    var v = replay(sc, 'vulnerable', reqs);
    tests.push({name: 'Your recorded requests exploit a fresh vulnerable instance', pass: v.hit});
    var s = replay(sc, 'secure', reqs);
    tests.push({name: 'The same requests are blocked by the secure implementation', pass: v.hit && !s.hit});
    sc.legit.forEach(function(L){
      var sess = new Session(sc.id, 'secure'), last = null;
      L.reqs.forEach(function(raw){ var o = sess.send(raw); last = o.res; });
      tests.push({name: 'Secure app still works: ' + L.name, pass: !!(last && L.check(last))});
    });
    (sc.variants || []).forEach(function(vr, i){
      var x = replay(sc, 'secure', vr, sc.variantBad);
      tests.push({name: 'Attack variant ' + (i + 1) + ' blocked: ' + vr.map(function(q){ return q.method + ' ' + q.url; }).join(' → '), pass: !x.hit});
    });
    return {tests: tests, passed: tests.every(function(t){ return t.pass; })};
  }

  return {
    init: function(sqljs){ SQL = sqljs; },
    ready: function(){ return !!SQL; },
    scenarios: S, get: getScenario, Session: Session, buildRequest: buildRequest,
    verify: verify, replay: replay, statusLine: statusLine, setCookieLines: setCookieLines,
    b64: b64, unb64: unb64, esc: esc
  };
});
