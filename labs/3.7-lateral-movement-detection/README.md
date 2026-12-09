# Lab 3.7 — Detecting lateral movement & persistence (blue team)

`security_log.json` is a made-up Windows security log: a normal day for alex, plus an attacker using a helpdesk account at 2 AM.

1. `python vulnerable.py` → only a harmless failed login. The attack is invisible.
2. `python patched.py` → fan-out logons, ADMIN$ access, PsExec service, scheduled-task persistence, each tagged with its ATT&CK ID.
3. Add your own rule (e.g. alert on event 4720 "user account created") and a matching fake event.
4. Real practice: send your Kali VM's logs to a free Wazuh or Elastic stack in Docker and write the same rules there.
5. `pytest -v`

**Takeaway:** attackers who log in successfully don't trip "failed login" alerts. Hunt for behavior.
