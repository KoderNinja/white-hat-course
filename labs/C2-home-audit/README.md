# Capstone C2 — Protecting your home

1. Router: log in to your router's admin page, fill in your real settings in a copy of `router_config.json`, then `python home_audit.py router my_router.json`. You get a checklist.
2. Mac: `python home_audit.py mac` runs four **read-only** status commands (firewall, FileVault, Gatekeeper, updates) and tells you what to switch on. `softwareupdate -l` can take a minute.
3. `pytest -v` (uses the saved sample outputs, so it works anywhere)

**Takeaway:** most home hacks start with defaults. Fix the 10-minute stuff first.
