# Lab 2.7 — Security misconfiguration & exposed secrets

1. `python vulnerable.py`, then:
   - `curl http://127.0.0.1:5000/config/.env` (secrets!)
   - `curl http://127.0.0.1:5000/app.py` (source code!)
   - `curl http://127.0.0.1:5000/crash` (stack trace)
   - `curl -I http://127.0.0.1:5000/README.txt` (no security headers)
2. Same against `python patched.py`.
3. Hunt secrets yourself: `python scan_secrets.py sample-repo`. Then try the real tool: `brew install gitleaks && gitleaks dir sample-repo`.
4. `pytest -v`

All secrets here are made up. **Takeaway:** ship only what's meant to be public, keep secrets in env vars / a secrets manager, and scan before you commit.
