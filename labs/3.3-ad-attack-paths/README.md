# Lab 3.3 — Active Directory attack paths

AD gets owned through *chains* of small misconfigs. This is a mini BloodHound on a made-up domain.

1. `python attack_paths.py domain.json intern.sam` → a 7-hop path from an intern to Domain Admins.
2. Edit `domain.json`: delete one edge and re-run. Which single fix breaks the chain?
3. Read `remediate.py` (tiered admin, least privilege for service accounts, gMSA/AES-only), then `pytest -v`.
4. Next step on your lab: GOAD or a Windows Server eval VM + real BloodHound CE.

**Takeaway:** think in graphs. Defenders win by cutting the edges that link "anyone" to "everything".
