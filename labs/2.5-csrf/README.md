# Lab 2.5 — CSRF

1. `python vulnerable.py`, visit `http://127.0.0.1:5000/login-as-alex`.
2. In a second terminal in this folder: `python3 -m http.server 8000`, then open `http://localhost:8000/evil.html`.
   The page silently posts a transfer to mallory using *your* cookie.
3. Restart with `python patched.py` and repeat: you get **403**. (Use the real form at `/transfer-form` and it works.)
4. `pytest -v`

**Takeaway:** cookies get sent automatically, so a state change needs proof the request came from your own page: CSRF token + `SameSite` + Origin check.
