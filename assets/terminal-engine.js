/* Ethical Edge simulated terminal engine.
   SECURITY: this is a pure, in-memory simulation. Nothing here executes code, touches the
   host filesystem, reads environment variables, or makes network requests. Every command
   is implemented explicitly below against a virtual filesystem (VFS) and a fictional
   lab network. Unknown input is rejected with an explanation.
   Works in the browser (window.EETerminal) and in Node (module.exports) for tests. */
(function(root, factory){
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EETerminal = api;
})(this, function(){
  'use strict';

  var USER = 'student', HOST = 'edge-lab', HOME = '/home/student';

  /* ------------------------------------------------------------ virtual filesystem */
  function D(children, mode){ return {type: 'dir', mode: mode || '755', children: children || {}}; }
  function F(content, mode, extra){ var f = {type: 'file', mode: mode || '644', content: content}; for (var k in (extra || {})) f[k] = extra[k]; return f; }

  var AUTH_LOG = [
    'Dec 18 09:12:01 edge-lab sshd[812]: Accepted publickey for student from 10.10.0.5 port 50122 ssh2',
    'Dec 18 09:40:17 edge-lab sshd[901]: Failed password for invalid user admin from 203.0.113.42 port 41022 ssh2',
    'Dec 18 09:40:19 edge-lab sshd[901]: Failed password for invalid user admin from 203.0.113.42 port 41024 ssh2',
    'Dec 18 09:40:22 edge-lab sshd[903]: Failed password for root from 203.0.113.42 port 41030 ssh2',
    'Dec 18 09:40:25 edge-lab sshd[905]: Failed password for root from 203.0.113.42 port 41036 ssh2',
    'Dec 18 09:41:02 edge-lab sshd[910]: Failed password for student from 198.51.100.7 port 52211 ssh2',
    'Dec 18 09:41:30 edge-lab sshd[912]: Failed password for root from 203.0.113.42 port 41101 ssh2',
    'Dec 18 09:42:11 edge-lab sshd[915]: Accepted password for student from 10.10.0.5 port 50310 ssh2',
    'Dec 18 10:02:45 edge-lab sudo:  student : TTY=pts/0 ; PWD=/home/student ; USER=root ; COMMAND=/usr/bin/apt update',
    'Dec 18 10:15:03 edge-lab sshd[990]: Failed password for invalid user oracle from 203.0.113.42 port 41190 ssh2'
  ].join('\n') + '\n';

  var ACCESS_LOG = [
    '10.10.0.5 - - [18/Dec/2026:11:02:10 +0000] "GET / HTTP/1.1" 200 1532 "-" "Mozilla/5.0"',
    '10.10.0.5 - - [18/Dec/2026:11:02:11 +0000] "GET /static/app.css HTTP/1.1" 200 4410 "-" "Mozilla/5.0"',
    '203.0.113.42 - - [18/Dec/2026:11:05:40 +0000] "GET /.env HTTP/1.1" 404 162 "-" "curl/8.4.0"',
    '203.0.113.42 - - [18/Dec/2026:11:05:41 +0000] "GET /.git/config HTTP/1.1" 404 162 "-" "curl/8.4.0"',
    '203.0.113.42 - - [18/Dec/2026:11:05:44 +0000] "GET /search?q=%27%20OR%201%3D1-- HTTP/1.1" 500 89 "-" "sqlmap/1.8"',
    '203.0.113.42 - - [18/Dec/2026:11:05:47 +0000] "GET /admin HTTP/1.1" 403 153 "-" "sqlmap/1.8"',
    '10.10.0.5 - - [18/Dec/2026:11:09:02 +0000] "POST /login HTTP/1.1" 302 0 "-" "Mozilla/5.0"'
  ].join('\n') + '\n';

  function freshFS(){
    return D({
      home: D({
        student: D({
          'readme.txt': F('Welcome to the Ethical Edge practice shell.\n\nThis is a SIMULATED Linux machine that lives entirely in your browser.\nNothing you type runs on a real computer, so explore freely.\n\nTry: ls, cd notes, cat welcome.txt, help\n'),
          notes: D({
            'welcome.txt': F('Terminal basics:\n  pwd   - print where you are\n  ls    - list what is here\n  cd    - change directory\n  cat   - print a file\n\nHidden files start with a dot. ls -a shows them.\n'),
            'todo.txt': F('- learn the terminal\n- read /var/log/auth.log for failed logins\n- fix the permissions on ~/.ssh/id_rsa\n')
          }),
          projects: D({
            webapp: D({
              'app.py': F('from flask import Flask, request\nimport sqlite3\n\napp = Flask(__name__)\n\n@app.route("/search")\ndef search():\n    q = request.args.get("q", "")\n    # TODO: this is vulnerable to SQL injection - use a parameterized query\n    sql = "SELECT name FROM products WHERE name LIKE \'%" + q + "%\'"\n    return str(sqlite3.connect("shop.db").execute(sql).fetchall())\n'),
              'config.ini': F('[server]\nport = 8080\nbind = 0.0.0.0\ndebug = true   ; never ship debug=true to production\n\n[database]\nhost = 127.0.0.1\nport = 5432\n')
            })
          }),
          '.ssh': D({
            'id_rsa': F('-----BEGIN OPENSSH PRIVATE KEY-----\n(simulated key material - not a real key)\n-----END OPENSSH PRIVATE KEY-----\n', '644'),
            'id_rsa.pub': F('ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAISIMULATEDKEY student@edge-lab\n'),
            'authorized_keys': F('ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAISIMULATEDKEY student@edge-lab\n', '600')
          }, '700'),
          '.secret_flag': F('FLAG{hidden_files_start_with_a_dot}\n'),
          '.bash_history': F('ls\ncd notes\ncat welcome.txt\n', '600')
        }, '755')
      }),
      etc: D({
        hostname: F(HOST + '\n'),
        hosts: F('127.0.0.1   localhost\n10.10.0.15  edge-lab\n10.10.0.20  target.lab\n10.10.0.21  intranet.lab\n'),
        'resolv.conf': F('nameserver 10.10.0.2\nsearch lab\n'),
        'os-release': F('NAME="Ethical Edge Lab Linux"\nVERSION="1.0 (simulated)"\nID=edgelab\n'),
        passwd: F('root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:Student:/home/student:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\npostgres:x:113:120:PostgreSQL:/var/lib/postgresql:/bin/bash\n'),
        shadow: F('(you need root to read this)\n', '640', {restricted: true}),
        ssh: D({ sshd_config: F('Port 22\nPermitRootLogin yes      # weak: should be "no"\nPasswordAuthentication yes\n') })
      }),
      var: D({
        log: D({
          'auth.log': F(AUTH_LOG, '640'),
          syslog: F('Dec 18 09:00:00 edge-lab systemd[1]: Started Daily apt download activities.\nDec 18 11:20:44 edge-lab kernel: [UFW BLOCK] IN=eth0 SRC=203.0.113.42 DST=10.10.0.15 PROTO=TCP DPT=5432\n'),
          nginx: D({ 'access.log': F(ACCESS_LOG) })
        }),
        www: D({ html: D({ 'index.html': F('<h1>It works!</h1>\n') }) })
      }),
      opt: D({
        lab: D({
          backup: D({ 'config.php.bak': F('<?php\n$db_user = "app";\n$db_pass = "Summer2024!";   // leaked in a backup file!\n?>\n', '644') }),
          'README': F('Lab target files. Everything here is fictional.\n')
        })
      }),
      tmp: D({ '.x': D({ kworkerd: F('(simulated binary)\n', '755') }) }, '777'),
      usr: D({ bin: D({}) }),
      root: D({}, '700')
    }, '755');
  }

  /* ------------------------------------------------------------ fictional lab network */
  var NET = {
    ifaces: [
      {name: 'lo', ip: '127.0.0.1', cidr: 8, mac: '00:00:00:00:00:00', state: 'UNKNOWN'},
      {name: 'eth0', ip: '10.10.0.15', cidr: 24, mac: '52:54:00:ab:cd:15', state: 'UP'}
    ],
    gateway: '10.10.0.1',
    dns: {'target.lab': '10.10.0.20', 'intranet.lab': '10.10.0.21', 'mail.lab': '10.10.0.25', 'edge-lab': '10.10.0.15', 'localhost': '127.0.0.1', 'gateway.lab': '10.10.0.1'},
    mx: {'target.lab': 'mail.lab'},
    up: {'10.10.0.20': 0.42, '10.10.0.21': 0.51, '10.10.0.1': 0.31, '10.10.0.15': 0.03, '127.0.0.1': 0.02, '10.10.0.25': 0.47},
    sockets: [
      {proto: 'tcp', local: '0.0.0.0:22', state: 'LISTEN', proc: 'sshd', pid: 640},
      {proto: 'tcp', local: '0.0.0.0:8080', state: 'LISTEN', proc: 'python3', pid: 1204},
      {proto: 'tcp', local: '127.0.0.1:5432', state: 'LISTEN', proc: 'postgres', pid: 880},
      {proto: 'tcp', local: '0.0.0.0:6379', state: 'LISTEN', proc: 'redis-server', pid: 902},
      {proto: 'udp', local: '127.0.0.53:53', state: 'UNCONN', proc: 'systemd-resolve', pid: 512}
    ],
    procs: [
      ['root', 1, '0.0', '0.1', '/sbin/init'],
      ['root', 512, '0.0', '0.2', '/lib/systemd/systemd-resolved'],
      ['root', 640, '0.0', '0.3', '/usr/sbin/sshd -D'],
      ['postgres', 880, '0.2', '1.9', '/usr/lib/postgresql/16/bin/postgres'],
      ['redis', 902, '0.1', '0.6', '/usr/bin/redis-server 0.0.0.0:6379'],
      ['student', 1204, '0.4', '1.1', 'python3 /home/student/projects/webapp/app.py'],
      ['student', 1337, '97.8', '4.2', '/tmp/.x/kworkerd --pool stratum+tcp://203.0.113.42:3333'],
      ['student', 1402, '0.0', '0.1', '-bash'],
      ['student', 1450, '0.0', '0.0', 'ps aux']
    ],
    http: {
      '10.10.0.20': {server: 'nginx/1.18.0', body: '<!doctype html>\n<title>Target Corp intranet</title>\n<h1>Welcome to Target Corp</h1>\n<!-- TODO remove: admin panel at /admin-old -->\n',
        paths: {'/robots.txt': 'User-agent: *\nDisallow: /admin-old\nDisallow: /backup\n', '/admin-old': '403 Forbidden'}},
      '10.10.0.21': {server: 'Apache/2.4.58', body: '<h1>Intranet</h1>\n<p>Staff only.</p>\n', paths: {}},
      '127.0.0.1': {server: 'Werkzeug/3.0.1 Python/3.12.1', body: '<h1>Dev webapp</h1>\n', paths: {}, port: 8080}
    }
  };

  /* ------------------------------------------------------------ command reference */
  var DOCS = {
    help: ['help', 'List the commands this simulator understands.', 'help'],
    pwd: ['pwd', 'Print Working Directory: shows the folder you are in right now.', 'pwd'],
    ls: ['ls [-a] [-l] [path]', 'List files and folders. -a also shows hidden "dot" files, -l shows permissions, owner and size.', 'ls -la ~'],
    cd: ['cd [path]', 'Change Directory. "cd .." goes up one level, "cd ~" or plain "cd" goes home, "cd /" goes to the top.', 'cd /var/log'],
    mkdir: ['mkdir [-p] dir', 'Make a new directory (folder). -p creates parent folders too and does not complain if it exists.', 'mkdir -p lab/scans'],
    touch: ['touch file', 'Create an empty file (or update its timestamp if it exists).', 'touch notes.txt'],
    cat: ['cat file...', 'Print a file\'s contents to the screen. Short for "concatenate".', 'cat /etc/hosts'],
    echo: ['echo text [> file | >> file]', 'Print text. With > it writes the text into a file (overwriting); >> appends.', 'echo "scope: lab only" > notes.txt'],
    clear: ['clear', 'Clear the screen. Your files and history are kept.', 'clear'],
    whoami: ['whoami', 'Print the user name you are logged in as. Attackers run this right after getting a shell.', 'whoami'],
    hostname: ['hostname', 'Print this machine\'s name on the network.', 'hostname'],
    history: ['history', 'Show the commands you have typed. Press the Up arrow to reuse them.', 'history'],
    man: ['man command', 'Explain a command (short for "manual").', 'man grep'],
    explain: ['explain command', 'Same as man: explains what a command does with an example.', 'explain chmod'],
    hint: ['hint', 'Get a nudge for the challenge you have selected.', 'hint'],
    submit: ['submit answer', 'Submit an answer for a question challenge (for example an IP address or port).', 'submit 10.10.0.15'],
    reset: ['reset', 'Put the virtual machine back to how it started. Challenge completions are kept.', 'reset'],
    ip: ['ip a | ip route', 'Show network interfaces and their IP addresses (ip a), or the routing table (ip route).', 'ip a'],
    ping: ['ping [-c N] host', 'Send ICMP echo requests to see if a host answers and how fast. Only lab hosts respond here.', 'ping -c 3 target.lab'],
    curl: ['curl [-I] [-s] url', 'Make an HTTP request from the command line. -I shows only the response headers. Only *.lab hosts and localhost work here.', 'curl -I http://target.lab'],
    grep: ['grep [-i] [-n] [-v] [-c] [-r] pattern [file...]', 'Search text for lines matching a pattern. -i ignore case, -n line numbers, -v invert, -c count, -r search folders. Often used with a pipe: cat file | grep word.', 'grep "Failed password" /var/log/auth.log'],
    find: ['find [path] [-name pattern] [-type f|d] [-perm mode]', 'Search the filesystem for files by name, type or permission. * is a wildcard.', 'find / -name "*.bak"'],
    chmod: ['chmod mode file', 'Change file permissions. 600 = only the owner can read/write. 755 = owner full, others read+execute. Symbolic forms like u+x also work.', 'chmod 600 ~/.ssh/id_rsa'],
    ps: ['ps [aux]', 'List running processes: who started them, CPU and memory use, and the command line.', 'ps aux'],
    netstat: ['netstat -tulpn', 'Show listening network sockets (older tool). t=TCP u=UDP l=listening p=program n=numeric.', 'netstat -tulpn'],
    ss: ['ss -tulpn', 'Show listening sockets (modern replacement for netstat). 0.0.0.0 means reachable from the network; 127.0.0.1 means this machine only.', 'ss -tulpn'],
    nslookup: ['nslookup host', 'Ask DNS for a host\'s IP address.', 'nslookup target.lab'],
    dig: ['dig [+short] host [A|MX]', 'Detailed DNS lookup. +short prints just the answer.', 'dig target.lab'],
    head: ['head [-n N] file', 'Show the first N lines of a file (default 10).', 'head -n 3 /var/log/auth.log'],
    tail: ['tail [-n N] file', 'Show the last N lines of a file (default 10).', 'tail -n 2 /var/log/auth.log'],
    wc: ['wc [-l] file', 'Count lines, words and characters. -l counts lines only.', 'grep Failed /var/log/auth.log | wc -l'],
    uname: ['uname [-a]', 'Print system information (kernel name, version).', 'uname -a'],
    id: ['id', 'Show your user id and groups.', 'id'],
    rm: ['rm [-r] path', 'Remove a file (or a folder with -r). There is no recycle bin on Linux, so be careful.', 'rm notes.txt'],
    date: ['date', 'Print the current date and time.', 'date']
  };
  var BEGINNER_CMDS = ['pwd', 'ls', 'cd', 'mkdir', 'touch', 'cat', 'echo', 'clear', 'whoami', 'hostname', 'help'];
  var ADVANCED_CMDS = ['ip', 'ping', 'curl', 'grep', 'find', 'chmod', 'ps', 'netstat', 'ss', 'nslookup', 'dig'];
  var UNSUPPORTED = {
    sudo: 'sudo runs a command as root. This simulator keeps you as a normal user on purpose; privilege escalation is taught in the Advanced path.',
    su: 'su switches user. Not available in the simulator.',
    ssh: 'ssh opens a remote shell. The simulator has no real network, so try ping, curl or dig against target.lab instead.',
    nc: 'netcat can open raw network connections. It is disabled here; the Cyber Range covers network attacks safely.',
    ncat: 'Disabled in the simulator.', wget: 'Use curl in this simulator (lab hosts only).',
    python: 'No interpreters run here: this is a simulation, not a real shell. Use the Code Labs to run Python on your own machine.',
    python3: 'No interpreters run here: this is a simulation, not a real shell. Use the Code Labs to run Python on your own machine.',
    bash: 'You are already in a (simulated) shell.', sh: 'You are already in a (simulated) shell.',
    vim: 'Editors are not simulated. Use echo "text" > file to write files.', nano: 'Editors are not simulated. Use echo "text" > file to write files.',
    nmap: 'nmap is covered in lesson P.3 on your own lab. Here, try ss -tulpn to see which ports this machine listens on.',
    apt: 'Package installs are disabled in the simulator.', env: 'Environment variables are not exposed by this simulator.',
    printenv: 'Environment variables are not exposed by this simulator.', export: 'Environment variables are not available in the simulator.',
    kill: 'Killing processes is not simulated. Note the PID and report it instead.', mv: 'mv is not simulated yet. Use cat and echo to copy text.', cp: 'cp is not simulated yet.'
  };

  /* ------------------------------------------------------------ challenges */
  var CHALLENGES = [
    {id: 'b-pwd', level: 'beginner', title: 'Where am I?', task: 'Print your current directory.', hint: 'The command is three letters: Print Working Directory.',
      check: function(c){ return c.cmd === 'pwd'; }},
    {id: 'b-hidden', level: 'beginner', title: 'Reveal hidden files', task: 'List everything in your home folder, including hidden files.', hint: 'Hidden files start with a dot. Add -a to ls.',
      check: function(c){ return c.cmd === 'ls' && c.flags.indexOf('a') >= 0 && c.cwd === HOME; }},
    {id: 'b-flag', level: 'beginner', title: 'Read the secret', task: 'Print the contents of the hidden flag file in your home folder.', hint: 'After ls -a you will see .secret_flag. Use cat to print it.',
      check: function(c){ return c.cmd === 'cat' && /FLAG\{hidden_files/.test(c.output); }},
    {id: 'b-nav', level: 'beginner', title: 'Go to the logs', task: 'Move into the folder where Linux keeps its logs: /var/log.', hint: 'cd /var/log (an absolute path starts with /).',
      check: function(c){ return c.cwd === '/var/log'; }},
    {id: 'b-workspace', level: 'beginner', title: 'Build a workspace', task: 'Create a folder called lab in your home folder, with an empty file called notes.txt inside it.', hint: 'cd ~ then mkdir lab then touch lab/notes.txt',
      check: function(c, t){ return t.isFile(HOME + '/lab/notes.txt'); }},
    {id: 'b-scope', level: 'beginner', title: 'Write down your scope', task: 'Write the word "scope" into ~/lab/notes.txt.', hint: 'echo "scope: my own lab only" > ~/lab/notes.txt',
      check: function(c, t){ var f = t.node(HOME + '/lab/notes.txt'); return !!(f && f.type === 'file' && /scope/i.test(f.content)); }},
    {id: 'b-identity', level: 'beginner', title: 'Who and where', task: 'Run whoami and hostname. Then submit the machine name.', hint: 'hostname prints it. Then type: submit <name>', answer: HOST},
    {id: 'a-ip', level: 'advanced', title: 'Network identity', task: 'Find this machine\'s IP address on eth0 and submit it.', hint: 'ip a lists interfaces. Look for "inet" under eth0.', answer: '10.10.0.15'},
    {id: 'a-ping', level: 'advanced', title: 'Is the target up?', task: 'Send exactly 3 pings to target.lab.', hint: 'ping -c 3 target.lab',
      check: function(c){ return c.cmd === 'ping' && /3 packets transmitted, 3 received/.test(c.output); }},
    {id: 'a-dns', level: 'advanced', title: 'Resolve the mail server', task: 'target.lab has a mail (MX) record. Find the mail server\'s IP address and submit it.', hint: 'dig target.lab MX gives the mail host name, then dig +short that name.', answer: '10.10.0.25'},
    {id: 'a-logs', level: 'advanced', title: 'Who is brute-forcing SSH?', task: 'Search /var/log/auth.log for failed logins and submit the attacking IP address.', hint: 'grep "Failed password" /var/log/auth.log. Which IP shows up most?', answer: '203.0.113.42'},
    {id: 'a-count', level: 'advanced', title: 'Count the attempts', task: 'Count how many failed password lines came from the attacker, using a pipe. Submit the number.', hint: 'grep "Failed password" /var/log/auth.log | grep 203.0.113.42 | wc -l', answer: '6'},
    {id: 'a-find', level: 'advanced', title: 'Find the leaked backup', task: 'Somewhere under /opt there is a .bak file with a password in it. Find it and submit the leaked password.', hint: 'find /opt -name "*.bak" then cat the file.', answer: 'Summer2024!'},
    {id: 'a-chmod', level: 'advanced', title: 'Lock down the SSH key', task: 'Your private key ~/.ssh/id_rsa is readable by everyone (644). Make it owner read/write only.', hint: 'chmod 600 ~/.ssh/id_rsa then ls -l ~/.ssh to confirm -rw-------.',
      check: function(c, t){ var f = t.node(HOME + '/.ssh/id_rsa'); return !!(f && f.mode === '600'); }},
    {id: 'a-ports', level: 'advanced', title: 'Exposed database cache', task: 'One data service listens on 0.0.0.0 (the whole network) when it should be local only. Submit its port.', hint: 'ss -tulpn. 127.0.0.1 = local only. Which data store is on 0.0.0.0?', answer: '6379'},
    {id: 'a-proc', level: 'advanced', title: 'Catch the miner', task: 'A process is burning ~98% CPU from a hidden folder in /tmp. Submit its PID.', hint: 'ps aux and look at the %CPU column and paths under /tmp.', answer: '1337'},
    {id: 'a-curl', level: 'advanced', title: 'Fingerprint the web server', task: 'Fetch only the HTTP response headers from http://target.lab and submit the Server header value.', hint: 'curl -I http://target.lab', answer: 'nginx/1.18.0'},
    {id: 'a-robots', level: 'advanced', title: 'Read the robots file', task: 'robots.txt on target.lab tells crawlers what to skip, which often reveals hidden paths. Submit the hidden admin path.', hint: 'curl http://target.lab/robots.txt', answer: '/admin-old'}
  ];

  /* ------------------------------------------------------------ helpers */
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function lev(a, b){
    var m = [], i, j;
    for (i = 0; i <= b.length; i++) m[i] = [i];
    for (j = 0; j <= a.length; j++) m[0][j] = j;
    for (i = 1; i <= b.length; i++) for (j = 1; j <= a.length; j++)
      m[i][j] = b[i-1] === a[j-1] ? m[i-1][j-1] : Math.min(m[i-1][j-1] + 1, m[i][j-1] + 1, m[i-1][j] + 1);
    return m[b.length][a.length];
  }
  function globRe(p){ return new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'); }
  function permStr(n){
    var s = n.type === 'dir' ? 'd' : '-';
    n.mode.split('').forEach(function(d){ d = +d; s += (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-'); });
    return s;
  }
  function norm(a){ return String(a).trim().toLowerCase().replace(/^["']|["']$/g, ''); }

  /* Split a line into tokens respecting single/double quotes. Returns {tokens, quoted[]} */
  function tokenize(line){
    var out = [], cur = '', q = null, had = false, i, ch;
    for (i = 0; i < line.length; i++){
      ch = line[i];
      if (q){ if (ch === q) q = null; else cur += ch; continue; }
      if (ch === '"' || ch === "'"){ q = ch; had = true; continue; }
      if (/\s/.test(ch)){ if (cur || had){ out.push(cur); cur = ''; had = false; } continue; }
      cur += ch;
    }
    if (q) return {error: 'unterminated quote ' + q};
    if (cur || had) out.push(cur);
    return {tokens: out};
  }
  function splitPipes(line){
    var parts = [], cur = '', q = null;
    for (var i = 0; i < line.length; i++){
      var ch = line[i];
      if (q){ if (ch === q) q = null; cur += ch; continue; }
      if (ch === '"' || ch === "'"){ q = ch; cur += ch; continue; }
      if (ch === '|'){ parts.push(cur); cur = ''; continue; }
      cur += ch;
    }
    parts.push(cur);
    return parts;
  }

  /* ------------------------------------------------------------ the terminal */
  function Terminal(opts){
    opts = opts || {};
    this.solved = clone(opts.solved || {});
    this.history = [];
    this.reset();
  }
  var T = Terminal.prototype;

  T.reset = function(){ this.fs = freshFS(); this.cwd = HOME; this.prevCwd = HOME; this.used = {}; };
  T.prompt = function(){ return USER + '@' + HOST + ':' + this.display(this.cwd) + '$ '; };
  T.display = function(p){ return p === HOME ? '~' : (p.indexOf(HOME + '/') === 0 ? '~' + p.slice(HOME.length) : p); };

  T.resolve = function(p){
    if (p == null || p === '') return this.cwd;
    if (p === '~') p = HOME; else if (p.indexOf('~/') === 0) p = HOME + p.slice(1);
    var parts = (p[0] === '/' ? p : this.cwd + '/' + p).split('/'), out = [];
    parts.forEach(function(s){ if (!s || s === '.') return; if (s === '..') out.pop(); else out.push(s); });
    return '/' + out.join('/');
  };
  T.node = function(abs){
    if (abs === '/') return this.fs;
    var n = this.fs, parts = abs.split('/').filter(Boolean);
    for (var i = 0; i < parts.length; i++){
      if (!n || n.type !== 'dir' || !Object.prototype.hasOwnProperty.call(n.children, parts[i])) return null;
      n = n.children[parts[i]];
    }
    return n;
  };
  T.isFile = function(abs){ var n = this.node(abs); return !!(n && n.type === 'file'); };
  T.parentOf = function(abs){ var i = abs.lastIndexOf('/'); return {dir: this.node(abs.slice(0, i) || '/'), name: abs.slice(i + 1)}; };
  T.canRead = function(abs, n){
    if (n.restricted) return false;
    if (abs.indexOf('/root') === 0) return false;
    if (abs === '/var/log/auth.log') return true; /* student is in the adm group in this lab */
    return true;
  };
  T.expand = function(args){
    var self = this, out = [];
    args.forEach(function(a){
      if (a.indexOf('*') < 0 && a.indexOf('?') < 0){ out.push(a); return; }
      var abs = self.resolve(a), i = abs.lastIndexOf('/'), dirAbs = abs.slice(0, i) || '/', pat = abs.slice(i + 1);
      var d = self.node(dirAbs);
      if (!d || d.type !== 'dir' || /[*?]/.test(dirAbs)){ out.push(a); return; }
      var re = globRe(pat), hits = Object.keys(d.children).filter(function(k){ return re.test(k) && (k[0] !== '.' || pat[0] === '.'); }).sort();
      if (!hits.length){ out.push(a); return; }
      var prefix = a.slice(0, a.lastIndexOf('/') + 1);
      hits.forEach(function(h){ out.push(prefix + h); });
    });
    return out;
  };

  /* Run one full input line. Returns {lines:[[text,cls]...], clear:bool, solvedNow:[ids], explain:cmd} */
  T.run = function(line, activeId){
    var res = {lines: [], clear: false, solvedNow: [], cmd: ''};
    var raw = String(line || '');
    if (raw.length > 500){ res.lines.push(['error: command too long (500 character limit in the simulator)', 'err']); return res; }
    var trimmed = raw.trim();
    if (!trimmed) return res;
    this.history.push(trimmed);
    if (this.history.length > 200) this.history.shift();

    var segs = splitPipes(trimmed), stdin = null, last = null, self = this, out = '';
    for (var i = 0; i < segs.length; i++){
      var seg = segs[i].trim();
      if (!seg){ res.lines.push(['syntax error near unexpected token `|\'', 'err']); return res; }
      /* output redirection on the last segment only */
      var redir = null, rp = findRedirect(seg);
      if (rp){
        if (i !== segs.length - 1){ res.lines.push(['redirection is only supported at the end of a pipeline here', 'err']); return res; }
        if (!rp.file){ res.lines.push(['bash: syntax error near unexpected token `newline\'', 'err']); return res; }
        seg = rp.cmd; redir = {append: rp.append, file: rp.file};
      }
      var tk = tokenize(seg);
      if (tk.error){ res.lines.push(['bash: ' + tk.error, 'err']); return res; }
      var argv = tk.tokens, cmd = argv[0], args = this.expand(argv.slice(1));
      res.cmd = res.cmd || cmd;
      var r = this.exec(cmd, args, stdin, activeId);
      if (r.clear) res.clear = true;
      if (r.err){ res.lines.push([r.err, 'err']); if (r.tip) res.lines.push([r.tip, 'hint']); last = null; out = ''; break; }
      out = r.out || '';
      if (redir){
        var w = this.writeFile(redir.file, out, redir.append);
        if (w){ res.lines.push([w, 'err']); return res; }
        out = '';
      }
      stdin = out;
      last = {cmd: cmd, args: args, flags: flagsOf(args), cwd: this.cwd, output: out, rich: r.rich};
      if (r.submitted) last.submitted = r.submitted;
      if (r.message) res.lines.push([r.message, r.messageCls || 'ok']);
    }
    if (last){
      if (last.rich) res.lines = res.lines.concat(last.rich);
      else if (out) out.replace(/\n$/, '').split('\n').forEach(function(l){ res.lines.push([l, '']); });
      this.used[last.cmd] = true;
      res.solvedNow = this.checkChallenges(last);
    }
    return res;
  };
  /* Find an unquoted > or >> and split "cmd > file". */
  function findRedirect(seg){
    var q = null;
    for (var i = 0; i < seg.length; i++){
      var ch = seg[i];
      if (q){ if (ch === q) q = null; continue; }
      if (ch === '"' || ch === "'"){ q = ch; continue; }
      if (ch === '>'){
        var app = seg[i + 1] === '>', file = seg.slice(i + (app ? 2 : 1)).trim().replace(/^["']|["']$/g, '');
        return {cmd: seg.slice(0, i), append: app, file: file};
      }
    }
    return null;
  }
  function flagsOf(args){ var f = ''; args.forEach(function(a){ if (/^-[a-zA-Z]+$/.test(a)) f += a.slice(1); }); return f; }

  T.checkChallenges = function(ctx){
    var self = this, now = [];
    CHALLENGES.forEach(function(ch){
      if (self.solved[ch.id]) return;
      var ok = false;
      if (ch.answer){
        ok = !!(ctx.submitted && norm(ctx.submitted) === norm(ch.answer) && (ch.id !== 'b-identity' || (self.used.whoami && self.used.hostname)));
      } else ok = !!ch.check(ctx, self);
      if (ok){ self.solved[ch.id] = Date.now(); now.push(ch.id); }
    });
    return now;
  };

  T.writeFile = function(p, text, append){
    var abs = this.resolve(p), par = this.parentOf(abs);
    if (!par.dir || par.dir.type !== 'dir') return 'bash: ' + p + ': No such file or directory';
    if (abs.indexOf('/etc') === 0 || abs.indexOf('/var') === 0 || abs.indexOf('/usr') === 0 || abs.indexOf('/root') === 0) return 'bash: ' + p + ': Permission denied';
    var ex = par.dir.children[par.name];
    if (ex && ex.type === 'dir') return 'bash: ' + p + ': Is a directory';
    if (ex && append) ex.content += text; else par.dir.children[par.name] = F(text, ex ? ex.mode : '644');
    return null;
  };

  T.exec = function(cmd, a, stdin, activeId){
    var self = this, fn = CMDS[cmd];
    if (fn) return fn.call(this, a, stdin, activeId);
    if (UNSUPPORTED[cmd]) return {err: cmd + ': not available in the simulator', tip: 'ⓘ ' + UNSUPPORTED[cmd]};
    var best = null, bd = 3;
    Object.keys(CMDS).forEach(function(k){ var d = lev(cmd, k); if (d < bd){ bd = d; best = k; } });
    return {err: cmd + ': command not found', tip: best ? 'Did you mean "' + best + '"? Type help to see every command.' : 'Type help to see the commands this simulator supports.'};
  };

  function readArgs(self, cmd, files, stdin){
    if (!files.length){
      if (stdin == null) return {err: cmd + ': missing file operand', tip: 'Usage: ' + DOCS[cmd][0]};
      return {text: stdin};
    }
    var text = '';
    for (var i = 0; i < files.length; i++){
      var abs = self.resolve(files[i]), n = self.node(abs);
      if (!n) return {err: cmd + ': ' + files[i] + ': No such file or directory', tip: 'Check the name with ls. Names are case-sensitive.'};
      if (n.type === 'dir') return {err: cmd + ': ' + files[i] + ': Is a directory', tip: 'Use ls ' + files[i] + ' to see inside a directory, or cd into it.'};
      if (!self.canRead(abs, n)) return {err: cmd + ': ' + files[i] + ': Permission denied', tip: 'This file is protected (mode ' + n.mode + '). Only root can read it, which is exactly the point.'};
      text += n.content;
    }
    return {text: text};
  }

  var CMDS = {
    help: function(){
      var rich = [['Commands in this simulator (type "man <command>" for details):', 'acc'], ['', '']];
      rich.push(['Basics:   ' + BEGINNER_CMDS.join('  '), '']);
      rich.push(['Advanced: ' + ADVANCED_CMDS.join('  '), '']);
      rich.push(['Extras:   history  man  explain  head  tail  wc  uname  id  rm  date  hint  submit  reset', '']);
      rich.push(['', '']);
      rich.push(['Pipes (|) and redirection (> >>) work. Tab completes, ↑/↓ recall history.', 'dim']);
      return {out: 'help', rich: rich};
    },
    pwd: function(){ return {out: this.cwd + '\n'}; },
    whoami: function(){ return {out: USER + '\n'}; },
    hostname: function(){ return {out: HOST + '\n'}; },
    id: function(){ return {out: 'uid=1000(student) gid=1000(student) groups=1000(student),4(adm)\n'}; },
    uname: function(a){ return {out: (a.indexOf('-a') >= 0 ? 'Linux edge-lab 6.8.0-edge #1 SMP x86_64 GNU/Linux (simulated)' : 'Linux') + '\n'}; },
    date: function(){ return {out: new Date().toUTCString() + '\n'}; },
    clear: function(){ return {out: '', clear: true}; },
    history: function(){ return {out: this.history.map(function(h, i){ return ('  ' + (i + 1)).slice(-4) + '  ' + h; }).join('\n') + '\n'}; },
    man: function(a){
      if (!a[0]) return {err: 'What manual page do you want?', tip: 'For example: man ls'};
      var d = DOCS[a[0]];
      if (!d) return {err: 'No manual entry for ' + a[0], tip: UNSUPPORTED[a[0]] ? 'ⓘ ' + UNSUPPORTED[a[0]] : 'Type help for the supported commands.'};
      return {out: 'x', rich: [[a[0].toUpperCase(), 'acc'], ['  ' + d[1], ''], ['', ''], ['USAGE    ' + d[0], ''], ['EXAMPLE  ' + d[2], 'ok']]};
    },
    hint: function(a, s, activeId){
      var ch = CHALLENGES.filter(function(c){ return c.id === activeId; })[0];
      if (!ch) return {out: 'x', rich: [['Pick a challenge from the list first, then type hint.', 'hint']]};
      return {out: 'x', rich: [['Hint for "' + ch.title + '": ' + ch.hint, 'hint']]};
    },
    submit: function(a){
      if (!a.length) return {err: 'submit: give an answer, e.g. submit 10.10.0.15'};
      var ans = a.join(' '), ok = CHALLENGES.some(function(c){ return c.answer && norm(c.answer) === norm(ans) && !this.solved[c.id]; }, this);
      var already = CHALLENGES.some(function(c){ return c.answer && norm(c.answer) === norm(ans) && this.solved[c.id]; }, this);
      return {out: '', submitted: ans, message: ok ? '' : (already ? 'Already solved, nice.' : '✗ "' + ans + '" is not the answer to any open challenge. Keep digging.'), messageCls: already ? 'ok' : 'err'};
    },
    reset: function(){ this.reset(); return {out: 'x', clear: true, rich: [['Virtual machine reset to a clean state. Your completed challenges are kept.', 'ok']]}; },
    explain: function(a){ return CMDS.man.call(this, a); },

    ls: function(a){
      var flags = flagsOf(a), paths = a.filter(function(x){ return x[0] !== '-'; }), self = this;
      var showAll = flags.indexOf('a') >= 0, long = flags.indexOf('l') >= 0;
      if (!paths.length) paths = ['.'];
      var rich = [], dirsOnly = [], fileRows = [];
      for (var q = 0; q < paths.length; q++){
        var qa = this.resolve(paths[q]), qn = this.node(qa);
        if (!qn) return {err: 'ls: cannot access \'' + paths[q] + '\': No such file or directory', tip: 'Run ls with no arguments to see what is in ' + this.display(this.cwd) + '.'};
        if (qn.type === 'file') fileRows.push(long ? [permStr(qn) + ' 1 student student ' + ('     ' + qn.content.length).slice(-5) + ' Dec 18 09:00 ' + paths[q], ''] : [paths[q], '']);
        else dirsOnly.push(paths[q]);
      }
      rich = rich.concat(fileRows);
      paths = dirsOnly;
      for (var p = 0; p < paths.length; p++){
        var abs = this.resolve(paths[p]), n = this.node(abs);
        if (abs === '/root') return {err: 'ls: cannot open directory \'/root\': Permission denied', tip: '/root is the administrator\'s home. Normal users cannot look inside.'};
        if (paths.length + fileRows.length > 1) rich.push([(p || fileRows.length ? '\n' : '') + paths[p] + ':', 'acc']);
        var entries = Object.keys(n.children).sort();
        if (showAll) entries = ['.', '..'].concat(entries);
        entries = entries.filter(function(k){ return showAll || k[0] !== '.'; });
        if (long){
          rich.push(['total ' + entries.length * 4, 'dim']);
          entries.forEach(function(k){
            var c = k === '.' || k === '..' ? D() : n.children[k];
            var size = c.type === 'dir' ? 4096 : c.content.length;
            var owner = abs.indexOf('/home/student') === 0 ? 'student student' : 'root    root   ';
            rich.push([permStr(c) + ' 1 ' + owner + ' ' + ('     ' + size).slice(-5) + ' Dec 18 09:00 ' + k, c.type === 'dir' ? 'dir' : (/x/.test(permStr(c).slice(1, 4)) ? 'exe' : '')]);
          });
        } else {
          /* coloured: one segment per entry */
          rich.push({segs: entries.map(function(k){
            var c = k === '.' || k === '..' ? D() : n.children[k];
            return [k + '  ', c.type === 'dir' ? 'dir' : (c.mode && /[1357]/.test(c.mode[0]) ? 'exe' : '')];
          })});
        }
      }
      var plain = rich.map(function(r){ return r.segs ? r.segs.map(function(s){ return s[0].trim(); }).join('\n') : r[0]; }).join('\n') + '\n';
      return {out: plain, rich: rich};
    },
    cd: function(a){
      var target = a[0] == null ? HOME : (a[0] === '-' ? this.prevCwd : a[0]);
      var abs = this.resolve(target), n = this.node(abs);
      if (!n) return {err: 'cd: ' + target + ': No such file or directory', tip: 'Use ls to see the folders here. "cd .." goes up, "cd ~" goes home.'};
      if (n.type !== 'dir') return {err: 'cd: ' + target + ': Not a directory', tip: target + ' is a file. Use cat ' + target + ' to read it.'};
      if (abs === '/root') return {err: 'cd: /root: Permission denied', tip: 'Only the root user may enter /root.'};
      this.prevCwd = this.cwd; this.cwd = abs; return {out: ''};
    },
    mkdir: function(a){
      var p = a.indexOf('-p') >= 0, names = a.filter(function(x){ return x !== '-p'; });
      if (!names.length) return {err: 'mkdir: missing operand', tip: 'Usage: mkdir folder-name'};
      for (var i = 0; i < names.length; i++){
        var abs = this.resolve(names[i]);
        if (!/^\/(home\/student|tmp)(\/|$)/.test(abs)) return {err: 'mkdir: cannot create directory \'' + names[i] + '\': Permission denied', tip: 'As a normal user you can create folders in your home (~) or /tmp.'};
        var parts = abs.split('/').filter(Boolean), n = this.fs;
        for (var j = 0; j < parts.length; j++){
          var nx = n.children[parts[j]];
          if (!nx){
            if (j < parts.length - 1 && !p) return {err: 'mkdir: cannot create directory \'' + names[i] + '\': No such file or directory', tip: 'The parent folder does not exist. Add -p to create parents too.'};
            nx = n.children[parts[j]] = D();
          } else if (j === parts.length - 1 && !p) return {err: 'mkdir: cannot create directory \'' + names[i] + '\': File exists'};
          if (nx.type !== 'dir') return {err: 'mkdir: \'' + parts[j] + '\' is a file, not a directory'};
          n = nx;
        }
      }
      return {out: ''};
    },
    touch: function(a){
      if (!a.length) return {err: 'touch: missing file operand', tip: 'Usage: touch file.txt'};
      for (var i = 0; i < a.length; i++){
        var abs = this.resolve(a[i]), par = this.parentOf(abs);
        if (!par.dir || par.dir.type !== 'dir') return {err: 'touch: cannot touch \'' + a[i] + '\': No such file or directory', tip: 'Create the folder first with mkdir.'};
        if (!/^\/(home\/student|tmp)\//.test(abs)) return {err: 'touch: cannot touch \'' + a[i] + '\': Permission denied', tip: 'You can create files in your home folder (~) or /tmp.'};
        if (!par.dir.children[par.name]) par.dir.children[par.name] = F('');
      }
      return {out: ''};
    },
    rm: function(a){
      var rec = /r/.test(flagsOf(a)), names = a.filter(function(x){ return x[0] !== '-'; });
      if (!names.length) return {err: 'rm: missing operand'};
      for (var i = 0; i < names.length; i++){
        var abs = this.resolve(names[i]), par = this.parentOf(abs), n = this.node(abs);
        if (!n) return {err: 'rm: cannot remove \'' + names[i] + '\': No such file or directory'};
        if (!/^\/(home\/student|tmp)\/./.test(abs)) return {err: 'rm: cannot remove \'' + names[i] + '\': Permission denied', tip: 'Good thing, too. Outside your home and /tmp, a normal user cannot delete system files.'};
        if (n.type === 'dir' && !rec) return {err: 'rm: cannot remove \'' + names[i] + '\': Is a directory', tip: 'Use rm -r to remove a folder and everything in it.'};
        delete par.dir.children[par.name];
      }
      return {out: ''};
    },
    cat: function(a, stdin){ var r = readArgs(this, 'cat', a, stdin); return r.err ? r : {out: r.text}; },
    head: function(a, stdin){ return headTail.call(this, 'head', a, stdin); },
    tail: function(a, stdin){ return headTail.call(this, 'tail', a, stdin); },
    wc: function(a, stdin){
      var l = a.indexOf('-l') >= 0, files = a.filter(function(x){ return x[0] !== '-'; });
      var r = readArgs(this, 'wc', files, stdin); if (r.err) return r;
      var lines = r.text ? r.text.replace(/\n$/, '').split('\n').length : 0;
      if (r.text === '') lines = 0;
      return {out: (l ? String(lines) : lines + ' ' + (r.text.split(/\s+/).filter(Boolean).length) + ' ' + r.text.length) + (files[0] ? ' ' + files[0] : '') + '\n'};
    },
    echo: function(a){
      var n = a[0] === '-n'; if (n) a = a.slice(1);
      var text = a.join(' ').replace(/\$(USER|HOME|HOSTNAME|PWD)\b/g, function(m, v){ return {USER: USER, HOME: HOME, HOSTNAME: HOST, PWD: this.cwd}[v]; }.bind(this))
                         .replace(/\$[A-Za-z_][A-Za-z0-9_]*/g, '');
      return {out: text + (n ? '' : '\n')};
    },
    grep: function(a, stdin){
      var flags = '', rest = [];
      a.forEach(function(x){ if (/^-[inrvcE]+$/.test(x)) flags += x.slice(1); else rest.push(x); });
      if (!rest.length) return {err: 'grep: missing pattern', tip: 'Usage: ' + DOCS.grep[0]};
      var pat = rest[0], files = rest.slice(1), re, self = this;
      try{ re = new RegExp(pat.replace(/\\\|/g, '|'), flags.indexOf('i') >= 0 ? 'i' : ''); }catch(e){ return {err: 'grep: invalid pattern'}; }
      var targets = [];
      if (flags.indexOf('r') >= 0){
        (files.length ? files : ['.']).forEach(function(f){ self.walk(self.resolve(f), function(p, n){ if (n.type === 'file' && self.canRead(p, n)) targets.push([self.display(p), n.content]); }); });
      } else if (files.length){
        for (var i = 0; i < files.length; i++){ var r = readArgs(this, 'grep', [files[i]], null); if (r.err) return r; targets.push([files[i], r.text]); }
      } else {
        if (stdin == null) return {err: 'grep: no input', tip: 'Give a file name, or pipe text in: cat file | grep word'};
        targets.push(['', stdin]);
      }
      var multi = targets.length > 1, out = [], count = 0;
      targets.forEach(function(t){
        var c = 0;
        t[1].replace(/\n$/, '').split('\n').forEach(function(line, i){
          var hit = re.test(line); if (flags.indexOf('v') >= 0) hit = !hit;
          if (!hit) return; c++;
          if (flags.indexOf('c') < 0) out.push((multi ? t[0] + ':' : '') + (flags.indexOf('n') >= 0 ? (i + 1) + ':' : '') + line);
        });
        if (flags.indexOf('c') >= 0) out.push((multi ? t[0] + ':' : '') + c);
        count += c;
      });
      return {out: out.length ? out.join('\n') + '\n' : ''};
    },
    find: function(a){
      var start = '.', name = null, type = null, perm = null, i = 0;
      if (a[0] && a[0][0] !== '-') { start = a[0]; i = 1; }
      for (; i < a.length; i++){
        if (a[i] === '-name' || a[i] === '-iname') name = {re: globRe(a[++i] || ''), ci: a[i - 1] === '-iname'};
        else if (a[i] === '-type') type = a[++i];
        else if (a[i] === '-perm') perm = (a[++i] || '').replace(/^[-\/]/, '');
        else return {err: 'find: unknown predicate \'' + a[i] + '\'', tip: 'Supported: -name, -iname, -type f|d, -perm MODE'};
      }
      if (name && name.ci) name.re = new RegExp(name.re.source, 'i');
      var abs = this.resolve(start), n = this.node(abs), self = this, out = [], denied = [];
      if (!n) return {err: 'find: \'' + start + '\': No such file or directory'};
      this.walk(abs, function(p, node){
        if (p === '/root' && p !== abs){ denied.push('find: \'/root\': Permission denied'); return false; }
        var base = p === '/' ? '/' : p.split('/').pop();
        if (name && !name.re.test(base)) return;
        if (type === 'f' && node.type !== 'file') return;
        if (type === 'd' && node.type !== 'dir') return;
        if (perm && node.mode !== perm) return;
        var shown = start === '.' ? (p === self.cwd ? '.' : './' + p.slice(self.cwd.length + (self.cwd === '/' ? 0 : 1))) : (start[0] === '/' || start[0] === '~' ? p : start.replace(/\/$/, '') + p.slice(abs.length));
        out.push(shown);
      });
      return {out: out.concat(denied).join('\n') + (out.length || denied.length ? '\n' : '')};
    },
    chmod: function(a){
      if (a.length < 2) return {err: 'chmod: missing operand', tip: 'Usage: chmod 600 file   (or chmod u+x file)'};
      var mode = a[0], files = a.slice(1);
      for (var i = 0; i < files.length; i++){
        var abs = this.resolve(files[i]), n = this.node(abs);
        if (!n) return {err: 'chmod: cannot access \'' + files[i] + '\': No such file or directory'};
        if (abs.indexOf(HOME) !== 0 && abs.indexOf('/tmp') !== 0) return {err: 'chmod: changing permissions of \'' + files[i] + '\': Operation not permitted', tip: 'You can only change permissions on files you own.'};
        if (/^[0-7]{3}$/.test(mode)) n.mode = mode;
        else {
          var m = /^([ugoa]*)([+\-=])([rwx]+)$/.exec(mode);
          if (!m) return {err: 'chmod: invalid mode: \'' + mode + '\'', tip: 'Use three octal digits like 600 / 644 / 755, or symbolic like u+x, go-r.'};
          var who = m[1] || 'a', bits = (m[3].indexOf('r') >= 0 ? 4 : 0) | (m[3].indexOf('w') >= 0 ? 2 : 0) | (m[3].indexOf('x') >= 0 ? 1 : 0);
          var d = n.mode.split('').map(Number);
          [['u', 0], ['g', 1], ['o', 2]].forEach(function(w){
            if (who.indexOf(w[0]) < 0 && who.indexOf('a') < 0) return;
            if (m[2] === '+') d[w[1]] |= bits; else if (m[2] === '-') d[w[1]] &= ~bits; else d[w[1]] = bits;
          });
          n.mode = d.join('');
        }
      }
      return {out: ''};
    },
    ps: function(){
      var rows = ['USER         PID %CPU %MEM COMMAND'];
      NET.procs.forEach(function(p){ rows.push((p[0] + '         ').slice(0, 9) + ('      ' + p[1]).slice(-7) + ('     ' + p[2]).slice(-5) + ('     ' + p[3]).slice(-5) + ' ' + p[4]); });
      return {out: rows.join('\n') + '\n'};
    },
    ss: function(a){ return sockets(a, 'ss'); },
    netstat: function(a){ return sockets(a, 'netstat'); },
    ip: function(a){
      var sub = a[0] || '';
      if (/^(a|addr|address)$/.test(sub) || (sub === '-br' && a[1] === 'a')){
        var rows = [];
        NET.ifaces.forEach(function(f, i){
          rows.push((i + 1) + ': ' + f.name + ': <' + (f.name === 'lo' ? 'LOOPBACK,UP' : 'BROADCAST,MULTICAST,UP') + '> mtu ' + (f.name === 'lo' ? 65536 : 1500) + ' state ' + f.state);
          rows.push('    link/' + (f.name === 'lo' ? 'loopback' : 'ether') + ' ' + f.mac);
          rows.push('    inet ' + f.ip + '/' + f.cidr + ' scope ' + (f.name === 'lo' ? 'host' : 'global') + ' ' + f.name);
        });
        return {out: rows.join('\n') + '\n'};
      }
      if (/^(r|route)$/.test(sub)) return {out: 'default via ' + NET.gateway + ' dev eth0\n10.10.0.0/24 dev eth0 proto kernel scope link src 10.10.0.15\n'};
      if (/^(l|link)$/.test(sub)) return {out: '1: lo: <LOOPBACK,UP> state UNKNOWN\n2: eth0: <BROADCAST,MULTICAST,UP> state UP\n'};
      return {err: 'ip: missing or unknown object "' + sub + '"', tip: 'Try ip a (addresses) or ip route (routes).'};
    },
    ping: function(a){
      var c = 4, host = null;
      for (var i = 0; i < a.length; i++){ if (a[i] === '-c'){ c = parseInt(a[++i], 10); } else if (a[i][0] !== '-') host = a[i]; }
      if (!host) return {err: 'ping: usage error: Destination address required', tip: 'Example: ping -c 3 target.lab'};
      if (!(c > 0)) return {err: 'ping: invalid count'};
      c = Math.min(c, 10);
      var ip = lookup(host);
      if (!ip) return {err: 'ping: ' + host + ': Name or service not known', tip: isExternal(host) ? 'The simulator has no internet access. Only lab hosts (target.lab, intranet.lab, mail.lab, gateway.lab) exist.' : 'Check the spelling, or look in /etc/hosts for valid lab names.'};
      var lat = NET.up[ip], rows = ['PING ' + host + ' (' + ip + ') 56(84) bytes of data.'];
      if (lat == null){
        rows.push('', '--- ' + host + ' ping statistics ---', c + ' packets transmitted, 0 received, 100% packet loss');
        return {out: rows.join('\n') + '\n'};
      }
      for (var k = 1; k <= c; k++) rows.push('64 bytes from ' + ip + ': icmp_seq=' + k + ' ttl=64 time=' + (lat + k * 0.013).toFixed(3) + ' ms');
      rows.push('', '--- ' + host + ' ping statistics ---', c + ' packets transmitted, ' + c + ' received, 0% packet loss');
      return {out: rows.join('\n') + '\n'};
    },
    curl: function(a){
      var head = false, url = null;
      a.forEach(function(x){ if (x === '-I' || x === '--head') head = true; else if (x[0] !== '-') url = x; });
      if (!url) return {err: 'curl: no URL specified', tip: 'Example: curl -I http://target.lab'};
      var m = /^(https?:\/\/)?([^\/:]+)(:\d+)?(\/.*)?$/.exec(url);
      if (!m) return {err: 'curl: (3) URL malformed'};
      var host = m[2], path = m[4] || '/', ip = lookup(host);
      if (!ip) return {err: 'curl: (6) Could not resolve host: ' + host, tip: isExternal(host) ? 'External sites are blocked: the simulator only talks to fictional lab hosts like target.lab.' : 'Valid lab web hosts: target.lab, intranet.lab, localhost:8080.'};
      var site = NET.http[ip];
      if (!site || (site.port && (m[3] || '') !== ':' + site.port)) return {err: 'curl: (7) Failed to connect to ' + host + (m[3] || ':80') + ': Connection refused', tip: ip === '127.0.0.1' ? 'The dev web app listens on port 8080 (see ss -tulpn): curl http://localhost:8080' : 'Nothing is listening there.'};
      var body = path === '/' ? site.body : site.paths[path], status = body == null ? '404 Not Found' : (body === '403 Forbidden' ? '403 Forbidden' : '200 OK');
      if (body == null) body = '<h1>404 Not Found</h1>\n'; if (body === '403 Forbidden') body = '<h1>403 Forbidden</h1>\n';
      var hdr = 'HTTP/1.1 ' + status + '\nServer: ' + site.server + '\nContent-Type: ' + (/\.txt$/.test(path) ? 'text/plain' : 'text/html') + '\nContent-Length: ' + body.length + '\n';
      return {out: head ? hdr : body};
    },
    nslookup: function(a){
      var host = a.filter(function(x){ return x[0] !== '-'; })[0];
      if (!host) return {err: 'nslookup: give a host name', tip: 'Example: nslookup target.lab'};
      var ip = lookup(host);
      if (!ip) return {out: 'Server:\t\t10.10.0.2\nAddress:\t10.10.0.2#53\n\n** server can\'t find ' + host + ': NXDOMAIN\n'};
      return {out: 'Server:\t\t10.10.0.2\nAddress:\t10.10.0.2#53\n\nName:\t' + host + '\nAddress: ' + ip + '\n'};
    },
    dig: function(a){
      var short = a.indexOf('+short') >= 0, rest = a.filter(function(x){ return x[0] !== '+' && x[0] !== '-'; });
      var host = rest[0], type = (rest[1] || 'A').toUpperCase();
      if (!host) return {err: 'dig: give a host name', tip: 'Example: dig target.lab   or   dig +short target.lab'};
      var ans = null;
      if (type === 'A') ans = lookup(host); else if (type === 'MX') ans = NET.mx[host] ? '10 ' + NET.mx[host] + '.' : null;
      else return {err: 'dig: record type ' + type + ' is not simulated', tip: 'Supported: A (default) and MX.'};
      if (short) return {out: ans ? ans + '\n' : ''};
      var rows = ['; <<>> DiG 9.18 (simulated) <<>> ' + host + (type !== 'A' ? ' ' + type : ''), ';; ->>HEADER<<- opcode: QUERY, status: ' + (ans ? 'NOERROR' : 'NXDOMAIN'), '', ';; QUESTION SECTION:', ';' + host + '.\t\tIN\t' + type];
      if (ans) rows.push('', ';; ANSWER SECTION:', host + '.\t300\tIN\t' + type + '\t' + ans);
      rows.push('', ';; SERVER: 10.10.0.2#53(10.10.0.2)');
      return {out: rows.join('\n') + '\n'};
    }
  };
  function headTail(cmd, a, stdin){
    var n = 10, files = [];
    for (var i = 0; i < a.length; i++){ if (a[i] === '-n') n = parseInt(a[++i], 10); else if (/^-\d+$/.test(a[i])) n = +a[i].slice(1); else files.push(a[i]); }
    var r = readArgs(this, cmd, files, stdin); if (r.err) return r;
    var lines = r.text.replace(/\n$/, '').split('\n');
    lines = cmd === 'head' ? lines.slice(0, n) : lines.slice(-n);
    return {out: lines.join('\n') + '\n'};
  }
  function sockets(a, tool){
    var rows = tool === 'ss' ? ['Netid State    Local Address:Port    Process'] : ['Proto Local Address          State       PID/Program name'];
    NET.sockets.forEach(function(s){
      if (tool === 'ss') rows.push((s.proto + '    ').slice(0, 6) + (s.state + '         ').slice(0, 9) + (s.local + '                   ').slice(0, 22) + 'users:(("' + s.proc + '",pid=' + s.pid + '))');
      else rows.push((s.proto + '    ').slice(0, 6) + (s.local + '                   ').slice(0, 23) + (s.state === 'UNCONN' ? '           ' : 'LISTEN      ') + s.pid + '/' + s.proc);
    });
    return {out: rows.join('\n') + '\n'};
  }
  function lookup(host){ host = String(host).toLowerCase().replace(/\.$/, ''); if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return host; return NET.dns[host] || null; }
  function isExternal(host){ return /\.(com|org|net|io|gov|edu|co|uk|dev|app)$/i.test(host) || /^\d+\.\d+\.\d+\.\d+$/.test(host); }

  T.walk = function(abs, fn){
    var self = this;
    (function go(p, n){
      if (fn(p, n) === false) return;
      if (n.type === 'dir') Object.keys(n.children).sort().forEach(function(k){ go((p === '/' ? '' : p) + '/' + k, n.children[k]); });
    })(abs, this.node(abs));
  };

  /* Tab completion: returns {line, options[]} */
  T.complete = function(line){
    var m = /^(.*?)([^\s]*)$/.exec(line), before = m[1], word = m[2];
    var isCmd = !before.trim() || /\|\s*$/.test(before);
    var opts;
    if (isCmd){
      opts = Object.keys(CMDS).filter(function(k){ return k.indexOf(word) === 0; }).sort();
    } else {
      var slash = word.lastIndexOf('/'), dirPart = slash >= 0 ? word.slice(0, slash + 1) : '', base = word.slice(slash + 1);
      var dir = this.node(this.resolve(dirPart || '.'));
      if (!dir || dir.type !== 'dir') return {line: line, options: []};
      opts = Object.keys(dir.children).filter(function(k){ return k.indexOf(base) === 0 && (base[0] === '.' || k[0] !== '.'); }).sort()
        .map(function(k){ return dirPart + k + (dir.children[k].type === 'dir' ? '/' : ''); });
    }
    if (opts.length === 1) return {line: before + opts[0] + (isCmd || !/\/$/.test(opts[0]) ? ' ' : ''), options: opts};
    if (opts.length > 1){
      var pre = opts.reduce(function(a, b){ var i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(0, i); });
      return {line: before + (pre.length > word.length ? pre : word), options: opts};
    }
    return {line: line, options: []};
  };

  return {
    Terminal: Terminal, CHALLENGES: CHALLENGES, DOCS: DOCS,
    BEGINNER_CMDS: BEGINNER_CMDS, ADVANCED_CMDS: ADVANCED_CMDS,
    COMMANDS: function(){ return Object.keys(CMDS); },
    HOME: HOME
  };
});
