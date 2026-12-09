# Lab 1.6 — Is something set to auto-start on my Mac?

Read-only. Nothing is changed or removed.

1. `pytest -v` — a fake agent named `com.apple.softwareupdate.helper` fools the naive audit.
2. `python patched.py` — audit YOUR Mac's LaunchAgents/LaunchDaemons for real.
3. For anything flagged: look up the program path, check *System Settings → General → Login Items*, and only remove what you're sure about.

**Takeaway:** judge persistence by what it runs and where it lives, never by its name.
