# Lab 3.1 — Privilege escalation via PATH hijacking

Classic Linux privesc: a root cron job or SUID helper runs `tar` (no full path) and you control a folder early in its PATH.

1. Audit your own Mac (read-only): `python audit_path.py`
2. Read `vulnerable.py` vs `patched.py` (bare name + inherited PATH vs absolute path + fixed PATH).
3. `pytest -v` plants a fake `tar` in a temp folder. The vulnerable job runs it (writes `PWNED.txt`), the patched one doesn't.
4. On your Kali VM, run `linpeas.sh` or `sudo -l` and look for the same pattern.

**Takeaway:** privileged scripts use absolute paths, set their own PATH, and never run from user-writable folders.
