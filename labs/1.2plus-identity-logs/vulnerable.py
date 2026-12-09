"""Lab 1.2+ — VULNERABLE detector: only alerts on failed logins.

ShinyHunters-style intrusions use VALID credentials obtained by phone,
so there are no failed logins to see. This detector sees nothing.
"""
import json
import pathlib


def detect(events):
    return [e for e in events if e["event"] == "login_failed"]


if __name__ == "__main__":
    events = json.loads((pathlib.Path(__file__).parent / "identity_log.json").read_text())
    print(detect(events) or "No alerts. (Everything looks fine... right?)")
