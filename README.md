# White Hat

A hands-on ethical hacking course website. Every lesson runs a real attack against a
legal practice lab you build yourself, then fixes it in code — across three difficulty
levels plus three capstone sections.

Plain static HTML, no dependencies. The only build step (run by Render) zips the course for the
"Download everything" button: `python3 scripts/build_download.py` → `downloads/ethical-edge-course.zip` plus one
`ethical-edge-<path>.zip` per learning path.

## Learning platform

On top of the 48 lessons and 34 code labs, the site is a full learning platform (all static, no
server, no accounts):

| Page | What it is |
| --- | --- |
| `dashboard.html` | Onboarding (Beginner / Advanced / placement test), overall %, current module, recommended next step, recent activity, lab stats, assessment scores, achievements, progress export/import |
| `beginner.html` | **Path A: Cybersecurity Foundations**, 8 modules (intro, Linux, networking, HTTP/DNS, Python, vulnerabilities, web security, intro labs) |
| `advanced.html` | **Path B: Ethical Hacking & Security Research**, 12 modules (Linux admin, web apps, SQLi, XSS, auth, SSRF, network assessments, privesc, binary exploitation, AD, cloud, malware analysis) |
| `terminal.html` | Simulated Linux terminal: hand-written command parser + virtual filesystem + fictional lab network, 18 guided challenges |
| `cyber-range.html` | 7 intentionally vulnerable mock apps (SQLi on real SQLite/WASM, XSS in a sandboxed frame, auth, IDOR, misconfig, input validation, access control), each with a secure version and automated verification tests |
| `assessments.html` | Placement test (Linux, networking, programming, web, security) and a final assessment per path; every answer is explained |
| `achievements.html` | 19 badges computed from real progress |
| `capstone.html` | Professional practice: two fictional-company engagements (review code/config → findings → impact → remediation → automated fix verification → report), scored on 5 criteria |

Every module lists objectives, plain-language concepts (a glossary on Beginner modules), an
example, an interactive exercise, a knowledge check (70% to pass) and links into the existing
lessons, code labs, terminal challenges and Range scenarios. All existing lessons are mapped into
at least one module.

Platform code lives in `assets/`: `progress.js` (single progress store in localStorage, with
export/import codes), `curriculum.js` (path modules), `questions.js` (placement + finals),
`quiz.js`, `platform.js` (completion %, recommendations, achievements), `terminal-engine.js`,
`range-engine.js`, `capstone.js`, `shell.js` + `app.css` (shared nav and styles), and
`vendor/sqljs/` (sql.js 1.x, MIT).

**Safety model.** Nothing executes on a server: the site is static. The terminal never runs real
commands (no `eval`, no network, no host env vars); the Cyber Range request builder accepts paths
only, so no real site can be targeted; XSS payloads run inside a `sandbox="allow-scripts"` frame
with an opaque origin and a restrictive CSP. `render.yaml` also sets security headers (CSP,
nosniff, frame options, referrer and permissions policy).

## Tests

```
node --test tests/*.test.js        # platform: terminal, range, curriculum, assessments, capstone
cd labs && python3 -m pytest -q    # the 111 code-lab tests
```

## Run locally

Just open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy on Render (static site)

Two ways:

**Blueprint (one click):** In Render, click **New + → Blueprint**, pick this repo, and
**Apply**. It reads `render.yaml` and deploys a static site.

**Manual:** **New + → Static Site**, connect this repo, and set:
- **Build Command:** *(leave blank)*
- **Publish Directory:** `.`

Render auto-deploys on every push to the default branch.

## Structure

- `index.html` — the full course homepage (lesson cards link to each lesson).
- `assets/course.js` — **the course map**: every lesson in order (start → Level 1 → 2 → 3 →
  Payload Playbook → Red Team → Capstone) plus the **learning paths** (Start here, Red Team,
  Blue Team, Web App & Bug Bounty, Incident Response, Privacy & Home, Full course), each an
  ordered list of lesson ids. The chosen path (localStorage `ee-path`, or `?path=` in a URL)
  drives step numbers, "Step N of M" bars, prev/next on lesson pages, and the download
  zips. Add new lessons here, then add them to whichever paths they belong to.
- `lesson.html?id=X` — on-site stop for lessons that live in claude.ai docs (opens the doc,
  links the code lab, mark-complete, prev/next).
- `scripts/build_download.py` — builds the download zip (stdlib only).
- `render.yaml` — Render static-site blueprint.
