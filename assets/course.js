/* Ethical Edge course map + lesson-to-lesson navigation.
   The JSON between the COURSE-DATA markers is the single source of truth for
   lesson ORDER. scripts/build_download.py reads it too, so keep it valid JSON.
   - "page": lesson lives on this site.  "doc": lesson is a claude.ai doc; its
     on-site stop is lesson.html?id=<id>, which links out to the doc.
   To add a lesson: add an entry in the right spot below. That's it. */
(function(){
  if (window.EECourse) return;
  var DATA = /*COURSE-DATA*/
{
 "sections": [
  {
   "id": "start",
   "label": "Start here",
   "color": "--accent"
  },
  {
   "id": "level1",
   "label": "Level 1 · Beginner",
   "color": "--beginner"
  },
  {
   "id": "level2",
   "label": "Level 2 · Web",
   "color": "--intermediate"
  },
  {
   "id": "level3",
   "label": "Level 3 · Advanced",
   "color": "--advanced"
  },
  {
   "id": "payloads",
   "label": "The Payload Playbook",
   "color": "--accent"
  },
  {
   "id": "redteam",
   "label": "Red Team Track",
   "color": "--advanced"
  },
  {
   "id": "capstone",
   "label": "Capstone",
   "color": "--capstone"
  }
 ],
 "lessons": [
  {
   "id": "0.1",
   "section": "start",
   "title": "Build Your Practice Lab",
   "blurb": "Set up Homebrew, Docker targets, Kali in UTM and VS Code on your Mac. Every later lesson attacks this lab, so do this first.",
   "tags": [
    "Docker",
    "Kali",
    "UTM",
    "Burp"
   ],
   "doc": "https://claude.ai/artifact/53XCbXscN8fFcTYkd3joaB"
  },
  {
   "id": "1.1",
   "section": "level1",
   "title": "The Terminal & How the Internet Works",
   "blurb": "The groundwork everything else stands on: the command line, and what actually happens when you load a page.",
   "tags": [
    "terminal",
    "DNS",
    "HTTP/S",
    "curl"
   ],
   "doc": "https://claude.ai/artifact/NBFaPJGMBtWmX54VNuCmds"
  },
  {
   "id": "1.2",
   "section": "level1",
   "title": "Social Engineering & Phishing",
   "blurb": "The attack that skips the firewall and goes for the person. Build a phishing page in the lab, then defeat it.",
   "tags": [
    "Gophish",
    "SET",
    "OSINT",
    "MFA"
   ],
   "doc": "https://claude.ai/artifact/35C8zLMz5ML85YRxU5soeB"
  },
  {
   "id": "1.2+",
   "section": "level1",
   "title": "Field Report: ShinyHunters 2026",
   "blurb": "How one crew phoned its way into Canvas and the FBI. Spot the red flags in a real-style lure.",
   "tags": [
    "vishing",
    "MFA",
    "OAuth tokens",
    "case study"
   ],
   "page": "field-report.html"
  },
  {
   "id": "1.3",
   "section": "level1",
   "title": "Password Attacks",
   "blurb": "Crack hashes you made yourself and watch a weak one fall in seconds — then store them so it can't happen.",
   "tags": [
    "Hashcat",
    "John",
    "Hydra",
    "bcrypt"
   ],
   "doc": "https://claude.ai/artifact/WDe5DSV6nTYtvqVCcyrBoR"
  },
  {
   "id": "1.4",
   "section": "level1",
   "title": "Malware Basics",
   "blurb": "What malware really is, how analysts spot it, and how to keep it off your machine — without building any.",
   "tags": [
    "VirusTotal",
    "strings",
    "ClamAV",
    "IOCs"
   ],
   "doc": "https://claude.ai/artifact/FLdTFZVqe4WRJFcMNBjFRv"
  },
  {
   "id": "1.4+",
   "section": "level1",
   "title": "Real Malware Casebook",
   "blurb": "WannaCry, NotPetya, Mirai, Emotet, Stuxnet, LockBit, Pegasus and more: what each did, how it was caught. Then write YARA rules for them.",
   "tags": [
    "case studies",
    "YARA",
    "Sigma",
    "IOCs"
   ],
   "page": "malware-casebook.html"
  },
  {
   "id": "1.5",
   "section": "level1",
   "title": "Network Sniffing & MITM",
   "blurb": "Read a password off the wire in Wireshark, sit in the middle of a connection, and see why HTTPS is the hero.",
   "tags": [
    "Wireshark",
    "Bettercap",
    "mitmproxy",
    "TLS"
   ],
   "doc": "https://claude.ai/artifact/GNnjJzQ1GQXn6Y9MdCtpoi"
  },
  {
   "id": "1.6",
   "section": "level1",
   "title": "Someone's in My Computer",
   "blurb": "How camera, mic and screen spying works — then, hands-on, how to detect it and harden your own devices.",
   "tags": [
    "Oversight",
    "LuLu",
    "KnockKnock",
    "defense-led"
   ],
   "doc": "https://claude.ai/artifact/QAhVu5B2oau8UwUg5Pc1CE"
  },
  {
   "id": "2.2a",
   "section": "level2",
   "title": "SQL Injection",
   "blurb": "Turn a login box into a key to the whole database, then shut it with parameterized queries.",
   "tags": [
    "sqlmap",
    "Burp",
    "prepared stmts"
   ],
   "doc": "https://claude.ai/artifact/AjZxppdyWSwYQM9gWwSiWW"
  },
  {
   "id": "2.2b",
   "section": "level2",
   "title": "Cross-Site Scripting (XSS)",
   "blurb": "Make a page run your script in someone else's browser, then stop it with encoding and a CSP.",
   "tags": [
    "Burp",
    "DOM",
    "CSP"
   ],
   "doc": "https://claude.ai/artifact/KLcjbQ4UctgJhSRVMjxxAX"
  },
  {
   "id": "2.2c",
   "section": "level2",
   "title": "Command Injection",
   "blurb": "Make a web app run your shell commands, then remove the shell from the equation entirely.",
   "tags": [
    "Burp",
    "shell",
    "allowlists"
   ],
   "doc": "https://claude.ai/artifact/PNizCpxLFJpWnvwCeY479m"
  },
  {
   "id": "2.2d",
   "section": "level2",
   "title": "NoSQL & LDAP Injection",
   "blurb": "The same injection idea where there's no SQL in sight — query operators and directory filters.",
   "tags": [
    "MongoDB",
    "Burp",
    "LDAP"
   ],
   "doc": "https://claude.ai/artifact/5kHkfSnHY3yM5B4V3gvBQR"
  },
  {
   "id": "2.2e",
   "section": "level2",
   "title": "Template Injection (SSTI)",
   "blurb": "Slip code into a server-side template and reach remote code execution, then sandbox it away.",
   "tags": [
    "Jinja2",
    "Burp",
    "RCE"
   ],
   "doc": "https://claude.ai/artifact/Mz4DbKrMrxLcpP69N3BTVt"
  },
  {
   "id": "2.3",
   "section": "level2",
   "title": "Broken Auth & Session Hijacking",
   "blurb": "Steal and forge sessions, bypass weak logins, then build auth that actually holds.",
   "tags": [
    "Burp",
    "cookies",
    "MFA"
   ],
   "doc": "https://claude.ai/artifact/KkmFZhN2jE5ztfRT5dYBvU"
  },
  {
   "id": "2.4",
   "section": "level2",
   "title": "IDOR & Broken Access Control",
   "blurb": "Change one number in a URL and read someone else's data. Fix: check authorization every time.",
   "tags": [
    "Burp",
    "access control"
   ],
   "doc": "https://claude.ai/artifact/7R7sCiPtZDoaCoReVRH4Sg"
  },
  {
   "id": "2.5",
   "section": "level2",
   "title": "CSRF",
   "blurb": "Make a victim's browser act for them without their knowledge, then block it with tokens and SameSite.",
   "tags": [
    "Burp",
    "tokens",
    "SameSite"
   ],
   "doc": "https://claude.ai/artifact/LA1SwAyvrkDpcRnaGzBMTM"
  },
  {
   "id": "2.6",
   "section": "level2",
   "title": "File Upload & Path Traversal",
   "blurb": "Upload a web shell and climb out of the folder, then validate and sandbox uploads properly.",
   "tags": [
    "Burp",
    "web shell",
    "validation"
   ],
   "doc": "https://claude.ai/artifact/YRZMz1gd1g39n7fxrXBv7A"
  },
  {
   "id": "2.7",
   "section": "level2",
   "title": "Security Misconfig & Exposed Secrets",
   "blurb": "Find the default creds, open buckets, and leaked keys attackers always check first.",
   "tags": [
    "nmap",
    "git",
    "headers"
   ],
   "doc": "https://claude.ai/artifact/4Ja4CmCeM4QuVdE5fr6VN3"
  },
  {
   "id": "2.8",
   "section": "level2",
   "title": "Server-Side Request Forgery",
   "blurb": "Make a server fetch things it shouldn't — including cloud metadata — then lock egress down.",
   "tags": [
    "Burp",
    "cloud metadata",
    "allowlists"
   ],
   "doc": "https://claude.ai/artifact/H7XAEc636dNkYYck1pnX5M"
  },
  {
   "id": "2.9",
   "section": "level2",
   "title": "DDoS & Rate Limiting",
   "blurb": "Botnets, the three kinds of flood, and why booter services get people arrested. Rate-limit your own app.",
   "tags": [
    "botnets",
    "CDN",
    "rate limits",
    "flask-limiter"
   ],
   "page": "ddos.html"
  },
  {
   "id": "3.1",
   "section": "level3",
   "title": "Privilege Escalation",
   "blurb": "Turn a low-level foothold into full control on Linux and Windows, then close the paths you used.",
   "tags": [
    "linPEAS",
    "sudo",
    "SUID"
   ],
   "doc": "https://claude.ai/artifact/6gUdP3ZE5BECLGFLXEhfNt"
  },
  {
   "id": "3.2",
   "section": "level3",
   "title": "Buffer Overflows",
   "blurb": "How memory corruption hands over control at the lowest level. The hardest one — aim to understand it.",
   "tags": [
    "gdb",
    "C",
    "memory"
   ],
   "doc": "https://claude.ai/artifact/XRdBsMzEkdyCDZDP7BgwgN"
  },
  {
   "id": "3.3",
   "section": "level3",
   "title": "Active Directory",
   "blurb": "The corporate network's backbone, and how attackers move through it. Map it, abuse it, defend it.",
   "tags": [
    "BloodHound",
    "Kerberos",
    "AD"
   ],
   "doc": "https://claude.ai/artifact/En33QmGBjkGEpUUqWWf8hE"
  },
  {
   "id": "3.4",
   "section": "level3",
   "title": "Cloud Misconfiguration",
   "blurb": "The IAM, storage, and metadata mistakes behind most cloud breaches, in a safe sandbox account.",
   "tags": [
    "AWS",
    "IAM",
    "S3"
   ],
   "doc": "https://claude.ai/artifact/XV8etjVnyhYHgj9tBCNbN1"
  },
  {
   "id": "3.5",
   "section": "level3",
   "title": "API Attacks",
   "blurb": "Where modern apps really live. Broken object-level auth, token flaws, and how to test an API properly.",
   "tags": [
    "Postman",
    "Burp",
    "JWT"
   ],
   "doc": "https://claude.ai/artifact/6JmyU5qyJvGDxV8ZgYRm5w"
  },
  {
   "id": "3.6",
   "section": "level3",
   "title": "Wireless",
   "blurb": "How Wi-Fi attacks work and how to secure a network — strictly on your own equipment only.",
   "tags": [
    "aircrack-ng",
    "WPA",
    "own network"
   ],
   "doc": "https://claude.ai/artifact/C182tbBzgtyBXYvauPueZ5"
  },
  {
   "id": "3.7",
   "section": "level3",
   "title": "Lateral Movement & Blue Team",
   "blurb": "Pivoting and persistence from the attacker's side, and detecting all of it from the defender's.",
   "tags": [
    "pivoting",
    "detection",
    "SIEM"
   ],
   "doc": "https://claude.ai/artifact/7QGwUe5RHTc3Gq3wJpoaKe"
  },
  {
   "id": "3.8",
   "section": "level3",
   "title": "Malware Analysis Sandbox",
   "blurb": "Safely dissect a sample to understand its behavior and pull the indicators defenders hunt with.",
   "tags": [
    "Ghidra",
    "sandbox",
    "IOCs"
   ],
   "doc": "https://claude.ai/artifact/EbqQTHsabVuioK4drV1fKU"
  },
  {
   "id": "3.9",
   "section": "level3",
   "title": "Ransomware: Anatomy & Survival",
   "blurb": "How gangs break in, steal, encrypt and extort, and the backups and tripwires that beat them.",
   "tags": [
    "double extortion",
    "3-2-1 backups",
    "canary files"
   ],
   "page": "ransomware.html"
  },
  {
   "id": "3.10",
   "section": "level3",
   "title": "Supply-Chain Attacks",
   "blurb": "SolarWinds, the xz backdoor, npm worms. Audit your dependencies and catch leaked keys.",
   "tags": [
    "pip-audit",
    "gitleaks",
    "SBOM"
   ],
   "page": "supply-chain.html"
  },
  {
   "id": "3.11",
   "section": "level3",
   "title": "Inside Professional Hacker Groups",
   "blurb": "Nation-states, ransomware franchises and extortion crews: how they're organized, how they hide, and the mistakes that got them caught.",
   "tags": [
    "MITRE ATT&CK",
    "threat intel",
    "OPSEC"
   ],
   "page": "threat-groups.html"
  },
  {
   "id": "P.1",
   "section": "payloads",
   "title": "Reverse Shell Payloads",
   "blurb": "The one-liners that turn a single command into interactive access — bash, python, nc — caught on your own listener and decoded piece by piece.",
   "tags": [
    "/dev/tcp",
    "netcat",
    "TTY upgrade",
    "egress filtering"
   ],
   "page": "payloads-reverse-shells.html"
  },
  {
   "id": "P.2",
   "section": "payloads",
   "title": "Injection Payloads via curl",
   "blurb": "The real SQLi, XSS and command-injection strings, fired at a local Flask app with curl, with the exact responses — then the one-line fix for each.",
   "tags": [
    "' OR '1'='1",
    "UNION SELECT",
    ";id",
    "curl"
   ],
   "page": "payloads-injection.html"
  },
  {
   "id": "P.3",
   "section": "payloads",
   "title": "Recon & Enumeration Payloads",
   "blurb": "The exact nmap flags, NSE scripts and directory-fuzzing commands that start every engagement, run against a legal practice target and your localhost.",
   "tags": [
    "nmap -sV -sC",
    "NSE",
    "ffuf",
    "wordlists"
   ],
   "page": "payloads-recon.html"
  },
  {
   "id": "P.4",
   "section": "payloads",
   "title": "Password-Cracking Payloads",
   "blurb": "Real hashcat masks and rules, and john, run against hashes you generate yourself — until you feel exactly why bcrypt plus length wins.",
   "tags": [
    "hashcat",
    "rules",
    "masks",
    "bcrypt"
   ],
   "page": "payloads-cracking.html"
  },
  {
   "id": "RT.1",
   "section": "redteam",
   "title": "Red, Blue & Purple Teams",
   "blurb": "What red teaming really is vs a pentest, and the operator mindset.",
   "tags": [
    "red vs blue",
    "ATT&CK",
    "emulation",
    "mindset"
   ],
   "page": "redteam-mindset.html"
  },
  {
   "id": "RT.2",
   "section": "redteam",
   "title": "Rules of Engagement & the Law",
   "blurb": "Scoping, authorization letters, CFAA/CMA — the paperwork that makes you a white hat.",
   "tags": [
    "scope",
    "authorization",
    "CFAA",
    "ROE"
   ],
   "page": "redteam-roe.html"
  },
  {
   "id": "RT.3",
   "section": "redteam",
   "title": "OSINT & Target Profiling",
   "blurb": "Map the attack surface, tech and people before touching anything.",
   "tags": [
    "OSINT",
    "crt.sh",
    "amass",
    "recon"
   ],
   "page": "redteam-osint.html"
  },
  {
   "id": "RT.4",
   "section": "redteam",
   "title": "Initial Access & Phishing Sims",
   "blurb": "Get the first foothold with an authorized Gophish campaign in the lab.",
   "tags": [
    "Gophish",
    "phishing",
    "MFA",
    "foothold"
   ],
   "page": "redteam-initial-access.html"
  },
  {
   "id": "RT.5",
   "section": "redteam",
   "title": "Command & Control (C2)",
   "blurb": "Beacons, implants and redirectors, run in the lab and caught from the defender's chair.",
   "tags": [
    "Sliver",
    "beacon",
    "egress",
    "RITA"
   ],
   "page": "redteam-c2.html"
  },
  {
   "id": "RT.6",
   "section": "redteam",
   "title": "Evasion & OPSEC (Defender-Aware)",
   "blurb": "Why quiet techniques are quiet, so you can hunt them. No bypass code.",
   "tags": [
    "LOLBins",
    "OPSEC",
    "Sysmon",
    "detection"
   ],
   "page": "redteam-evasion.html"
  },
  {
   "id": "RT.7",
   "section": "redteam",
   "title": "Chaining the Attack Path",
   "blurb": "Foothold to privilege to the domain to the goal, as one logged engagement.",
   "tags": [
    "kill chain",
    "BloodHound",
    "pivoting",
    "op-log"
   ],
   "page": "redteam-attack-path.html"
  },
  {
   "id": "RT.8",
   "section": "redteam",
   "title": "Reporting & Purple Teaming",
   "blurb": "Turn the op-log into a report, then build a detection for each technique.",
   "tags": [
    "report",
    "Sigma",
    "purple team",
    "debrief"
   ],
   "page": "redteam-reporting.html"
  },
  {
   "id": "RT.9",
   "section": "redteam",
   "title": "Certs & Career Path",
   "blurb": "OSCP, PNPT, CRTO, CPTS — what each proves and how to get hired.",
   "tags": [
    "OSCP",
    "PNPT",
    "CRTO",
    "careers"
   ],
   "page": "redteam-certs-careers.html"
  },
  {
   "id": "C.1",
   "section": "capstone",
   "title": "Put It to Work",
   "blurb": "Run a scoped pentest end-to-end, write the report that's the real deliverable, secure your own code, and find your way into bug bounties and a career.",
   "tags": [
    "engagement",
    "reporting",
    "bug bounties",
    "careers"
   ],
   "doc": "https://claude.ai/artifact/MfMPMpANGWJW6iBvbC9Y4b"
  },
  {
   "id": "C.2",
   "section": "capstone",
   "title": "Protecting Your Home",
   "blurb": "Turn the whole course inward: map your network, lock the router, segment the smart gadgets, and bring the people in your home along.",
   "tags": [
    "router",
    "segmentation",
    "IoT",
    "family"
   ],
   "doc": "https://claude.ai/artifact/P7Y7BG8wLmb1zKi6uwmJso"
  },
  {
   "id": "C.3",
   "section": "capstone",
   "title": "Going Fully Private",
   "blurb": "Set your own privacy dial: a threat model, a hardened browser, encrypted comms, honest takes on VPNs and Tor, and cleaning up your footprint.",
   "tags": [
    "threat model",
    "browser",
    "Signal",
    "VPN/Tor"
   ],
   "doc": "https://claude.ai/artifact/6pxDt9nHrtr3kSxHRMrBjh"
  }
 ]
}
/*END-COURSE-DATA*/;

  var secById = {};
  DATA.sections.forEach(function(s, i){ s.n = i; s.lessons = []; secById[s.id] = s; });
  var lessons = DATA.lessons, byId = {};
  lessons.forEach(function(l, i){
    l.step = i + 1; l.sec = secById[l.section]; l.sec.lessons.push(l); byId[l.id] = l;
  });

  function url(l){ return l.page || ('lesson.html?id=' + encodeURIComponent(l.id)); }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function prog(){ return window.EEProgress ? window.EEProgress.state() : {lessons:{}}; }
  function doneCount(){
    var s = prog(), n = 0;
    lessons.forEach(function(l){ if ((s.lessons[l.id] || {}).done) n++; });
    return n;
  }
  /* First lesson not marked done, in course order. */
  function nextUp(){
    var s = prog();
    for (var i = 0; i < lessons.length; i++) if (!(s.lessons[lessons[i].id] || {}).done) return lessons[i];
    return null;
  }

  var C = window.EECourse = {
    sections: DATA.sections, lessons: lessons, total: lessons.length,
    get: function(id){ return byId[id] || null; },
    prev: function(id){ var l = byId[id]; return l && l.step > 1 ? lessons[l.step - 2] : null; },
    next: function(id){ var l = byId[id]; return l && l.step < lessons.length ? lessons[l.step] : null; },
    url: url, esc: esc, nextUp: nextUp, doneCount: doneCount
  };

  var CSS = '' +
  '.ee-cbar{border-bottom:1px solid var(--border);background:var(--surface)}' +
  '.ee-cbar-in{max-width:760px;margin:0 auto;padding:10px 22px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-family:var(--mono);font-size:12px;color:var(--muted)}' +
  '.ee-cbar b{color:var(--text);font-weight:600}' +
  '.ee-cbar .ee-sec{color:var(--c);border:1px solid color-mix(in srgb,var(--c) 45%,var(--border));border-radius:999px;padding:2px 9px}' +
  '.ee-cbar .ee-track{flex:1;min-width:120px;height:6px;border-radius:99px;background:var(--surface-2);overflow:hidden}' +
  '.ee-cbar .ee-track i{display:block;height:100%;background:var(--c);transition:width .3s}' +
  '.ee-cbar a{color:var(--muted);text-decoration:none}.ee-cbar a:hover{color:var(--text)}' +
  '.ee-pn{max-width:760px;margin:34px auto 10px;padding:0 22px;display:grid;grid-template-columns:1fr 1fr;gap:12px}' +
  '.ee-pn a{display:block;text-decoration:none;border:1px solid var(--border);background:var(--surface);border-radius:12px;padding:14px 16px;transition:.15s}' +
  '.ee-pn a:hover{border-color:var(--c);transform:translateY(-1px)}' +
  '.ee-pn .k{font-family:var(--mono);font-size:11.5px;color:var(--muted);display:block;margin-bottom:4px}' +
  '.ee-pn .t{font-family:var(--display);font-weight:600;font-size:16px;color:var(--text)}' +
  '.ee-pn .nx{grid-column:2;text-align:right}.ee-pn .nx.solo{grid-column:1/-1}' +
  '.ee-pn .nx .k{color:var(--c)}' +
  '@media(max-width:560px){.ee-pn{grid-template-columns:1fr}.ee-pn .nx{grid-column:1}}';

  function inject(){
    var id = document.body && document.body.getAttribute('data-lesson');
    var l = id && byId[id];
    if (!l || document.querySelector('.ee-cbar')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var color = 'var(' + l.sec.color + ')';

    var bar = document.createElement('div');
    bar.className = 'ee-cbar'; bar.style.setProperty('--c', color);
    bar.innerHTML = '<div class="ee-cbar-in"><span>Step <b>' + l.step + '</b> of ' + lessons.length + '</span>' +
      '<span class="ee-sec">' + esc(l.sec.label) + '</span>' +
      '<span class="ee-track" title="Course progress"><i></i></span><span class="ee-done"></span>' +
      '<a href="index.html#' + l.section + '">All lessons ↗</a></div>';
    var nav = document.querySelector('body > nav');
    if (nav && nav.nextSibling) nav.parentNode.insertBefore(bar, nav.nextSibling); else document.body.insertBefore(bar, document.body.firstChild);

    var p = C.prev(id), n = C.next(id);
    var pn = document.createElement('div'); pn.setAttribute('role', 'navigation');
    pn.className = 'ee-pn'; pn.setAttribute('aria-label', 'Lesson navigation'); pn.style.setProperty('--c', color);
    var h = '';
    if (p) h += '<a class="pv" href="' + esc(url(p)) + '"><span class="k">← Previous · ' + esc(p.id) + '</span><span class="t">' + esc(p.title) + '</span></a>';
    if (n) h += '<a class="nx' + (p ? '' : ' solo') + '" href="' + esc(url(n)) + '"><span class="k">Next up · ' + esc(n.id) + ' →</span><span class="t">' + esc(n.title) + '</span></a>';
    else h += '<a class="nx' + (p ? '' : ' solo') + '" href="index.html#download"><span class="k">Course complete →</span><span class="t">Back to the course</span></a>';
    pn.innerHTML = h;
    var main = document.querySelector('main');
    if (main) main.parentNode.insertBefore(pn, main.nextSibling); else document.body.appendChild(pn);

    function render(){
      var d = doneCount();
      bar.querySelector('.ee-track i').style.width = Math.round(d / lessons.length * 100) + '%';
      bar.querySelector('.ee-done').textContent = d + '/' + lessons.length + ' done';
    }
    render();
    if (window.EEProgress) window.EEProgress.onChange(render);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();
})();
