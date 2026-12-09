# Lab 1.2 — Phishing links that fool filters

1. `python vulnerable.py` — the filter trusts 3 obviously evil links. Why?
2. Invent your own bypass and add it to `TRICKS` in the test. Does vulnerable fall for it?
3. Read `patched.py`: it parses the **real hostname** with `urlsplit`, rejects `user@host` tricks, http, and punycode.
4. `python patched.py` scores a ShinyHunters-style lure (see the Field Report).
5. `pytest -v`

**Takeaway:** never trust a URL by what it *contains*; trust it by what host it actually goes to.
