# Lab 3.11 — Mapping an intrusion to MITRE ATT&CK

`incident.json` is a simplified ShinyHunters-style intrusion (see the 1.2+ field report).

1. `python mapper.py incident.json > layer.json` (it prints the mapping as it goes)
2. Open the ATT&CK Navigator (mitre-attack.github.io/attack-navigator) → Open Existing Layer → upload `layer.json`. You'll see the attack light up across the matrix.
3. Add a step (e.g. "Attacker disables audit logging") and a rule for it. Look up the right ID on attack.mitre.org.
4. For each technique, write one detection or mitigation. That's how blue teams turn a report into defenses.
5. `pytest -v`

**Takeaway:** ATT&CK gives everyone the same language, so "what did they do?" turns into "what do we detect and block?".
