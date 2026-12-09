"""Lab 1.2+ — PATCHED detector: hunts the vishing -> MFA takeover chain."""
import json
import math
import pathlib
from datetime import datetime, timedelta


def ts(e):
    return datetime.fromisoformat(e["t"].replace("Z", "+00:00"))


def km(a, b):
    """Great-circle distance between two log events (haversine)."""
    la1, lo1, la2, lo2 = map(math.radians, (a["lat"], a["lon"], b["lat"], b["lon"]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))


def detect(events, max_kmh=900):
    alerts, last_login, last_reset = [], {}, {}
    for e in sorted(events, key=ts):
        u, kind = e["user"], e["event"]
        if kind == "login":
            prev = last_login.get(u)
            if prev:
                hours = max((ts(e) - ts(prev)).total_seconds() / 3600, 1 / 60)
                speed = km(prev, e) / hours
                if speed > max_kmh:
                    alerts.append((u, "impossible_travel", f"{prev['city']} -> {e['city']} at {speed:,.0f} km/h"))
            last_login[u] = e
        elif kind == "helpdesk_password_reset":
            last_reset[u] = e
        elif kind == "mfa_device_added":
            r = last_reset.get(u)
            if r and ts(e) - ts(r) < timedelta(hours=1):
                alerts.append((u, "mfa_added_after_helpdesk_reset", e.get("device", "")))
        elif kind == "mailbox_rule_created" and "mfa" in e.get("rule", "").lower():
            alerts.append((u, "rule_hides_security_emails", e["rule"]))
        elif kind == "bulk_download" and e.get("files", 0) > 1000:
            alerts.append((u, "bulk_download", f"{e['files']} files from {e.get('app')}"))
    return alerts


if __name__ == "__main__":
    events = json.loads((pathlib.Path(__file__).parent / "identity_log.json").read_text())
    for a in detect(events):
        print("ALERT", *a)
