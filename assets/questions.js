/* Ethical Edge assessments: placement test + final assessment for each path.
   Same question format as assets/quiz.js. Placement questions carry an "area" for per-skill scoring. */
(function(root, factory){
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EEQuestions = api;
})(this, function(){
  'use strict';
  var TF = ['True', 'False'];

  var placement = [
    /* Linux */
    {area: 'Linux', type: 'output', q: 'What does this print?', code: '$ cd /etc\n$ cd ../var/log\n$ pwd', options: ['/etc/var/log', '/var/log', '/log', '/etc'], answer: 1, explain: '../ goes up from /etc to /, then into var/log.'},
    {area: 'Linux', type: 'mc', q: 'Which permission mode makes a file readable and writable by its owner only?', options: ['644', '600', '755', '777'], answer: 1, explain: '6 (rw) for the owner, 0 for group and others. 644 is world-readable, 755 world-executable.'},
    {area: 'Linux', type: 'mc', q: 'Which command counts the lines in auth.log that contain "Failed"?', options: ['cat auth.log | wc -l', 'grep Failed auth.log | wc -l', 'find Failed auth.log', 'ls -l auth.log'], answer: 1, explain: 'grep filters matching lines and wc -l counts them. (grep -c Failed auth.log also works.)'},
    /* Networking */
    {area: 'Networking', type: 'mc', q: 'How many usable host addresses are in 192.168.1.0/24?', options: ['24', '254', '256', '65,534'], answer: 1, explain: '/24 leaves 8 host bits = 256 addresses, minus the network and broadcast addresses = 254.'},
    {area: 'Networking', type: 'mc', q: 'Which transport protocol does DNS mostly use for ordinary lookups?', options: ['TCP only', 'UDP (port 53), falling back to TCP for large responses', 'ICMP', 'HTTP'], answer: 1, explain: 'Small DNS queries use UDP/53 for speed; large answers and zone transfers use TCP/53.'},
    {area: 'Networking', type: 'output', q: 'ss -tln shows this. What is reachable from other machines?', code: 'LISTEN 0.0.0.0:22\nLISTEN 127.0.0.1:3306\nLISTEN [::]:443', options: ['Only 3306', '22 and 443', 'All three', 'None'], answer: 1, explain: '0.0.0.0 and [::] bind all interfaces. 127.0.0.1 is loopback only, so MySQL on 3306 is local-only.'},
    /* Programming */
    {area: 'Programming', type: 'output', q: 'What does this Python print?', code: 'users = {"alice": 3, "bob": 0}\nfor name, fails in users.items():\n    if fails > 2:\n        print("lock", name)', options: ['lock bob', 'lock alice', 'lock alice and lock bob', 'Nothing'], answer: 1, explain: 'Only alice has more than 2 failures.'},
    {area: 'Programming', type: 'code', q: 'Which snippet is vulnerable to command injection?', options: ['subprocess.run(["ls", path])', 'os.system("ls " + path)', 'os.listdir(path)', 'pathlib.Path(path).iterdir()'], answer: 1, explain: 'os.system hands the concatenated string to a shell, so ; or | in path run extra commands.'},
    {area: 'Programming', type: 'mc', q: 'What is a function\'s "return value"?', options: ['The line number it starts on', 'The value it hands back to the code that called it', 'An error message', 'Its name'], answer: 1, explain: 'return sends a result back to the caller, e.g. def add(a, b): return a + b.'},
    /* Web */
    {area: 'Web', type: 'mc', q: 'Which HTTP status code means "you are authenticated but not allowed"?', options: ['200', '301', '403', '500'], answer: 2, explain: '403 Forbidden. 401 means not authenticated, 404 not found, 500 server error.'},
    {area: 'Web', type: 'mc', q: 'What does the HttpOnly cookie flag do?', options: ['Sends the cookie only over HTTP, not HTTPS', 'Stops JavaScript from reading the cookie', 'Encrypts the cookie', 'Deletes it after one request'], answer: 1, explain: 'HttpOnly hides the cookie from document.cookie, limiting theft via XSS. Secure is the flag that restricts it to HTTPS.'},
    {area: 'Web', type: 'vuln', q: 'GET /api/users/1043/profile returns your profile. Changing 1043 to 1044 returns someone else\'s. Name the bug.', options: ['XSS', 'IDOR', 'CSRF', 'SSRF'], answer: 1, explain: 'Insecure direct object reference: the server does not check that the object belongs to you.'},
    /* Security */
    {area: 'Security', type: 'mc', q: 'Which is the best way to store user passwords?', options: ['Encrypted with AES', 'SHA-256 hash', 'bcrypt or argon2 with a per-user salt', 'Plain text in a protected table'], answer: 2, explain: 'Slow, salted password hashes make offline cracking expensive. Fast hashes and reversible encryption do not.'},
    {area: 'Security', type: 'vuln', q: 'A login query is built as "... WHERE user=\'" + u + "\'". What is the risk?', options: ['SQL injection', 'Clickjacking', 'Denial of service', 'None'], answer: 0, explain: 'User input becomes part of the SQL statement. Use parameterised queries.'},
    {area: 'Security', type: 'tf', q: 'Scanning a website for vulnerabilities is legal as long as you do not steal anything.', options: TF, answer: 1, explain: 'You need permission (scope) to test systems you do not own. Use your own lab, the Range, or a bug bounty programme.'}
  ];

  var finalBeginner = [
    {type: 'mc', q: 'An attacker changes the amounts in a payment database. Which CIA property is broken?', options: ['Confidentiality', 'Integrity', 'Availability', 'Non-repudiation'], answer: 1, explain: 'Unauthorised modification breaks integrity.'},
    {type: 'output', q: 'What does ls -a show that ls does not?', code: '$ ls\nnotes  readme.txt\n$ ls -a\n.  ..  .ssh  notes  readme.txt', options: ['Permissions', 'Hidden entries (names starting with a dot) plus . and ..', 'File sizes', 'Deleted files'], answer: 1, explain: 'Dotfiles are hidden by default; -a shows all entries.'},
    {type: 'mc', q: 'echo "x" >> log.txt …', options: ['replaces log.txt with x', 'appends x to log.txt', 'deletes log.txt', 'prints log.txt'], answer: 1, explain: '>> appends, > overwrites.'},
    {type: 'mc', q: 'Which port is SSH by default?', options: ['21', '22', '25', '53'], answer: 1, explain: '22 = SSH. 21 FTP, 25 SMTP, 53 DNS.'},
    {type: 'output', q: 'dig +short target.lab returns 10.10.0.20. What did you learn?', code: '$ dig +short target.lab\n10.10.0.20', options: ['The server is down', 'The IPv4 address (A record) of target.lab', 'The mail server', 'The website title'], answer: 1, explain: 'dig with no type asks for the A record: name → IPv4 address.'},
    {type: 'tf', q: 'Values in hidden form fields and cookies can be changed by the user.', options: TF, answer: 0, explain: 'Everything the client sends is under the client\'s control. Validate on the server.'},
    {type: 'code', q: 'Which Python line safely checks if a port number from the user is valid?', options: ['eval(port) < 65536', '0 < int(port) < 65536', 'os.system("check " + port)', 'port == True'], answer: 1, explain: 'int() converts and fails on non-numbers; the comparison enforces range. eval and os.system run attacker input as code.'},
    {type: 'vuln', q: 'A search page shows "Results for: <b>hi</b>" in bold when you search <b>hi</b>. What vulnerability is likely?', options: ['SQL injection', 'Cross-site scripting (HTML injection)', 'IDOR', 'Weak password'], answer: 1, explain: 'Your HTML was rendered, so script-bearing HTML (onerror=…) will likely run too.'},
    {type: 'fix', q: 'Best fix for SQL injection?', options: ['Remove quotes from input', 'Parameterised queries (prepared statements)', 'Hide error messages only', 'Use a longer password'], answer: 1, explain: 'Parameters keep input as data. Filtering characters is fragile; hiding errors only hides symptoms.'},
    {type: 'vuln', q: 'Debug mode is on in production and /debug lists API keys. Which category?', options: ['Security misconfiguration', 'Injection', 'Cryptographic failure', 'Business logic'], answer: 0, explain: 'The problem is a setting, not the code logic.'},
    {type: 'mc', q: 'What is a CVE?', options: ['A type of malware', 'A public identifier for a specific known vulnerability', 'An encryption standard', 'A firewall rule'], answer: 1, explain: 'e.g. CVE-2021-44228 is Log4Shell.'},
    {type: 'mc', q: 'After fixing a bug, verification should show…', options: ['The fix compiles', 'The attack fails AND normal use still works', 'The tester agrees', 'Logs are empty'], answer: 1, explain: 'Both halves matter: secure and functional.'}
  ];

  var finalAdvanced = [
    {type: 'output', q: 'ORDER BY 4 errors, ORDER BY 3 works. You want to read users.password. Which payload fits?', code: "q=' ORDER BY 3--   -> 200\nq=' ORDER BY 4--   -> 500", options: ["' UNION SELECT password FROM users--", "' UNION SELECT username, password, NULL FROM users--", "' UNION SELECT * FROM users--", "' OR 1=1--"], answer: 1, explain: 'The original query has 3 columns, so the UNION must also select exactly 3.'},
    {type: 'code', q: 'Which React/DOM usage is an XSS sink?', options: ['el.textContent = input', 'el.setAttribute("data-x", input)', 'el.innerHTML = input', 'console.log(input)'], answer: 2, explain: 'innerHTML parses markup; event handlers in it execute.'},
    {type: 'vuln', q: 'A session cookie decodes from Base64 to {"user":"dana","admin":false}. No signature. What is the attack?', options: ['Session fixation', 'Forging the cookie with "admin":true', 'Clickjacking', 'Timing attack'], answer: 1, explain: 'Unsigned client-side state can be edited and re-encoded. Sign it (HMAC) or keep it server-side.'},
    {type: 'fix', q: 'A URL-preview feature blocks "localhost" and "127.0.0.1" strings. A tester reaches http://[::1]:6379. Best fix?', options: ['Also block "::1"', 'Resolve the hostname, reject private/loopback/link-local IPs, pin the IP, disable redirects, and filter egress', 'Only allow HTTPS', 'Shorten the timeout'], answer: 1, explain: 'String blocklists always miss encodings. Validate resolved IPs and enforce at the network layer.'},
    {type: 'output', q: 'sudo -l returns the following. Fastest path to root?', code: '(root) NOPASSWD: /usr/bin/vim /etc/motd', options: ['None, it only edits motd', 'Open vim as root and run :!/bin/sh', 'Edit /etc/shadow via motd', 'Reboot'], answer: 1, explain: 'vim can spawn a shell; it runs as root. Use sudoedit instead of granting editors.'},
    {type: 'mc', q: 'Which mitigation makes the stack non-executable?', options: ['ASLR', 'Stack canary', 'NX / DEP', 'PIE'], answer: 2, explain: 'NX marks data pages non-executable. ASLR/PIE randomise addresses; canaries detect overwrites.'},
    {type: 'vuln', q: 'Many 4769 events with RC4 encryption for several service accounts from one workstation in a minute. What is happening?', options: ['Pass-the-hash', 'Kerberoasting', 'DCSync', 'Golden ticket'], answer: 1, explain: 'Bulk service-ticket requests (often downgraded to RC4) are the Kerberoasting signature.'},
    {type: 'vuln', q: 'An IAM role allows iam:PassRole on * and lambda:CreateFunction. Risk?', options: ['None', 'Privilege escalation by creating a function with a more privileged role', 'Data loss only', 'Higher billing'], answer: 1, explain: 'Passing a stronger role to compute you control lets you act with that role.'},
    {type: 'output', q: 'What is the concern here?', code: 'tcp LISTEN 0.0.0.0:6379 redis-server (protected-mode no, requirepass unset)', options: ['None, Redis is fast', 'Unauthenticated Redis exposed on all interfaces: data theft and possible RCE', 'It uses UDP', 'Port 6379 is reserved'], answer: 1, explain: 'Bind to 127.0.0.1, require auth/ACLs, and firewall it.'},
    {type: 'mc', q: 'Why does a stored XSS in an admin dashboard usually rate higher than reflected XSS on a marketing page?', options: ['It is easier to find', 'It triggers automatically for privileged users without a lure, enabling admin account takeover', 'It cannot be fixed', 'It bypasses TLS'], answer: 1, explain: 'Impact depends on who executes it and what they can do.'},
    {type: 'fix', q: 'Mass assignment lets users set "role". Correct fix?', options: ['Rename the field to "r"', 'Allowlist editable fields server-side and reject or ignore others', 'Hide the field in the UI', 'Validate role on the client'], answer: 1, explain: 'Bind only known fields; never trust the client to omit sensitive ones.'},
    {type: 'mc', q: 'Which detection is most resilient to a malware author recompiling their sample?', options: ['SHA-256 hash match', 'Filename match', 'Behaviour: Office process spawning encoded PowerShell', 'File size'], answer: 2, explain: 'Behaviour sits high on the pyramid of pain; hashes and names change instantly.'},
    {type: 'tf', q: 'In a penetration test, finding an out-of-scope host that is clearly vulnerable means you may test it if you report it.', options: TF, answer: 1, explain: 'Stop and contact the client. Scope is legal authorisation; anything outside it is unauthorised access.'},
    {type: 'code', q: 'Which ORDER BY handling is safe?', options: ['"ORDER BY " + request.args["sort"]', 'cursor.execute("... ORDER BY ?", (sort,))', 'col = {"price":"price","name":"name"}.get(sort, "name"); "ORDER BY " + col', '"ORDER BY " + sort.replace("\'", "")'], answer: 2, explain: 'Identifiers cannot be bound as parameters; map to an allowlist. Option B silently sorts by a constant string in most drivers.'}
  ];

  return {
    placement: placement,
    finals: {beginner: finalBeginner, advanced: finalAdvanced},
    /* Recommend a level from placement results. Strong overall AND no very weak area -> advanced. */
    recommend: function(score, total, areas){
      var pct = score / total, weak = [];
      for (var a in areas) if (areas[a].total && areas[a].score / areas[a].total < 0.5) weak.push(a);
      var level = pct >= 0.7 && weak.length <= 1 ? 'advanced' : 'beginner';
      var modMap = {Linux: 'B2', Networking: 'B3', Programming: 'B5', Web: 'B4', Security: 'B6'};
      return {level: level, pct: Math.round(pct * 100), weak: weak, review: weak.map(function(a){ return modMap[a]; })};
    }
  };
});
