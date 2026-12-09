# Lab 2.8 — SSRF

The "preview a link" feature fetches URLs *from the server*. Goal: make it fetch something internal.

1. Start a pretend internal service: `python3 -m http.server 9000 --bind 127.0.0.1` (in another folder).
2. `python vulnerable.py`, then:
   - `curl 'http://127.0.0.1:5000/preview?url=http://127.0.0.1:9000/'` → blocked
   - `curl 'http://127.0.0.1:5000/preview?url=http://2130706433:9000/'` → gets through
   - also try `0x7f000001`, `127.1`, `[::1]`
3. Same against `patched.py`: all blocked, because it resolves the host and checks the real IP with `ipaddress`.
4. `pytest -v` (tests use a fake DNS table, no network needed)

**Takeaway:** never blocklist strings. Resolve, check the IP isn't internal, don't follow redirects blindly, and on cloud use IMDSv2.
