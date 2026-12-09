# Lab 2.2b — Cross-site scripting

1. `python vulnerable.py`, open
   `http://127.0.0.1:5000/search?q=<img src=x onerror=alert(document.domain)>` in your browser. It pops.
2. Stored: `curl -d "text=<script>alert('stored')</script>" http://127.0.0.1:5000/comments`, then open `/comments`.
3. Run `patched.py` and try the same — the payload shows as text. Check the CSP header in DevTools → Network.
4. `pytest -v`

**Takeaway:** encode on output, every time; add CSP as a seatbelt.
