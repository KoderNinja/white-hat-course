/* Ethical Edge learning paths: Beginner (Cybersecurity Foundations) and Advanced (Ethical Hacking
   and Security Research). Each module reorganises the existing lessons/labs (by id, from course.js
   and labs/) and adds what was missing: objectives, plain-language explanations, examples, an
   interactive exercise and a knowledge check. Question format is shared with assets/quiz.js:
     {type:'mc'|'tf'|'vuln'|'code'|'output'|'fix', q, code?, options[], answer, explain, why?[]}
   Exercise types: terminal (challenge ids), range (scenario id), match, fill, spot (click lines). */
(function(root, factory){
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EECurriculum = api;
})(this, function(){
  'use strict';
  var TF = ['True', 'False'];

  var beginner = [
  {
    id: 'B1', title: 'Introduction to Cybersecurity', time: '45 min',
    summary: 'What security people actually protect, who attacks, and the rules that keep ethical hacking legal.',
    objectives: ['Explain the CIA triad (confidentiality, integrity, availability) with everyday examples', 'Describe the difference between a threat, a vulnerability and a risk', 'Know why written permission (scope) is what separates ethical hacking from crime'],
    glossary: [['Threat', 'Someone or something that could cause harm (a criminal group, a careless insider, a flood).'], ['Vulnerability', 'A weakness that could be used to cause harm, such as an unpatched program or a reused password.'], ['Risk', 'How likely harm is, multiplied by how bad it would be.'], ['Exploit', 'A technique or piece of code that takes advantage of a vulnerability.'], ['Scope', 'The written list of systems you are allowed to test, and how.']],
    concepts: [
      ['The CIA triad', 'Almost every security problem breaks one of three promises. <b>Confidentiality</b>: only the right people can read the data (a leaked password list breaks it). <b>Integrity</b>: data is not changed without permission (an attacker editing a bank balance breaks it). <b>Availability</b>: the service works when you need it (a DDoS that takes a site offline breaks it).'],
      ['Threat, vulnerability, risk', 'A <b>vulnerability</b> is a weakness. A <b>threat</b> is who might use it. <b>Risk</b> is how likely and how bad. An unlocked shed (vulnerability) in a quiet village (low threat) holding garden tools (low impact) is low risk. The same lock on a bank vault is a different story.'],
      ['Who attacks, and why', 'Most attacks are about money: ransomware gangs, credential thieves, fraudsters. Others are spies (nation states), activists ("hacktivists") or insiders. The <a href="field-report.html">ShinyHunters field report</a> shows a real crew that mostly used phone calls, not clever code.'],
      ['White hat vs. black hat', 'The tools are identical. The difference is <b>permission</b>. Ethical hackers only test systems they own or have written authorisation to test, stay inside the agreed scope, and report what they find so it gets fixed. Everything in this course targets your own lab or the in-browser Range.']
    ],
    example: {caption: 'A one-paragraph scope statement (the most important document in any test)', code: 'Client:      Harbor Books Ltd (fictional)\nIn scope:    https://staging.harbor-books.lab, 10.10.0.0/24\nOut of scope: production, staff phones, physical offices\nWindow:      Mon-Fri 09:00-17:00 UTC\nAllowed:     web testing, password guessing max 5/min\nContact:     security@harbor-books.lab (24/7)\nSigned:      CTO, Harbor Books   Date: 2026-12-01'},
    exercise: {type: 'match', prompt: 'Match each incident to the part of the CIA triad it breaks.', pairs: [['A hospital\'s records are published online', 'Confidentiality'], ['An attacker changes the price of every item to $0', 'Integrity'], ['Ransomware encrypts the file server so nobody can work', 'Availability'], ['A stolen laptop with an unencrypted disk', 'Confidentiality']]},
    check: [
      {type: 'mc', q: 'A website is flooded with traffic and goes offline for six hours. Which part of the CIA triad was broken?', options: ['Confidentiality', 'Integrity', 'Availability', 'Authentication'], answer: 2, explain: 'Nothing was read or changed, but people could not use the service. That is availability.'},
      {type: 'tf', q: 'If a website has a security hole, it is legal to test it as long as you report what you find afterwards.', options: TF, answer: 1, explain: 'Good intentions are not permission. Testing without authorisation is illegal in most countries (for example the US CFAA and UK Computer Misuse Act), even if you report it. Use bug bounty programmes, which give written permission and rules.'},
      {type: 'mc', q: 'Which of these is a vulnerability rather than a threat?', options: ['A ransomware gang', 'A disgruntled employee', 'A server running software with a known, unpatched bug', 'A phishing campaign'], answer: 2, explain: 'The unpatched software is a weakness. The gang, employee and campaign are threats that might use it.'}
    ],
    labs: [{kind: 'lesson', id: '0.1', label: 'Build your practice lab'}, {kind: 'lesson', id: 'RT.1', label: 'Red, blue & purple teams'}, {kind: 'lesson', id: 'RT.2', label: 'Rules of engagement & the law'}, {kind: 'lesson', id: '1.2', label: 'Social engineering & phishing'}, {kind: 'lesson', id: '1.2+', label: 'Field report: ShinyHunters'}, {kind: 'lesson', id: '1.4', label: 'Malware basics'}, {kind: 'lesson', id: '1.4+', label: 'Real malware casebook'}, {kind: 'lab', id: '1.2-phishing-links', label: 'Code lab: phishing link checker'}, {kind: 'lab', id: '1.4-malware-signatures', label: 'Code lab: malware signatures'}, {kind: 'lesson', id: 'RT.9', label: 'Certs & career path'}]
  },
  {
    id: 'B2', title: 'Linux and Terminal Fundamentals', time: '60 min',
    summary: 'Move around a Linux system with confidence: files, folders, hidden files and reading text.',
    objectives: ['Navigate the filesystem with pwd, ls and cd', 'Create, read and write files with mkdir, touch, cat and echo', 'Understand absolute vs. relative paths and hidden files'],
    glossary: [['Terminal / shell', 'A text window where you type commands instead of clicking. The shell (usually bash or zsh) is the program that reads them.'], ['Directory', 'Another word for folder.'], ['Path', 'The address of a file. /home/student/notes.txt is absolute (starts at the top, /). notes/todo.txt is relative (starts where you are).'], ['~ (tilde)', 'Shortcut for your home directory.'], ['Hidden file', 'A file whose name starts with a dot, like .ssh. ls hides it unless you add -a.']],
    concepts: [
      ['Why the terminal?', 'Servers rarely have a screen and mouse. Security tools, log files and remote machines are all reached through a terminal, so it is the first skill every security role needs.'],
      ['Where am I, what is here', '<code>pwd</code> prints your current folder. <code>ls</code> lists its contents, <code>ls -a</code> includes hidden files, and <code>ls -l</code> shows permissions and sizes. <code>cd folder</code> moves into a folder, <code>cd ..</code> moves up one, and <code>cd</code> on its own takes you home.'],
      ['Making and reading files', '<code>mkdir lab</code> makes a folder. <code>touch notes.txt</code> makes an empty file. <code>cat notes.txt</code> prints a file. <code>echo "hello" &gt; notes.txt</code> writes text into a file (replacing it), and <code>&gt;&gt;</code> adds to the end instead.'],
      ['The Linux folder map', '<code>/home</code> holds users\' files, <code>/etc</code> holds configuration, <code>/var/log</code> holds logs, <code>/tmp</code> is scratch space anyone can write to (attackers love it), and <code>/root</code> is the administrator\'s home.']
    ],
    example: {caption: 'A first session', code: 'student@edge-lab:~$ pwd\n/home/student\nstudent@edge-lab:~$ ls -a\n.  ..  .secret_flag  .ssh  notes  projects  readme.txt\nstudent@edge-lab:~$ mkdir lab && cd lab\nstudent@edge-lab:~/lab$ echo "scope: my own lab only" > notes.txt\nstudent@edge-lab:~/lab$ cat notes.txt\nscope: my own lab only'},
    exercise: {type: 'terminal', prompt: 'Complete the beginner terminal challenges in the simulated shell.', ids: ['b-pwd', 'b-hidden', 'b-flag', 'b-nav', 'b-workspace', 'b-scope', 'b-identity']},
    check: [
      {type: 'output', q: 'You run these commands. What does the last one print?', code: '$ cd /var/log\n$ cd ..\n$ pwd', options: ['/var/log', '/var', '/', '/home/student'], answer: 1, explain: '.. means "the folder above". Going up from /var/log lands in /var.'},
      {type: 'mc', q: 'Which command shows hidden files such as .ssh?', options: ['ls -l', 'ls -a', 'cat -a', 'cd -a'], answer: 1, explain: '-a means "all", including names that start with a dot. -l is the long format (permissions, sizes) and does not show hidden files by itself.'},
      {type: 'mc', q: 'What does echo "hi" > notes.txt do if notes.txt already contains text?', options: ['Adds "hi" to the end', 'Replaces the contents with "hi"', 'Prints an error', 'Creates notes2.txt'], answer: 1, explain: 'A single > overwrites. Use >> to append. Mixing these up is a classic way to wipe a file.'},
      {type: 'tf', q: '/home/student/notes and notes are always the same folder.', options: TF, answer: 1, explain: '/home/student/notes is absolute: always the same place. notes is relative: it depends on where you currently are.'}
    ],
    labs: [{kind: 'terminal', id: 'b-pwd', label: 'Simulated terminal: beginner challenges'}, {kind: 'lesson', id: '1.1', label: 'The terminal & how the internet works'}, {kind: 'lab', id: '1.1-terminal-http', label: 'Code lab: terminal & HTTP basics'}, {kind: 'lesson', id: '1.6', label: 'Someone\'s in my computer (defence)'}]
  },
  {
    id: 'B3', title: 'Networking Fundamentals', time: '60 min',
    summary: 'How machines find and talk to each other: IP addresses, ports, protocols and packets.',
    objectives: ['Read an IP address and a subnet like 10.10.0.0/24', 'Explain what a port is and name common ones (22, 80, 443)', 'Use ip and ping to check your address and reachability'],
    glossary: [['IP address', 'A machine\'s address on a network, like 10.10.0.15.'], ['Subnet', 'A group of addresses. /24 means the first three numbers are fixed: 10.10.0.0 to 10.10.0.255.'], ['Port', 'A numbered door on a machine. One program listens on each (SSH on 22, HTTPS on 443).'], ['Protocol', 'An agreed set of rules for talking, like TCP, UDP, HTTP or DNS.'], ['Packet', 'A small chunk of data sent across the network with a from and to address.']],
    concepts: [
      ['Addresses', 'Every device on a network needs an IP address. Private ranges (10.x, 172.16-31.x, 192.168.x) are used inside homes and companies and are not reachable from the internet directly. <code>ip a</code> shows yours, and <code>127.0.0.1</code> (localhost) always means "this machine".'],
      ['Ports and services', 'An IP gets you to the machine, a port gets you to the program. A web server listens on 80 (HTTP) or 443 (HTTPS), SSH on 22, databases on ports like 5432 (PostgreSQL). A service listening on <code>0.0.0.0</code> accepts connections from the network; on <code>127.0.0.1</code> only from the machine itself.'],
      ['TCP vs. UDP', 'TCP sets up a connection with a handshake (SYN, SYN-ACK, ACK) and guarantees delivery and order: good for web pages and logins. UDP just sends: good for DNS lookups, video and games where speed matters more than every packet.'],
      ['Checking reachability', '<code>ping</code> sends small "are you there?" packets (ICMP) and times the reply. No reply does not always mean down: firewalls often block ping.']
    ],
    example: {caption: 'Who am I on the network, and is the target up?', code: '$ ip a\n2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500 state UP\n    inet 10.10.0.15/24 scope global eth0\n$ ping -c 3 target.lab\n64 bytes from 10.10.0.20: icmp_seq=1 ttl=64 time=0.43 ms\n...\n3 packets transmitted, 3 received, 0% packet loss'},
    exercise: {type: 'terminal', prompt: 'Find your IP address and check the target is reachable.', ids: ['a-ip', 'a-ping']},
    check: [
      {type: 'mc', q: 'Which port does HTTPS use by default?', options: ['22', '80', '443', '3306'], answer: 2, explain: '443 is HTTPS. 80 is plain HTTP, 22 is SSH, 3306 is MySQL.'},
      {type: 'output', q: 'ss shows this line. Who can connect to the database?', code: 'tcp  LISTEN  127.0.0.1:5432  users:(("postgres",pid=880))', options: ['Anyone on the internet', 'Anyone on the local network', 'Only programs on this same machine', 'Nobody, it is turned off'], answer: 2, explain: '127.0.0.1 is the loopback address, so only local programs can reach it. That is the safe default for a database.'},
      {type: 'tf', q: 'If ping gets no reply, the host is definitely offline.', options: TF, answer: 1, explain: 'Many firewalls drop ICMP. A host can ignore ping and still serve a website. Use other checks (like connecting to a port) before concluding.'}
    ],
    labs: [{kind: 'terminal', id: 'a-ip', label: 'Terminal: network identity challenges'}, {kind: 'lesson', id: '1.5', label: 'Network sniffing & MITM'}, {kind: 'lab', id: '1.5-sniffing-cookies', label: 'Code lab: sniffing cookies'}]
  },
  {
    id: 'B4', title: 'HTTP, DNS, and Web Technologies', time: '60 min',
    summary: 'What happens between typing a URL and seeing a page, and the pieces attackers poke at.',
    objectives: ['Trace a page load: DNS lookup, TCP/TLS connection, HTTP request and response', 'Read HTTP methods, status codes, headers and cookies', 'Use dig and curl to look up names and fetch pages'],
    glossary: [['DNS', 'The internet\'s phone book: turns names like target.lab into IP addresses.'], ['HTTP request', 'A message to a server: a method (GET, POST…), a path, headers and sometimes a body.'], ['Status code', 'The server\'s short answer: 200 OK, 302 redirect, 403 forbidden, 404 not found, 500 server error.'], ['Cookie', 'A small value the server asks your browser to store and send back, often used to remember that you logged in.'], ['TLS', 'The encryption behind HTTPS. It stops people on the network reading or changing the traffic.']],
    concepts: [
      ['From name to address', 'Your computer asks a DNS resolver "what is the IP of target.lab?". Records include <b>A</b> (IPv4 address), <b>AAAA</b> (IPv6), <b>MX</b> (mail server) and <b>CNAME</b> (alias). <code>dig target.lab</code> shows the full answer, <code>dig +short</code> just the address.'],
      ['The request', 'A browser sends something like <code>GET /search?q=dune HTTP/1.1</code> plus headers (Host, Cookie, User-Agent). Forms usually send <code>POST</code> with a body. Everything in a request can be changed by the user, which is why servers must never trust it.'],
      ['The response', 'The server replies with a status code, headers (Content-Type, Set-Cookie, security headers like Content-Security-Policy) and a body (HTML, JSON…). <code>curl -I</code> shows only the headers, which often reveal the server software and version.'],
      ['Front end and back end', 'HTML is structure, CSS is style, JavaScript runs in your browser. The back end (Python, PHP, Node…) runs on the server and talks to a database. Most web vulnerabilities live where user input crosses from one to the other.']
    ],
    example: {caption: 'An HTTP exchange, as seen by curl -i', code: '$ curl -i http://target.lab/\nHTTP/1.1 200 OK\nServer: nginx/1.18.0\nContent-Type: text/html\nSet-Cookie: session=6f1c...; HttpOnly; Secure\n\n<!doctype html>\n<title>Target Corp intranet</title>'},
    exercise: {type: 'terminal', prompt: 'Resolve the mail server and fingerprint the web server.', ids: ['a-dns', 'a-curl', 'a-robots']},
    check: [
      {type: 'mc', q: 'A server answers 403. What does that mean?', options: ['The page does not exist', 'You are not allowed to access it', 'The server crashed', 'You were redirected'], answer: 1, explain: '403 Forbidden: the server understood and refuses. 404 is not found, 500 is a server error, 302 is a redirect.'},
      {type: 'mc', q: 'Which DNS record tells you where to deliver email for a domain?', options: ['A', 'CNAME', 'MX', 'TXT'], answer: 2, explain: 'MX = mail exchanger. A records map names to IPv4 addresses, CNAMEs are aliases, TXT holds text such as SPF policies.'},
      {type: 'tf', q: 'A hidden form field cannot be changed by the user, so the server can trust it.', options: TF, answer: 1, explain: 'Hidden only means not displayed. Anyone can edit the request with browser dev tools, curl or a proxy like Burp. See the CoinCart Range scenario.'},
      {type: 'output', q: 'What can you learn from this header?', code: 'Server: Apache/2.4.49', options: ['Nothing useful', 'The exact web server version, which you can check against known vulnerabilities', 'The admin password', 'The server\'s IP address'], answer: 1, explain: 'Version banners let attackers look up CVEs (2.4.49 had a famous path traversal bug, CVE-2021-41773). Defenders often hide or minimise them.'}
    ],
    labs: [{kind: 'terminal', id: 'a-dns', label: 'Terminal: DNS & curl challenges'}, {kind: 'lesson', id: '1.1', label: 'The terminal & how the internet works'}, {kind: 'lab', id: '1.1-terminal-http', label: 'Code lab: HTTP basics'}, {kind: 'lesson', id: '2.9', label: 'DDoS & rate limiting'}]
  },
  {
    id: 'B5', title: 'Python for Cybersecurity', time: '75 min', isNew: true,
    summary: 'Just enough Python to read security scripts, automate boring checks and understand the Code Labs.',
    objectives: ['Read variables, lists, loops, if-statements and functions', 'Use Python to parse a log file and count events', 'Spot the difference between safe and unsafe ways of building commands and queries'],
    glossary: [['Variable', 'A named box holding a value: ip = "10.10.0.20".'], ['List / dict', 'A list is an ordered collection [1, 2, 3]. A dict maps keys to values {"user": "alice"}.'], ['Function', 'A named, reusable block of code: def check(ip): ...'], ['Library', 'Code someone else wrote that you import, e.g. requests, hashlib.'], ['Script', 'A .py file you run with python3 file.py.']],
    concepts: [
      ['Why Python', 'It is the most common language in security: exploit proof-of-concepts, scanners, log analysis, and every Code Lab in this course. You do not need to be a developer; you need to read it and change small things.'],
      ['The building blocks', 'Variables hold values, <code>if</code> makes decisions, <code>for</code> repeats work over a list, and functions package steps with a name. Indentation (spaces at the start of a line) is how Python knows which lines belong together.'],
      ['Automating a check', 'Security work is full of "look through 10,000 lines for X". A few lines of Python can count failed logins per IP (see the example) much faster than reading by eye.'],
      ['Code that handles input safely', 'The same habit protects you everywhere: never glue untrusted text into code. Use <code>subprocess.run(["ping", "-c", "1", host])</code> (a list, no shell) instead of <code>os.system("ping " + host)</code>, and parameterised SQL instead of string building.']
    ],
    example: {caption: 'Count failed SSH logins per IP from auth.log', code: 'from collections import Counter\nimport re\n\ncounts = Counter()\nwith open("/var/log/auth.log") as f:\n    for line in f:\n        m = re.search(r"Failed password .* from (\\S+)", line)\n        if m:\n            counts[m.group(1)] += 1\n\nfor ip, n in counts.most_common():\n    print(ip, n)\n# 203.0.113.42 6\n# 198.51.100.7 1'},
    exercise: {type: 'spot', prompt: 'This helper pings a host typed by a user. Click the line that lets an attacker run their own commands.', code: ['import os', '', 'def ping(host):', '    if not host:', '        return "no host"', '    os.system("ping -c 1 " + host)', '    return "sent"'], answer: [5], explain: 'os.system passes the whole string to a shell. A host of "8.8.8.8; cat /etc/passwd" runs a second command. Fix: subprocess.run(["ping", "-c", "1", host]) with no shell, plus validating the host.'},
    check: [
      {type: 'output', q: 'What does this print?', code: 'ports = [22, 80, 443]\nfor p in ports:\n    if p > 50:\n        print(p)', options: ['22', '80 then 443', '22 then 80 then 443', 'Nothing'], answer: 1, explain: 'The loop visits each port; only 80 and 443 are greater than 50.'},
      {type: 'code', q: 'Which line is the safe way to run ping on user input?', options: ['os.system("ping -c 1 " + host)', 'subprocess.run("ping -c 1 " + host, shell=True)', 'subprocess.run(["ping", "-c", "1", host])', 'eval("ping " + host)'], answer: 2, explain: 'Passing a list with no shell means host is a single argument; ; and | have no special meaning. The other three all hand attacker text to a shell or interpreter.'},
      {type: 'tf', q: 'In Python, indentation is just style and does not change what the code does.', options: TF, answer: 1, explain: 'Indentation defines blocks in Python. Moving a line in or out changes whether it is inside a loop or an if.'}
    ],
    labs: [{kind: 'lab', id: '1.3-password-storage', label: 'Code lab: password storage (Python)'}, {kind: 'lab', id: '1.2plus-identity-logs', label: 'Code lab: parse identity logs'}, {kind: 'lab', id: '2.2c-command-injection', label: 'Code lab: command injection'}, {kind: 'terminal', id: 'a-count', label: 'Terminal: count attempts with a pipe'}]
  },
  {
    id: 'B6', title: 'Introduction to Vulnerabilities', time: '50 min',
    summary: 'How weaknesses are found, named, scored and fixed: CVEs, CVSS, OWASP Top 10, patching.',
    objectives: ['Explain what a CVE and a CVSS score are', 'Name the main categories in the OWASP Top 10', 'Describe the lifecycle: discovery, disclosure, patch, update'],
    glossary: [['CVE', 'Common Vulnerabilities and Exposures: a public ID for one known bug, e.g. CVE-2021-44228 (Log4Shell).'], ['CVSS', 'A 0-10 severity score. 9.0+ is critical.'], ['Zero-day', 'A vulnerability being exploited before a fix exists.'], ['OWASP Top 10', 'A widely used list of the most serious web application risks.'], ['Misconfiguration', 'A weakness caused by settings (debug on, default passwords) rather than buggy code.']],
    concepts: [
      ['Where vulnerabilities come from', 'Bugs in code (injection, memory errors), bad design (trusting the client), weak settings (default passwords, debug mode) and people (phishing). Most real breaches use known, already-patched issues or stolen credentials, not exotic zero-days.'],
      ['Naming and scoring', 'When a bug is confirmed it gets a CVE ID and usually a CVSS score based on things like "can it be exploited over the network?" and "does it need a login?". Scores help prioritise, but context matters: a critical bug on a server nobody can reach may be less urgent than a medium bug on your login page.'],
      ['The OWASP Top 10', 'Broken access control, cryptographic failures, injection, insecure design, security misconfiguration, vulnerable components, authentication failures, integrity failures, logging failures and SSRF. The Advanced path has a module for most of them.'],
      ['Responsible disclosure', 'Finders report privately to the vendor, the vendor fixes, users patch, details are published. Bug bounty programmes formalise this with permission and rewards.']
    ],
    example: {caption: 'Reading a vulnerability record', code: 'CVE-2021-44228  (Log4Shell)\nProduct:  Apache Log4j 2.0-beta9 to 2.14.1\nType:     Remote code execution via JNDI lookups in logged text\nCVSS:     10.0 CRITICAL (network, no auth, no user interaction)\nFix:      upgrade to 2.17.1+; remove JndiLookup class as stopgap'},
    exercise: {type: 'range', prompt: 'Find what a hurried deployment left exposed on the staging server.', id: 'misconfig'},
    check: [
      {type: 'mc', q: 'What is a zero-day?', options: ['A bug fixed on the day it was found', 'A vulnerability exploited before a patch is available', 'A bug with CVSS score 0', 'Malware that deletes itself after a day'], answer: 1, explain: 'Defenders have had "zero days" to fix it. Most incidents still involve known bugs where a patch existed.'},
      {type: 'vuln', q: 'A production server shows full error stack traces and a /debug page listing environment variables. What category is this?', options: ['Injection', 'Security misconfiguration', 'Cryptographic failure', 'SSRF'], answer: 1, explain: 'The code may be fine; the settings are not. Debug mode should never be on in production.'},
      {type: 'tf', q: 'A CVSS 9.8 vulnerability is always more urgent to fix than a CVSS 6.5 one.', options: TF, answer: 1, explain: 'CVSS measures technical severity, not your situation. Exposure, exploitability in the wild and what the system holds all change priority.'}
    ],
    labs: [{kind: 'range', id: 'misconfig', label: 'Cyber Range: staging server left open'}, {kind: 'lesson', id: '2.7', label: 'Security misconfig & exposed secrets'}, {kind: 'lab', id: '2.7-misconfig-secrets', label: 'Code lab: misconfig & secrets'}, {kind: 'lesson', id: '1.3', label: 'Password attacks'}]
  },
  {
    id: 'B7', title: 'Web Security Fundamentals', time: '90 min',
    summary: 'The big three web bugs for beginners: SQL injection, cross-site scripting and broken access control.',
    objectives: ['Explain injection as "data treated as code"', 'Recognise reflected XSS and why output encoding fixes it', 'Spot an IDOR: changing an ID to see someone else\'s data'],
    glossary: [['Injection', 'When user input is mixed into code (SQL, HTML, shell) and changes what that code does.'], ['SQL', 'The language used to ask databases for data.'], ['XSS', 'Cross-site scripting: getting a website to run your JavaScript in other people\'s browsers.'], ['IDOR', 'Insecure direct object reference: accessing someone else\'s record by changing an ID.'], ['Encoding', 'Turning special characters into a safe form, e.g. < becomes &amp;lt; so the browser shows it instead of running it.']],
    concepts: [
      ['One idea behind injection', 'Programs build instructions out of text. If your input is glued in, a quote or angle bracket can end the "data" part and start writing "code". The universal fix is to keep data and code separate: parameterised queries for SQL, encoding for HTML, argument lists for shell commands.'],
      ['SQL injection in one picture', '<code>SELECT * FROM users WHERE name = \'</code><b>alice</b><code>\'</code> is fine. With input <b>\' OR \'1\'=\'1</b> the query becomes "where name is empty OR 1 equals 1", which is always true.'],
      ['XSS in one picture', 'A search page prints "Results for: <b>YOUR TEXT</b>". If your text is <code>&lt;img src=x onerror=alert(1)&gt;</code> and the page does not encode it, the browser creates an image, it fails to load, and your JavaScript runs.'],
      ['Access control', 'Logging in proves who you are (authentication). The server must also check what you are allowed to see on every request (authorisation). If /invoices/1002 is yours, /invoices/1001 should not open just because you typed it.']
    ],
    example: {caption: 'Vulnerable vs. fixed query', code: '# vulnerable: input becomes part of the SQL\ncur.execute("SELECT * FROM users WHERE name = \'" + name + "\'")\n\n# fixed: input is sent separately as data\ncur.execute("SELECT * FROM users WHERE name = ?", (name,))'},
    exercise: {type: 'range', prompt: 'Exploit and verify the IDOR in Invoicely (then try SQLi and XSS in the Range).', id: 'idor'},
    check: [
      {type: 'vuln', q: 'Which input is most likely to reveal a SQL injection bug in a login form?', options: ['alice', '\' OR \'1\'=\'1', '<b>hi</b>', '../../etc/passwd'], answer: 1, explain: 'The quote breaks out of the SQL string and OR 1=1 makes the condition always true. <b> tests HTML injection and ../ tests path traversal.'},
      {type: 'fix', q: 'What is the best fix for reflected XSS in a search page?', options: ['Block the word "script"', 'Encode user input when writing it into HTML', 'Only allow searches on weekdays', 'Ask users not to type HTML'], answer: 1, explain: 'Context-aware output encoding makes the browser display the text instead of running it. Blocklists like "script" are easy to bypass (onerror=, svg onload=…).'},
      {type: 'vuln', q: 'You are logged in as user 52 and open /api/orders/53. You see another customer\'s order. What is the vulnerability?', options: ['XSS', 'SQL injection', 'IDOR / broken access control', 'CSRF'], answer: 2, explain: 'The server authenticated you but never checked that order 53 belongs to you.'}
    ],
    labs: [{kind: 'range', id: 'sqli', label: 'Cyber Range: SQL injection'}, {kind: 'range', id: 'xss', label: 'Cyber Range: XSS'}, {kind: 'range', id: 'idor', label: 'Cyber Range: IDOR'}, {kind: 'lesson', id: '2.2a', label: 'SQL injection'}, {kind: 'lesson', id: '2.2b', label: 'Cross-site scripting'}, {kind: 'lesson', id: '2.4', label: 'IDOR & broken access control'}, {kind: 'lab', id: '2.4-idor', label: 'Code lab: IDOR'}]
  },
  {
    id: 'B8', title: 'Introductory Security Labs', time: '90 min',
    summary: 'Put it together: guided Range levels, a business-logic bug, and securing your own home and privacy.',
    objectives: ['Work through an exploit-then-fix cycle end to end', 'Find a business-logic flaw that no scanner would catch', 'Apply what you learned to your own devices and home network'],
    glossary: [['Business logic flaw', 'A bug in the rules of an app (e.g. negative quantities) rather than in its code syntax.'], ['Patch', 'A change that fixes a vulnerability.'], ['Verification', 'Re-testing after a fix to prove the attack no longer works and the feature still does.']],
    concepts: [
      ['The exploit-fix loop', 'Every lab here follows the same rhythm professionals use: reproduce the issue, understand the root cause, apply the fix, then verify both that the attack fails and that real users are not broken.'],
      ['Logic bugs', 'Some of the most expensive bugs are perfectly valid code doing the wrong thing: accepting a price from the browser, allowing a quantity of -9, letting a coupon apply twice. Ask "what does the server assume?" and then break the assumption.'],
      ['Bringing it home', 'The same principles protect you: unique passwords in a manager, MFA, updates, a router that is not on its default password, and fewer apps that can see your camera, location and contacts.']
    ],
    example: {caption: 'Tampering with a request in CoinCart', code: 'POST /cart/add\nCookie: cart=c1\n\nitem=headphones&qty=1&price=0     <- price came from the browser\n\nPOST /checkout   ->  "Order placed. Charged 0.00"'},
    exercise: {type: 'range', prompt: 'Break CoinCart\'s checkout with a tampered price or quantity, then verify the fix.', id: 'validation'},
    check: [
      {type: 'mc', q: 'After applying a fix, what two things should verification prove?', options: ['The code compiles and looks nicer', 'The attack fails and legitimate use still works', 'The tester is happy and the logs are empty', 'The vulnerability scanner finds nothing'], answer: 1, explain: 'A fix that breaks the feature will be rolled back. A fix that does not stop the attack is not a fix. Test both.'},
      {type: 'vuln', q: 'A shop lets you add qty=-5 of an item and your total drops. What kind of issue is this?', options: ['Business logic / input validation flaw', 'XSS', 'Weak TLS', 'DNS spoofing'], answer: 0, explain: 'Nothing was injected; the server simply never validated that quantity is a positive whole number in range.'},
      {type: 'tf', q: 'Using a password manager with unique passwords limits the damage when one website is breached.', options: TF, answer: 0, explain: 'Credential stuffing relies on reuse. A unique password per site means a leak from one cannot unlock the others.'}
    ],
    labs: [{kind: 'range', id: 'validation', label: 'Cyber Range: CoinCart'}, {kind: 'page', id: 'practice.html', label: 'The Range: 6 guided warm-up levels'}, {kind: 'lesson', id: 'C.2', label: 'Protecting your home'}, {kind: 'lesson', id: 'C.3', label: 'Going fully private'}, {kind: 'lab', id: 'C2-home-audit', label: 'Code lab: home audit'}, {kind: 'lab', id: 'C3-privacy-exif', label: 'Code lab: privacy & EXIF'}]
  }
  ];

  var advanced = [
  {
    id: 'A1', title: 'Advanced Linux and System Administration', time: '75 min',
    summary: 'Permissions, processes, services and logs: the sysadmin skills that both attackers and defenders live in.',
    objectives: ['Read and set Unix permissions (octal and symbolic), including SUID', 'Triage a host: listening services, suspicious processes, auth logs', 'Chain grep, wc and find into fast investigative one-liners'],
    concepts: [
      ['Permissions model', 'Each file has owner/group/other bits for read (4), write (2), execute (1). <code>600</code> = owner rw only (private keys), <code>644</code> = world-readable, <code>755</code> = world-executable. SUID (<code>4755</code>) makes a program run as its owner, so a SUID-root binary that can spawn a shell is an instant privilege escalation. <code>find / -perm -4000 -type f 2&gt;/dev/null</code> lists them.'],
      ['Services and exposure', '<code>ss -tulpn</code> maps listening sockets to processes. Bind addresses matter: <code>0.0.0.0:6379</code> (Redis reachable from the network, historically abused for RCE) vs. <code>127.0.0.1:5432</code>. Each exposed service should be justified, patched and firewalled.'],
      ['Process triage', '<code>ps aux</code> shows owner, CPU, memory and full command line. Red flags: binaries running from <code>/tmp</code> or <code>/dev/shm</code>, names imitating kernel threads (<code>kworkerd</code>), outbound mining pool URLs, unexpected parents.'],
      ['Logs and pipelines', '<code>/var/log/auth.log</code> (or <code>journalctl -u ssh</code>) records logins and sudo. <code>grep "Failed password" auth.log | awk \'{print $(NF-3)}\' | sort | uniq -c | sort -nr</code> ranks brute-force sources in one line.']
    ],
    example: {caption: 'Five-minute host triage', code: 'ss -tulpn                              # what listens, and where\nps aux --sort=-%cpu | head             # what is busy\nfind / -perm -4000 -type f 2>/dev/null # SUID binaries\ngrep -c "Failed password" /var/log/auth.log\nls -la /tmp /dev/shm                   # attacker scratch space'},
    exercise: {type: 'terminal', prompt: 'Lock down the key, find the exposed service and catch the miner.', ids: ['a-chmod', 'a-ports', 'a-proc', 'a-logs', 'a-count', 'a-find']},
    check: [
      {type: 'output', q: 'What does this permission string allow?', code: '-rwsr-xr-x 1 root root 54256 /usr/local/bin/backup', options: ['Only root can run it', 'Anyone can run it and it runs with root privileges', 'It is a directory', 'Nobody can write to it, including root'], answer: 1, explain: 'The s in the owner execute slot is SUID: it runs as the owner (root) regardless of who launches it. If it can be tricked into running other commands, that is root.'},
      {type: 'mc', q: 'chmod 640 file.txt results in…', options: ['rw-r-----', 'rw-r--r--', 'rwxr-----', 'r--r-----'], answer: 0, explain: '6 = rw (owner), 4 = r (group), 0 = nothing (others).'},
      {type: 'output', q: 'ps aux shows this. What is the most likely explanation?', code: 'www-data  4121 99.1  3.4 /dev/shm/.k --url pool.example:3333 -t 4', options: ['Normal web server worker', 'A cryptominer dropped through the web app', 'A kernel thread', 'A database backup'], answer: 1, explain: 'High CPU, hidden binary in /dev/shm, running as the web user, connecting to a mining pool: classic post-exploitation cryptojacking.'}
    ],
    labs: [{kind: 'terminal', id: 'a-chmod', label: 'Terminal: advanced challenges'}, {kind: 'lesson', id: '3.1', label: 'Privilege escalation'}, {kind: 'lesson', id: '3.9', label: 'Ransomware: anatomy & survival'}, {kind: 'lab', id: '3.9-ransomware-fim', label: 'Code lab: file integrity monitoring'}, {kind: 'lab', id: '1.6-mac-persistence-audit', label: 'Code lab: persistence audit'}]
  },
  {
    id: 'A2', title: 'Web Application Security', time: '90 min',
    summary: 'Methodology for testing a web app: mapping, trust boundaries, and the bug classes beyond the classics.',
    objectives: ['Map an application\'s attack surface (routes, parameters, roles, trust boundaries)', 'Test for mass assignment, function-level access control, CSRF, path traversal and template injection', 'Write findings that tie root cause to a concrete fix'],
    concepts: [
      ['Mapping first', 'Proxy all traffic through Burp or ZAP, click every feature as each role, and build a table of endpoints × parameters × who may call them. Read robots.txt, JS bundles and API docs (OpenAPI/Swagger) for hidden routes.'],
      ['Trust boundaries', 'Any value crossing from client to server is attacker-controlled: query strings, JSON fields, headers (X-Forwarded-For, X-Role), cookies, file names. List the server-side assumption behind each and test it.'],
      ['Beyond the classics', '<b>Mass assignment</b>: frameworks binding every JSON key onto a model. <b>CSRF</b>: state changes accepted from cross-site requests without a token/SameSite. <b>Path traversal</b>: <code>../</code> in file parameters. <b>SSTI</b>: <code>{{7*7}}</code> evaluating in Jinja2. <b>Command injection</b>: shell metacharacters reaching <code>os.system</code>.'],
      ['Defence in depth', 'Allowlist input, encode output, central authorisation middleware, CSRF tokens + SameSite cookies, least-privileged service accounts, security headers, and logging of denied actions so attacks are visible.']
    ],
    example: {caption: 'Mass assignment probe', code: 'PATCH /api/me HTTP/1.1\nCookie: session=agent-7\nContent-Type: application/json\n\n{"display_name":"Dana","role":"admin","is_admin":true}\n\n# Vulnerable response echoes "role": "admin"\n# Secure response: 400 {"error":"not editable: is_admin, role"}'},
    exercise: {type: 'range', prompt: 'Escalate to admin in TeamDesk via mass assignment, then verify the allowlist fix.', id: 'access'},
    check: [
      {type: 'code', q: 'Which handler is vulnerable to mass assignment?', code: 'A) user.update(display_name=data["display_name"])\nB) for k, v in data.items(): setattr(user, k, v)\nC) if set(data) - {"display_name"}: abort(400)', options: ['A', 'B', 'C', 'None of them'], answer: 1, explain: 'B copies every attacker-supplied key (role, is_admin, balance…) onto the model. A binds one named field; C rejects unexpected fields.'},
      {type: 'fix', q: 'An admin-only endpoint is protected only by hiding its link for non-admins. Best fix?', options: ['Obfuscate the URL', 'Check the caller\'s role on the server for every request to it', 'Add a CAPTCHA', 'Rate-limit it'], answer: 1, explain: 'Function-level access control must be enforced server-side. Hidden or obfuscated URLs are discovered from JS bundles, logs and guessing.'},
      {type: 'vuln', q: 'Submitting {{7*7}} in a "name" field returns "Hello 49". What should you suspect?', options: ['Stored XSS', 'Server-side template injection', 'SQL injection', 'Open redirect'], answer: 1, explain: 'The server evaluated your input as a template expression. In Jinja2 this can escalate to remote code execution; see lesson 2.2e.'}
    ],
    labs: [{kind: 'range', id: 'access', label: 'Cyber Range: TeamDesk'}, {kind: 'range', id: 'misconfig', label: 'Cyber Range: staging misconfig'}, {kind: 'lesson', id: '2.2c', label: 'Command injection'}, {kind: 'lesson', id: '2.2e', label: 'Template injection (SSTI)'}, {kind: 'lesson', id: '2.5', label: 'CSRF'}, {kind: 'lesson', id: '2.6', label: 'File upload & path traversal'}, {kind: 'lesson', id: '3.5', label: 'API attacks'}, {kind: 'lesson', id: 'P.2', label: 'Injection payloads via curl'}, {kind: 'lab', id: '2.5-csrf', label: 'Code lab: CSRF'}, {kind: 'lab', id: '2.6-path-traversal-upload', label: 'Code lab: path traversal'}, {kind: 'lab', id: '2.2e-ssti', label: 'Code lab: SSTI'}, {kind: 'lab', id: '3.5-api-attacks', label: 'Code lab: API attacks'}]
  },
  {
    id: 'A3', title: 'SQL Injection', time: '90 min',
    summary: 'Error-based, UNION-based, boolean and time-based blind SQLi, NoSQL variants, and how to prove the fix.',
    objectives: ['Fingerprint an injectable parameter and the database engine', 'Extract data with UNION SELECT and infer it blind (boolean/time)', 'Fix with parameterised queries and reduce blast radius with least privilege'],
    concepts: [
      ['Finding the injection point', 'Probe each parameter with <code>\'</code>, <code>"</code>, <code>)</code>, then balanced pairs (<code>\'\'</code>). An error that disappears when quotes balance is strong evidence. Compare <code>AND 1=1</code> vs <code>AND 1=2</code> responses for boolean differences.'],
      ['UNION-based extraction', 'Determine the column count (<code>ORDER BY n</code> until error, or <code>UNION SELECT NULL,NULL…</code>), find which columns render, then read metadata: <code>sqlite_master</code>, <code>information_schema.tables</code>, and finally the target table.'],
      ['Blind techniques', 'When nothing is echoed: boolean (<code>AND substr(password,1,1)=\'a\'</code> changes the page) or time-based (<code>AND pg_sleep(3)</code>, <code>IF(…,SLEEP(3),0)</code>). sqlmap automates this, but you must understand it to verify results and avoid harming data.'],
      ['The fix and its limits', 'Parameterised queries separate code from data for <b>values</b>. Identifiers (column names in ORDER BY) cannot be parameters: map them through an allowlist. Add least-privileged DB users, generic error pages and WAF/monitoring as layers, not substitutes.']
    ],
    example: {caption: 'UNION extraction against the Range\'s SQLite', code: "/search?q=' ORDER BY 3--          -> error: 1st ORDER BY term out of range\n/search?q=' UNION SELECT 1,2--     -> two columns, both rendered\n/search?q=' UNION SELECT name, sql FROM sqlite_master--\n/search?q=' UNION SELECT username, password FROM users--"},
    exercise: {type: 'range', prompt: 'Read the admin password from Harbor Books using UNION SELECT, then verify the parameterised fix.', id: 'sqli'},
    check: [
      {type: 'output', q: 'ORDER BY 2 works but ORDER BY 3 returns an error. What does that tell you?', code: "q=' ORDER BY 2-- -> 200\nq=' ORDER BY 3-- -> 500 'ORDER BY term out of range'", options: ['The table has 3 rows', 'The query selects 2 columns', 'The DB is MySQL', 'Injection is not possible'], answer: 1, explain: 'ORDER BY n refers to the nth selected column; it fails once n exceeds the column count. Your UNION must therefore select 2 columns.'},
      {type: 'fix', q: 'A report has ?sort=price that goes into ORDER BY. How do you fix injection there?', options: ['Use a ? placeholder for the column name', 'Map sort to an allowlist of known column names', 'Escape quotes', 'Base64-encode the value'], answer: 1, explain: 'Placeholders bind values, not identifiers. Map user choices onto a fixed set like {"price": "price", "name": "name"}.'},
      {type: 'vuln', q: 'A login form returns no errors, but a request with \' AND SLEEP(5)-- takes 5 seconds longer. What is this?', options: ['Time-based blind SQL injection', 'A slow server', 'DoS', 'Reflected XSS'], answer: 0, explain: 'The database executed your SLEEP, proving injection even though no output is shown.'},
      {type: 'tf', q: 'A web application firewall (WAF) is an adequate replacement for parameterised queries.', options: TF, answer: 1, explain: 'WAF rules are routinely bypassed with encoding and syntax variations. Fix the code; treat a WAF as an extra layer.'}
    ],
    labs: [{kind: 'range', id: 'sqli', label: 'Cyber Range: Harbor Books SQLi'}, {kind: 'lesson', id: '2.2a', label: 'SQL injection'}, {kind: 'lesson', id: '2.2d', label: 'NoSQL & LDAP injection'}, {kind: 'lab', id: '2.2a-sqli', label: 'Code lab: SQLi'}, {kind: 'lab', id: '2.2d-nosql-ldap', label: 'Code lab: NoSQL & LDAP'}]
  },
  {
    id: 'A4', title: 'Cross-Site Scripting (XSS)', time: '75 min',
    summary: 'Reflected, stored and DOM XSS, encoding contexts, CSP, and what an attacker can really do with script execution.',
    objectives: ['Distinguish reflected, stored and DOM-based XSS', 'Choose the right encoding for HTML body, attribute, JavaScript and URL contexts', 'Design a Content Security Policy that blocks inline script'],
    concepts: [
      ['Three flavours', '<b>Reflected</b>: payload in the request, echoed in the response (needs a lure link). <b>Stored</b>: saved server-side and served to every viewer. <b>DOM</b>: client-side JavaScript moves untrusted data (location.hash, postMessage) into a sink such as <code>innerHTML</code> without the server ever seeing it.'],
      ['Context decides the encoding', 'Inside HTML text, encode <code>&lt; &gt; &amp;</code>. Inside an attribute, also quotes. Inside a <code>&lt;script&gt;</code> block, JSON-encode. Inside <code>href</code>, also reject <code>javascript:</code> URLs. Templating engines with auto-escaping handle the common cases; <code>|safe</code> or <code>dangerouslySetInnerHTML</code> turns it off.'],
      ['Impact', 'Script runs as the victim on that origin: read the page and CSRF tokens, make authenticated requests, change account email, keylog forms, or steal non-HttpOnly cookies. Stored XSS in an admin panel can mean full account takeover.'],
      ['CSP as a safety net', '<code>Content-Security-Policy: script-src \'self\'; object-src \'none\'</code> blocks inline handlers and injected script tags. Nonces or hashes allow your own inline scripts. CSP reduces impact; encoding removes the bug.']
    ],
    example: {caption: 'DOM XSS sink and fix', code: '// vulnerable\ndocument.getElementById("msg").innerHTML = location.hash.slice(1);\n// #<img src=x onerror=alert(document.domain)>\n\n// fixed\ndocument.getElementById("msg").textContent = location.hash.slice(1);'},
    exercise: {type: 'range', prompt: 'Trigger reflected and stored XSS in Pinboard\'s sandbox, then verify encoding + CSP.', id: 'xss'},
    check: [
      {type: 'code', q: 'Which line introduces DOM XSS?', code: '1 const q = new URLSearchParams(location.search).get("q");\n2 title.textContent = q;\n3 results.innerHTML = "<p>" + q + "</p>";\n4 input.value = q;', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], answer: 2, explain: 'innerHTML parses the string as HTML. textContent and .value treat it as text.'},
      {type: 'vuln', q: 'Encoded output prevents <script> in the body, but a profile "website" field is rendered as <a href="USER_INPUT">. What payload still works?', options: ['<script>alert(1)</script>', 'javascript:alert(1)', '{{7*7}}', '\' OR 1=1--'], answer: 1, explain: 'HTML-encoding does not stop a javascript: URL in href. Validate the scheme (allow only http/https).'},
      {type: 'tf', q: 'Setting the session cookie as HttpOnly prevents XSS.', options: TF, answer: 1, explain: 'HttpOnly only stops document.cookie from reading that cookie. The injected script can still act as the user within the page.'}
    ],
    labs: [{kind: 'range', id: 'xss', label: 'Cyber Range: Pinboard XSS'}, {kind: 'lesson', id: '2.2b', label: 'Cross-site scripting'}, {kind: 'lab', id: '2.2b-xss', label: 'Code lab: XSS'}, {kind: 'page', id: 'practice.html', label: 'Range level 5: stored XSS'}]
  },
  {
    id: 'A5', title: 'Authentication and Session Security', time: '75 min',
    summary: 'Password storage, brute force and credential stuffing, session tokens, MFA and their failure modes.',
    objectives: ['Explain why bcrypt/argon2 beat fast hashes and how cracking works', 'Identify forgeable, predictable or long-lived session tokens', 'Design login flows with rate limiting, MFA and secure cookie flags'],
    concepts: [
      ['Storing passwords', 'Never store plaintext or fast hashes (MD5, SHA-1, unsalted SHA-256). Use slow, salted algorithms (bcrypt, scrypt, argon2id) so each guess costs real time. Lesson 1.3 and P.4 crack weak hashes you generate yourself.'],
      ['Guessing at scale', 'Brute force tries many passwords for one user; <b>password spraying</b> tries one common password for many users; <b>credential stuffing</b> replays leaked username/password pairs. Defend with per-account and per-IP throttling, breached-password checks and MFA.'],
      ['Sessions', 'A session token must be unguessable (≥128 bits of randomness), stored server-side or cryptographically signed, rotated at login, invalidated at logout, and sent with <code>HttpOnly; Secure; SameSite</code>. A token that is just Base64(user=alice) is a username, not a secret.'],
      ['MFA and its bypasses', 'MFA stops most password-only attacks, but phishing proxies capture session cookies after login, and push-fatigue/help-desk social engineering defeat weak MFA (see the ShinyHunters field report). Phishing-resistant MFA (passkeys/FIDO2) binds to the real site.']
    ],
    example: {caption: 'Decoding a weak session cookie', code: '$ echo "dXNlcj1hbGljZTtyb2xlPXVzZXI=" | base64 -d\nuser=alice;role=user\n$ echo -n "user=admin;role=admin" | base64\ndXNlcj1hZG1pbjtyb2xlPWFkbWlu'},
    exercise: {type: 'range', prompt: 'Forge an admin session at Northgate, then verify random server-side sessions stop it.', id: 'auth'},
    check: [
      {type: 'fix', q: 'Which password storage is acceptable today?', options: ['SHA-256(password)', 'MD5(salt + password)', 'bcrypt with cost 12', 'AES-encrypted with a key in the config file'], answer: 2, explain: 'bcrypt is deliberately slow and salted. Fast hashes are cracked at billions per second on GPUs; reversible encryption fails as soon as the key leaks.'},
      {type: 'vuln', q: 'An attacker tries "Winter2026!" against 5,000 accounts once each. What attack is this, and why might per-account lockout miss it?', options: ['Brute force; lockout always catches it', 'Password spraying; each account sees only one failure', 'Credential stuffing; it uses hashes', 'Phishing; it needs email'], answer: 1, explain: 'Spraying stays under per-account thresholds. Detect it with per-IP/ASN limits and by alerting on many accounts failing with the same password pattern.'},
      {type: 'output', q: 'A login sets this cookie. What is wrong?', code: 'Set-Cookie: session=1001; Path=/', options: ['Nothing', 'Sequential, guessable value and no HttpOnly/Secure/SameSite flags', 'The Path is wrong', 'Cookies cannot contain numbers'], answer: 1, explain: 'Anyone can try 1000, 1002… to hijack sessions, and the cookie is exposed to scripts and plain HTTP.'}
    ],
    labs: [{kind: 'range', id: 'auth', label: 'Cyber Range: Northgate sessions'}, {kind: 'lesson', id: '2.3', label: 'Broken auth & session hijacking'}, {kind: 'lesson', id: '1.3', label: 'Password attacks'}, {kind: 'lesson', id: 'P.4', label: 'Password-cracking payloads'}, {kind: 'lesson', id: '2.9', label: 'DDoS & rate limiting'}, {kind: 'lab', id: '2.3-sessions', label: 'Code lab: sessions'}, {kind: 'lab', id: '2.9-rate-limiting', label: 'Code lab: rate limiting'}]
  },
  {
    id: 'A6', title: 'Server-Side Request Forgery', time: '60 min',
    summary: 'Making the server fetch URLs for you: internal services, cloud metadata, and robust defences.',
    objectives: ['Recognise features that fetch URLs (webhooks, previews, importers, PDF renderers)', 'Explain how SSRF reaches internal-only services and cloud metadata endpoints', 'Implement allowlists and network-level egress controls'],
    concepts: [
      ['What SSRF is', 'The app takes a URL from you and fetches it from the server. The server can reach things you cannot: <code>http://127.0.0.1:6379</code>, internal admin panels, and cloud metadata at <code>169.254.169.254</code>, which can hand out temporary cloud credentials.'],
      ['Why blocklists fail', 'Attackers use alternate encodings (<code>http://2130706433/</code>, <code>[::1]</code>, <code>0x7f.1</code>), DNS names that resolve to internal IPs, open redirects on allowed hosts, and DNS rebinding (resolve once to a public IP, then to 127.0.0.1).'],
      ['Defences that hold', 'Allowlist exact hosts/schemes; resolve the name yourself, reject private/link-local/loopback ranges, and connect to the IP you validated; disable redirects; require IMDSv2 tokens on AWS; and run fetchers in a network segment with egress filtering.']
    ],
    example: {caption: 'A naive "fetch preview" endpoint', code: '@app.get("/preview")\ndef preview():\n    url = request.args["url"]\n    return requests.get(url, timeout=3).text[:500]\n\n# GET /preview?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/'},
    exercise: {type: 'spot', prompt: 'Click the line whose check can be bypassed to reach internal services.', code: ['def fetch(url):', '    u = urlparse(url)', '    if u.scheme not in ("http", "https"):', '        abort(400)', '    if "localhost" in u.netloc or "127.0.0.1" in u.netloc:', '        abort(403)', '    return requests.get(url, allow_redirects=True).text'], answer: [4, 6], explain: 'Line 5 is a string blocklist: 127.1, 0x7f000001, [::1], 10.x and 169.254.169.254 all pass. Line 7 follows redirects, so an allowed external URL can bounce to an internal one. Resolve and check the IP against private ranges, pin it, and disable redirects.'},
    check: [
      {type: 'vuln', q: 'Why is 169.254.169.254 a prized SSRF target in the cloud?', options: ['It is the default gateway', 'It is the instance metadata service, which can return temporary IAM credentials', 'It hosts the admin panel of every site', 'It is a DNS server'], answer: 1, explain: 'Cloud metadata services expose instance details and role credentials. The 2019 Capital One breach used SSRF to read them. IMDSv2 requires a session token to mitigate this.'},
      {type: 'fix', q: 'Most robust SSRF defence for a webhook feature?', options: ['Block the word "localhost"', 'Allowlist destinations, resolve and validate the IP against private ranges, disable redirects, and restrict egress at the network level', 'Use HTTPS only', 'Limit URL length'], answer: 1, explain: 'Combine application validation (on the resolved IP, not the string) with network egress controls so a bypass in one layer is caught by the other.'},
      {type: 'tf', q: 'If an SSRF response body is never shown to the attacker, it is harmless.', options: TF, answer: 1, explain: 'Blind SSRF still lets attackers scan internal ports by timing, trigger internal actions (GET-based admin endpoints) and exfiltrate via DNS.'}
    ],
    labs: [{kind: 'lesson', id: '2.8', label: 'Server-side request forgery'}, {kind: 'lab', id: '2.8-ssrf', label: 'Code lab: SSRF'}, {kind: 'lesson', id: '3.4', label: 'Cloud misconfiguration'}]
  },
  {
    id: 'A7', title: 'Network Security Assessments', time: '90 min',
    summary: 'Scoped discovery, service enumeration, traffic analysis and wireless: the network half of a pentest.',
    objectives: ['Plan a scoped network assessment with rules of engagement', 'Enumerate hosts and services and interpret banners safely', 'Read packet captures to spot cleartext credentials and suspicious beacons'],
    concepts: [
      ['Scope before scanning', 'Get written authorisation listing ranges, times and forbidden techniques. Scan only what is listed: in this course that is your own lab, <code>scanme.nmap.org</code> (explicitly permitted by the Nmap project) and localhost.'],
      ['Discovery and enumeration', 'Host discovery (<code>nmap -sn</code>), port scan (<code>-sS</code>/<code>-sT</code>), service/version detection (<code>-sV</code>) and default scripts (<code>-sC</code>). Then enumerate each service: HTTP (headers, robots.txt, content discovery with ffuf), SMB shares, SNMP communities, TLS configuration.'],
      ['Traffic analysis', 'Wireshark/tcpdump show what really crosses the wire: HTTP Basic auth, FTP and Telnet credentials in cleartext, DNS queries revealing internal names, and periodic beacons (same size, regular interval) from implants. Lesson RT.5 catches a C2 beacon.'],
      ['Reporting network findings', 'Each finding: affected host/port, evidence (command + output), risk, and a fix (close the port, bind to localhost, patch the service, enforce TLS, segment the network).']
    ],
    example: {caption: 'Service fingerprint in the lab', code: '$ nmap -sV -sC -p 22,80,6379 10.10.0.20\nPORT     STATE SERVICE VERSION\n22/tcp   open  ssh     OpenSSH 8.9p1\n80/tcp   open  http    nginx 1.18.0\n| http-robots.txt: 2 disallowed entries\n|_/admin-old /backup\n6379/tcp open  redis   Redis key-value store 6.0.16 (no auth)'},
    exercise: {type: 'terminal', prompt: 'Enumerate the lab target: headers, robots.txt and exposed services.', ids: ['a-curl', 'a-robots', 'a-ports', 'a-dns']},
    check: [
      {type: 'output', q: 'Which finding is the most urgent?', code: '22/tcp   open  ssh    OpenSSH 9.6\n443/tcp  open  https  nginx 1.24\n6379/tcp open  redis  Redis 7.0 (no auth)', options: ['SSH on 22', 'HTTPS on 443', 'Redis on 6379 without authentication, reachable from the network', 'None'], answer: 2, explain: 'Unauthenticated Redis exposed to the network allows reading/writing all data and has historically led to RCE (writing SSH keys or cron files).'},
      {type: 'mc', q: 'You see the same 64-byte HTTPS request to an unknown host every 60 seconds ±2s from one workstation. Most likely?', options: ['Normal browsing', 'A C2 beacon from malware', 'NTP time sync', 'A DNS lookup'], answer: 1, explain: 'Regular, small, periodic connections to an unknown host are the signature of beaconing. Tools like RITA score this automatically.'},
      {type: 'tf', q: 'It is fine to run a port scan against a company\'s public website if you do not exploit anything.', options: TF, answer: 1, explain: 'Scanning without permission can breach computer misuse laws and terms of service. Only scan systems in your written scope.'}
    ],
    labs: [{kind: 'terminal', id: 'a-robots', label: 'Terminal: enumeration challenges'}, {kind: 'lesson', id: 'P.3', label: 'Recon & enumeration payloads'}, {kind: 'lesson', id: 'RT.3', label: 'OSINT & target profiling'}, {kind: 'lesson', id: '1.5', label: 'Network sniffing & MITM'}, {kind: 'lesson', id: '3.6', label: 'Wireless'}, {kind: 'lesson', id: 'RT.5', label: 'Command & control (detect the beacon)'}, {kind: 'lab', id: '3.6-wifi-psk-strength', label: 'Code lab: Wi-Fi PSK strength'}, {kind: 'lesson', id: 'RT.4', label: 'Initial access & phishing sims'}, {kind: 'lesson', id: 'RT.7', label: 'Chaining the attack path'}, {kind: 'lesson', id: 'C.1', label: 'Put it to work (pentest report)'}, {kind: 'lab', id: 'C1-pentest-report', label: 'Code lab: pentest report'}]
  },
  {
    id: 'A8', title: 'Privilege Escalation', time: '75 min',
    summary: 'From low-privilege shell to root: enumeration, misconfigurations, and how to harden against each path.',
    objectives: ['Run a methodical Linux privesc enumeration', 'Exploit PATH hijacking, writable scripts run as root, sudo misconfigurations and SUID binaries in the lab', 'Map each path to its hardening control'],
    concepts: [
      ['Enumerate, do not guess', 'Who am I (<code>id</code>, <code>sudo -l</code>), what runs as root (cron, systemd timers, services), what can I write (<code>find / -writable</code>), SUID/capabilities, kernel version, credentials in configs and history. Tools like LinPEAS speed this up; the checklist matters more.'],
      ['Common paths', '<b>sudo rules</b> allowing editors/interpreters (<code>sudo vim</code> → <code>:!sh</code>; see GTFOBins). <b>Writable scripts</b> executed by root cron. <b>PATH hijack</b>: a root script calls <code>tar</code> without a full path, and you control a directory earlier in PATH. <b>SUID</b> binaries that spawn shells. <b>Leaked credentials</b> reused for root.'],
      ['Hardening', 'Absolute paths in privileged scripts, root-owned non-writable script directories, minimal sudo rules (no shells or editors, use <code>sudoedit</code>), remove unnecessary SUID bits, patch kernels, and alert on new SUID files or sudo anomalies.']
    ],
    example: {caption: 'PATH hijack in the lab (lab 3.1)', code: '$ cat /etc/cron.d/backup\n* * * * * root PATH=/opt/tools:/usr/bin:/bin /opt/backup.sh\n$ cat /opt/backup.sh\ntar czf /backups/home.tgz /home       # no absolute path!\n$ ls -ld /opt/tools\ndrwxrwxrwx root root /opt/tools          # world-writable\n# attacker drops /opt/tools/tar -> runs as root next minute'},
    exercise: {type: 'spot', prompt: 'This script runs every minute as root. Click every line that creates a privilege escalation path.', code: ['#!/bin/bash', 'export PATH=/home/deploy/bin:$PATH', 'cd /var/www/app', 'tar czf /backups/app.tgz .', 'chmod 777 /backups/app.tgz', '/usr/bin/systemctl restart app'], answer: [1, 3], explain: 'Line 2 puts a user-writable directory first in PATH, and line 4 calls tar without a full path, so a fake /home/deploy/bin/tar runs as root. (Line 5 is bad hygiene since it makes backups world-writable/readable, but on its own it is not code execution.) Fix: fixed PATH, absolute binaries, restrictive permissions.'},
    check: [
      {type: 'output', q: 'sudo -l shows this. How can the user become root?', code: 'User dev may run the following commands on edge-lab:\n    (root) NOPASSWD: /usr/bin/find', options: ['They cannot', 'sudo find . -exec /bin/sh \\; -quit', 'Edit /etc/sudoers', 'Reboot the server'], answer: 1, explain: 'find can execute commands with -exec. Running it as root spawns a root shell. Never grant sudo on binaries listed in GTFOBins.'},
      {type: 'fix', q: 'Best fix for a root cron job that runs a script in a world-writable directory?', options: ['Rename the script', 'Make the script and its directory owned by root and not writable by others', 'Run it less often', 'Add a comment warning users'], answer: 1, explain: 'If anyone can modify what root executes, anyone is root. Ownership and permissions are the control.'},
      {type: 'tf', q: 'Kernel exploits are usually the first privesc technique to try because they are the most reliable.', options: TF, answer: 1, explain: 'Kernel exploits can crash the system and are a last resort. Misconfigurations (sudo, cron, SUID, credentials) are safer and far more common.'}
    ],
    labs: [{kind: 'lesson', id: '3.1', label: 'Privilege escalation'}, {kind: 'lab', id: '3.1-path-hijack-privesc', label: 'Code lab: PATH hijack privesc'}, {kind: 'terminal', id: 'a-chmod', label: 'Terminal: permissions'}, {kind: 'lesson', id: 'P.1', label: 'Reverse shell payloads (getting the first shell)'}]
  },
  {
    id: 'A9', title: 'Binary Exploitation Fundamentals', time: '90 min',
    summary: 'Memory layout, stack buffer overflows, and the mitigations (canaries, NX, ASLR, PIE) that make them hard.',
    objectives: ['Describe the stack frame: locals, saved frame pointer, return address', 'Explain how an unchecked copy overwrites the return address', 'Identify unsafe C functions and the compiler/OS mitigations against them'],
    concepts: [
      ['Memory in one minute', 'A running program has code, heap (dynamic allocations) and stack (function locals and return addresses). When a function returns, the CPU jumps to the address saved on the stack.'],
      ['The overflow', 'If <code>char buf[64]</code> receives 200 bytes via <code>strcpy</code> or <code>gets</code>, the extra bytes overwrite neighbouring stack data including the saved return address. Control that address and you control where execution goes next.'],
      ['Mitigations', '<b>Stack canaries</b> detect overwrites before return. <b>NX/DEP</b> stops executing data on the stack. <b>ASLR/PIE</b> randomise addresses. <b>FORTIFY_SOURCE</b> adds bounds checks. Modern exploits chain info leaks and ROP to defeat these, which is why memory-safe languages (Rust, Go) are the long-term fix.'],
      ['Safe code', 'Use bounded functions (<code>snprintf</code>, <code>strncpy</code> with explicit termination, <code>fgets</code>), check lengths, compile with <code>-fstack-protector-strong -D_FORTIFY_SOURCE=2 -pie</code>, and fuzz.']
    ],
    example: {caption: 'Lab 3.2 vulnerable function', code: 'void greet(const char *name) {\n    char buf[32];\n    strcpy(buf, name);          /* no length check */\n    printf("Hello %s\\n", buf);\n}\n/* fix */\nsnprintf(buf, sizeof buf, "%s", name);'},
    exercise: {type: 'spot', prompt: 'Click the line that can overflow the buffer.', code: ['#include <stdio.h>', '#include <string.h>', 'int check(char *input) {', '    char pin[8];', '    int ok = 0;', '    strcpy(pin, input);', '    if (strcmp(pin, "4831") == 0) ok = 1;', '    return ok;', '}'], answer: [5], explain: 'strcpy copies until the NUL byte with no regard for pin\'s 8 bytes. A long input overwrites ok (or the return address), bypassing the check. Use strncpy/snprintf with sizeof(pin) and validate length.'},
    check: [
      {type: 'mc', q: 'What does a stack canary do?', options: ['Encrypts the stack', 'Places a random value before the return address and aborts if it changed', 'Randomises library addresses', 'Prevents code on the stack from executing'], answer: 1, explain: 'The canary is checked before return. Randomising addresses is ASLR; non-executable stack is NX/DEP.'},
      {type: 'code', q: 'Which call is safe for reading a line into char buf[64]?', options: ['gets(buf)', 'scanf("%s", buf)', 'fgets(buf, sizeof buf, stdin)', 'strcpy(buf, argv[1])'], answer: 2, explain: 'fgets is bounded by the size you pass. gets was removed from C11 for being impossible to use safely; %s and strcpy are unbounded.'},
      {type: 'tf', q: 'With ASLR, NX and canaries enabled, stack overflows are no longer a risk.', options: TF, answer: 1, explain: 'They raise the bar. Info leaks plus return-oriented programming still defeat them; fixing the bug is what removes the risk.'}
    ],
    labs: [{kind: 'lesson', id: '3.2', label: 'Buffer overflows'}, {kind: 'lab', id: '3.2-buffer-overflow', label: 'Code lab: buffer overflow'}, {kind: 'lab', id: '3.8-static-analysis', label: 'Code lab: static analysis'}]
  },
  {
    id: 'A10', title: 'Active Directory Security', time: '90 min',
    summary: 'How Windows domains authenticate, the classic attack paths (Kerberoasting, delegation, ACL abuse) and their detections.',
    objectives: ['Explain Kerberos tickets (TGT/TGS) and NTLM at a high level', 'Describe Kerberoasting, AS-REP roasting, pass-the-hash and ACL-based paths', 'Map each to detections and hardening (tiering, gMSA, LAPS)'],
    concepts: [
      ['How AD authenticates', 'A user gets a Ticket Granting Ticket (TGT) from the domain controller, then service tickets (TGS) for each service. Service tickets are encrypted with the service account\'s password hash. NTLM is the older challenge-response protocol still widely enabled.'],
      ['Classic attack paths', '<b>Kerberoasting</b>: any user requests TGS tickets for accounts with SPNs and cracks them offline (weak service passwords). <b>AS-REP roasting</b>: accounts without pre-auth leak crackable data. <b>Pass-the-hash</b>: reuse an NTLM hash without knowing the password. <b>ACL abuse</b>: GenericAll/WriteDACL on users or groups. BloodHound graphs these paths.'],
      ['Detect and harden', 'Event 4769 with RC4 encryption spikes (Kerberoasting), 4768 without pre-auth, 4624 logon type 9/3 anomalies. Hardening: long random service passwords or gMSA, LAPS for local admin, admin tiering, disable NTLM where possible, Protected Users group, and fix risky ACLs.']
    ],
    example: {caption: 'Lab 3.3: find the shortest path to Domain Admins (simplified graph)', code: 'alice  --MemberOf-->      HelpDesk\nHelpDesk --GenericAll-->  svc_backup\nsvc_backup --AdminTo-->   FILESRV01\nFILESRV01 --HasSession--> da_bob\nda_bob --MemberOf-->      Domain Admins'},
    exercise: {type: 'match', prompt: 'Match each attack to its best detection or control.', pairs: [['Kerberoasting', 'Alert on bursts of 4769 TGS requests with RC4; use gMSA/long service passwords'], ['AS-REP roasting', 'Require Kerberos pre-authentication on every account'], ['Pass-the-hash with local admin', 'Unique local admin passwords via LAPS'], ['GenericAll on a privileged group', 'Audit and remove risky ACLs (BloodHound)']]},
    check: [
      {type: 'mc', q: 'Why can any domain user Kerberoast?', options: ['Because they know the DC password', 'Because any authenticated user can request service tickets, which are encrypted with the service account\'s hash', 'Because NTLM is disabled', 'They cannot; it needs Domain Admin'], answer: 1, explain: 'Requesting a TGS is normal behaviour. The weakness is a crackable service account password.'},
      {type: 'fix', q: 'Strongest fix for Kerberoastable service accounts?', options: ['Rename them', 'Group Managed Service Accounts (gMSA) with automatically rotated 120-character passwords', 'Hide the SPN', 'Disable logging'], answer: 1, explain: 'gMSA passwords are long, random and rotated, making offline cracking infeasible.'},
      {type: 'tf', q: 'BloodHound is only useful to attackers.', options: TF, answer: 1, explain: 'Defenders use it to find and cut attack paths before attackers do. Purple teams run it regularly.'}
    ],
    labs: [{kind: 'lesson', id: '3.3', label: 'Active Directory'}, {kind: 'lab', id: '3.3-ad-attack-paths', label: 'Code lab: AD attack paths'}, {kind: 'lesson', id: '3.7', label: 'Lateral movement & blue team'}, {kind: 'lab', id: '3.7-lateral-movement-detection', label: 'Code lab: lateral movement detection'}]
  },
  {
    id: 'A11', title: 'Cloud Security', time: '75 min',
    summary: 'Shared responsibility, IAM, storage exposure, metadata and supply chain in cloud environments.',
    objectives: ['Explain the shared responsibility model', 'Audit IAM policies for wildcards and privilege escalation paths', 'Find public storage, exposed secrets and risky metadata configurations'],
    concepts: [
      ['Shared responsibility', 'The provider secures the hardware and hypervisor; you secure identities, configuration, data and code. Most cloud breaches are customer misconfigurations: public buckets, over-privileged roles, leaked keys.'],
      ['IAM is the perimeter', 'Look for <code>"Action": "*"</code>, <code>"Resource": "*"</code>, <code>iam:PassRole</code> with compute creation (escalation), long-lived access keys, and missing MFA on humans. Prefer roles with short-lived credentials and least privilege; review with IAM Access Analyzer or Prowler.'],
      ['Storage and secrets', 'Block public access at the account level, encrypt at rest, and never commit keys (scan with gitleaks/trufflehog). SSRF to metadata (module A6) and CI/CD tokens (lesson 3.10) are favourite routes to cloud credentials.']
    ],
    example: {caption: 'An over-privileged policy', code: '{\n  "Version": "2012-10-17",\n  "Statement": [{\n    "Effect": "Allow",\n    "Action": ["s3:*", "iam:PassRole", "ec2:RunInstances"],\n    "Resource": "*"\n  }]\n}'},
    exercise: {type: 'spot', prompt: 'This bucket policy is meant to let the website read images. Click the line(s) that expose far more than that.', code: ['{', '  "Statement": [{', '    "Effect": "Allow",', '    "Principal": "*",', '    "Action": ["s3:GetObject", "s3:ListBucket", "s3:PutObject"],', '    "Resource": ["arn:aws:s3:::acme-assets", "arn:aws:s3:::acme-assets/*"]', '  }]', '}'], answer: [3, 4], explain: 'Principal * means anyone on the internet. With ListBucket they can enumerate every file and with PutObject they can upload or overwrite content. Only s3:GetObject on the images prefix is needed (ideally via a CDN origin access control, not public).'},
    check: [
      {type: 'vuln', q: 'A role can call iam:PassRole and ec2:RunInstances on "*". Why is this dangerous?', options: ['It costs money', 'The holder can launch an instance with a more privileged role attached and use its credentials', 'It disables logging', 'It is not dangerous'], answer: 1, explain: 'PassRole + compute creation is a classic cloud privilege escalation: you inherit whatever role you can pass.'},
      {type: 'mc', q: 'Under shared responsibility, who is responsible for an S3 bucket being publicly readable?', options: ['The cloud provider', 'The customer', 'Nobody', 'The internet service provider'], answer: 1, explain: 'Configuration of your resources is your responsibility. Providers offer guardrails (Block Public Access) but you must use them.'},
      {type: 'fix', q: 'Best replacement for long-lived access keys on a CI server running in the cloud?', options: ['Rotate them yearly', 'Workload identity / OIDC federation issuing short-lived role credentials', 'Store them in a private repo', 'Email them to the admin'], answer: 1, explain: 'Short-lived, automatically issued credentials remove the long-lived secret entirely.'}
    ],
    labs: [{kind: 'lesson', id: '3.4', label: 'Cloud misconfiguration'}, {kind: 'lab', id: '3.4-cloud-iam-audit', label: 'Code lab: cloud IAM audit'}, {kind: 'lesson', id: '3.10', label: 'Supply-chain attacks'}, {kind: 'lab', id: '3.10-supply-chain', label: 'Code lab: supply chain'}]
  },
  {
    id: 'A12', title: 'Malware Analysis and Defensive Research', time: '90 min',
    summary: 'Safe static and dynamic analysis, IOCs, YARA/Sigma detection engineering and ATT&CK mapping.',
    objectives: ['Set up and follow safe-handling rules for malware analysis', 'Extract indicators with static analysis (hashes, strings, imports)', 'Write and test YARA and Sigma rules, and map behaviour to ATT&CK'],
    concepts: [
      ['Safety first', 'Analyse only in an isolated VM with no shared folders and controlled networking (or none), snapshot before you start, and never on your daily machine. The course works with harmless text specimens and public IOCs; real samples belong in a dedicated lab.'],
      ['Static analysis', 'Hash it (SHA-256) and check reputation, then <code>file</code>, <code>strings</code>, imports and sections. URLs, mutex names, registry paths and odd APIs (VirtualAlloc + CreateRemoteThread) become indicators of compromise (IOCs).'],
      ['Dynamic analysis', 'Run in a sandbox and record process trees, file and registry changes, and network calls (Procmon, Sysmon, Wireshark, INetSim for fake internet). Behaviour beats hashes, which change with every build.'],
      ['From findings to detections', '<b>YARA</b> matches file content; <b>Sigma</b> matches log events and converts to your SIEM. Map techniques to MITRE ATT&CK (e.g. T1059.001 PowerShell) and test rules against both malicious and benign data to measure false positives.']
    ],
    example: {caption: 'A YARA rule from lab 1.4+', code: 'rule Office_Spawns_PowerShell_Encoded {\n  strings:\n    $a = "powershell" nocase\n    $b = "-enc" nocase\n    $c = "FromBase64String" nocase\n  condition:\n    $a and ($b or $c)\n}'},
    exercise: {type: 'fill', prompt: 'You ran strings on a suspicious sample. Fill in the indicators.', code: 'GetProcAddress\nVirtualAlloc\nhttp://update-check.example-cdn.lab/gate.php\nGlobal\\mtx_9f2a\nSoftware\\Microsoft\\Windows\\CurrentVersion\\Run\nWinUpdaterSvc', blanks: [['C2 URL', /update-check\.example-cdn\.lab\/gate\.php/i, 'http://update-check.example-cdn.lab/gate.php'], ['Persistence registry key (just the path)', /CurrentVersion\\?\\Run/i, 'Software\\Microsoft\\Windows\\CurrentVersion\\Run'], ['Mutex name', /mtx_9f2a/i, 'Global\\mtx_9f2a']]},
    check: [
      {type: 'mc', q: 'Why are behavioural detections preferred over file hashes?', options: ['Hashes are slower to compute', 'Attackers change hashes trivially with each build, while behaviour (e.g. Office spawning PowerShell) is harder to change', 'Hashes are illegal to share', 'Behaviour detections never have false positives'], answer: 1, explain: 'A one-byte change produces a new hash. Behaviour sits higher on the "pyramid of pain".'},
      {type: 'output', q: 'A Sysmon event shows this parent/child. What ATT&CK technique is most relevant?', code: 'ParentImage: C:\\Program Files\\Microsoft Office\\WINWORD.EXE\nImage:       C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe\nCommandLine: powershell -nop -w hidden -enc SQBFAFgA...', options: ['T1059.001 Command and Scripting Interpreter: PowerShell', 'T1110 Brute Force', 'T1595 Active Scanning', 'T1486 Data Encrypted for Impact'], answer: 0, explain: 'A document spawning hidden, encoded PowerShell is a classic malicious macro pattern (often following T1566 phishing).'},
      {type: 'tf', q: 'It is acceptable to analyse a malware sample on your everyday laptop if antivirus is enabled.', options: TF, answer: 1, explain: 'Use an isolated, snapshotted VM with controlled networking. Antivirus is not a containment boundary.'}
    ],
    labs: [{kind: 'lesson', id: '3.8', label: 'Malware analysis sandbox'}, {kind: 'lesson', id: '1.4+', label: 'Real malware casebook'}, {kind: 'lesson', id: '3.11', label: 'Inside professional hacker groups'}, {kind: 'lesson', id: 'RT.8', label: 'Reporting & purple teaming'}, {kind: 'lab', id: '1.4plus-malware-casebook', label: 'Code lab: YARA & Sigma'}, {kind: 'lab', id: '3.8-static-analysis', label: 'Code lab: static analysis'}, {kind: 'lab', id: '3.11-attack-mapping', label: 'Code lab: ATT&CK mapping'}, {kind: 'lesson', id: 'RT.6', label: 'Evasion & OPSEC (defender-aware)'}]
  }
  ];

  var PATHS = {
    beginner: {id: 'beginner', label: 'Beginner', name: 'Cybersecurity Foundations', color: '--beginner', modules: beginner,
      blurb: 'For people with little or no security experience. Plain-language explanations, a glossary in every module, and hands-on practice in the simulated terminal and Cyber Range.'},
    advanced: {id: 'advanced', label: 'Advanced', name: 'Ethical Hacking and Security Research', color: '--advanced', modules: advanced,
      blurb: 'For learners who already know basic networking, Linux and programming. Deeper technical detail, code analysis, realistic scenarios and defensive verification. All offensive work stays in isolated, authorised labs.'}
  };

  /* Module completion rule: knowledge check best score >= 70% AND exercise complete. */
  var PASS = 0.7;
  function exerciseDone(m, st){
    var ex = m.exercise, mod = (st.modules || {})[m.id] || {};
    if (ex.type === 'terminal') return ex.ids.every(function(id){ return !!(st.terminal || {})[id]; });
    if (ex.type === 'range') return !!((st.range2 || {})[ex.id] || {}).verified;
    return !!mod.exercise;
  }
  function checkPassed(m, st){ var c = ((st.modules || {})[m.id] || {}).check; return !!(c && c.total && c.score / c.total >= PASS); }
  function moduleDone(m, st){ return exerciseDone(m, st) && checkPassed(m, st); }
  function allModules(){ return beginner.concat(advanced); }
  function findModule(id){ return allModules().filter(function(m){ return m.id === id; })[0] || null; }

  return {PATHS: PATHS, beginner: beginner, advanced: advanced, PASS: PASS, exerciseDone: exerciseDone, checkPassed: checkPassed, moduleDone: moduleDone, allModules: allModules, findModule: findModule};
});
