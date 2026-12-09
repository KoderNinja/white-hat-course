# Lab 1.2+ — Catching a ShinyHunters-style takeover in the logs

The attackers in the Field Report used *valid* logins from a phone pretext, so classic "failed login" alerts see nothing.

1. `python vulnerable.py` — no alerts on a log that contains a full account takeover.
2. `python patched.py` — impossible travel, MFA added right after a help-desk reset, a mailbox rule hiding security emails, and a bulk download.
3. Add your own event to `identity_log.json` (e.g. a login from Tokyo 10 minutes after Chicago) and see what fires.
4. `pytest -v`

**Takeaway:** detect *behavior*, not just failures.
