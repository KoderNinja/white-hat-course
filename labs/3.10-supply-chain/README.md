# Lab 3.10 — Supply chain hygiene

1. `python check_deps.py vulnerable-requirements.txt package.json` → typosquat (`reqeusts`), unpinned deps, a git URL dependency, a (made-up) advisory, and an npm `postinstall` hook.
2. `python check_deps.py patched-requirements.txt` → clean. See how pins + `--hash` lock everything down.
3. Real tools on your own projects: `pip install pip-audit && pip-audit -r requirements.txt`, `pip-compile --generate-hashes`, `npm ci --ignore-scripts`, `gitleaks git .`
4. `pytest -v`

The package `labparse` and its advisory are made up for the lab. **Takeaway:** pin, hash, audit, and be suspicious of install scripts and lookalike names.
