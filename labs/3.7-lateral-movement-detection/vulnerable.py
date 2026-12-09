"""Lab 3.7 — NAIVE detector: only alerts on failed logins. Successful lateral movement is invisible."""
import json


def detect(events):
    return [("failed login", e["user"], e["host"]) for e in events if e["event_id"] == 4625]


if __name__ == "__main__":
    for a in detect(json.load(open("security_log.json"))):
        print(a)
