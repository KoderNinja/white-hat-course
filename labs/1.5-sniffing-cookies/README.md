# Lab 1.5 — Sniffing & session cookies

1. `python sniff.py` — Basic auth "hides" the password with base64. It decodes instantly.
2. Optional, on your own Mac: `python vulnerable.py`, then in another terminal
   `sudo tcpdump -i lo0 -A port 5000` and log in with
   `curl -d 'user=alex&pw=Summer2024!' http://127.0.0.1:5000/login` — the password scrolls past in plain text.
3. Compare the `Set-Cookie` headers of vulnerable vs patched (`pytest -v` shows both).
4. Why does each flag matter? Secure → sniffing, HttpOnly → XSS, SameSite → CSRF.

**Takeaway:** HTTPS everywhere + HSTS + locked-down cookies.
