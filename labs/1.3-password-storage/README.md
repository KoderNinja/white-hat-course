# Lab 1.3 — Password storage

1. `python crack.py` — the MD5 "leak" falls in milliseconds; scrypt makes every guess cost real time and memory.
2. Notice `sam` and `jo` have identical MD5 hashes: one crack = two accounts.
3. Add `riley`'s passphrase to the wordlist — that's the only way it falls. Length beats complexity.
4. `pytest -v`

**Takeaway:** store passwords with a slow, salted algorithm (scrypt, bcrypt, Argon2) — never MD5/SHA-1/plain SHA-256.
