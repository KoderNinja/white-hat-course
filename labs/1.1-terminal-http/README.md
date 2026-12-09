# Lab 1.1 — Terminal & how the internet works

No bug to exploit yet — this lab makes the invisible visible.

1. `python http_basics.py` — watch DNS → TCP → raw HTTP → response, step by step.
2. While it waits, run the `curl -v` command it prints. Compare curl's `>` lines with `build_request()`.
3. Edit `build_request()` to ask for `/secret` — what status comes back? Why?
4. `pytest -v` to check your understanding still holds after your edits.

**Takeaway:** a web request is just text over a socket. Every later lab (SQLi, XSS, SSRF…) is about what happens when that text is trusted too much.
