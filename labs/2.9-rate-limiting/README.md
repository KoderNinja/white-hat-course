# Lab 2.9 — Rate limiting (the defense side of DDoS & brute force)

1. `python vulnerable.py`, then in another terminal `python brute.py` → finds the PIN in a few hundred tries.
2. `python patched.py`, run `python brute.py` again → "rate limited after 6 tries".
3. Read `limiter.py`: a token bucket in ~20 lines. Change `capacity`/`rate` and watch the effect.
4. Load-test only your own localhost (see lesson 2.9): `brew install hey && hey -n 200 -c 20 -m POST -d 'user=alex&pin=1111' -T application/x-www-form-urlencoded http://127.0.0.1:5000/pin-login` and count the 429s.
5. `pytest -v`

**Takeaway:** limit per IP *and* per account, answer `429` with `Retry-After`, and use constant-time comparison.
