# Lab 2.3 — Broken auth & session hijacking

1. `python vulnerable.py`
2. Log in: `curl -i -c jar.txt -d 'username=alex&password=Summer2024!' http://127.0.0.1:5000/login`
   Look at the `sid` cookie: it's a small number. Try `curl -b 'sid=1000' http://127.0.0.1:5000/me`, `1001`, ... (or Burp Intruder with a number payload).
3. Fixation: open `http://127.0.0.1:5000/?sid=chosen-by-me`, log in, then `curl -b 'sid=chosen-by-me' http://127.0.0.1:5000/me`.
4. Compare `patched.py`: `secrets.token_urlsafe`, new ID at login, expiry, `HttpOnly; Secure; SameSite`.
5. `pytest -v`

**Takeaway:** session IDs must be long random values, rotated at login and on privilege change, and must expire.
