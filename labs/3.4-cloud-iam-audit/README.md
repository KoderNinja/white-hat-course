# Lab 3.4 — Cloud misconfiguration audit

No AWS account needed: the configs are exported JSON.

1. `python audit.py vulnerable_policy.json` → wildcard admin, PassRole escalation, public bucket, IMDSv1.
2. `python audit.py patched_policy.json` → 0 findings. Diff the two files to see each fix.
3. Add your own bad rule to `vulnerable_policy.json` and extend `audit()` to catch it.
4. Real tools for your own account later: `prowler`, `scoutsuite`, and LocalStack for a free local AWS.
5. `pytest -v`

**Takeaway:** least privilege, no public buckets, encryption on, IMDSv2 required.
