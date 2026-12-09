"""Lab 3.3 — FIX: apply the remediations a defender would make, then re-check."""
import copy

FIXES = [
    # 1. tier your admins: Helpdesk shouldn't be local admin on workstations where IT admins log in
    ("Helpdesk", "AdminTo", "WS-042"),
    # 2. the backup service account doesn't need Domain Admin
    ("svc.backup", "MemberOf", "Domain Admins"),
]


def apply(domain):
    d = copy.deepcopy(domain)
    d["edges"] = [e for e in d["edges"] if tuple(e) not in FIXES]
    # 3. rotate to a long random password + AES-only (or use a gMSA)
    d["spn_accounts"]["svc.backup"] = {"password_age_days": 0, "aes_only": True}
    return d
