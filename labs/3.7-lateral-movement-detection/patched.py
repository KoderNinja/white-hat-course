"""Lab 3.7 — BETTER detector: hunts for what lateral movement and persistence leave behind.
Usage: python patched.py security_log.json"""
import json, sys
from datetime import datetime, timedelta

FAN_OUT_HOSTS, FAN_OUT_WINDOW = 3, timedelta(minutes=10)
REMOTE_EXEC_SERVICES = {"PSEXESVC", "BTOBTO", "RemComSvc"}
OFF_HOURS = range(0, 6)


def _t(e):
    return datetime.fromisoformat(e["time"].replace("Z", "+00:00"))


def detect(events):
    alerts = []
    net = sorted((e for e in events if e["event_id"] == 4624 and e.get("logon_type") == 3), key=_t)
    by_user = {}
    for e in net:
        by_user.setdefault(e["user"], []).append(e)
    for user, evs in by_user.items():
        for i, first in enumerate(evs):
            hosts = {x["host"] for x in evs[i:] if _t(x) - _t(first) <= FAN_OUT_WINDOW}
            if len(hosts) >= FAN_OUT_HOSTS:
                alerts.append(("T1021", f"{user} logged on to {len(hosts)} hosts in 10 min from {first['src']}"))
                break
        if any(_t(x).hour in OFF_HOURS for x in evs):
            alerts.append(("anomaly", f"{user} network logons between 00:00 and 06:00"))
    for e in events:
        if e["event_id"] == 5140 and e.get("share", "").upper().endswith("ADMIN$"):
            alerts.append(("T1021.002", f"ADMIN$ share accessed on {e['host']} by {e['user']}"))
        if e["event_id"] == 7045 and e.get("service") in REMOTE_EXEC_SERVICES:
            alerts.append(("T1569.002", f"remote-exec service {e['service']} installed on {e['host']}"))
        if e["event_id"] == 4698:
            alerts.append(("T1053.005", f"scheduled task {e['task']} created on {e['host']}: {e['command']}"))
        if e["event_id"] == 4688 and "-enc" in e.get("process", "") + e.get("command", ""):
            alerts.append(("T1059.001", f"encoded PowerShell on {e['host']}"))
    return alerts


if __name__ == "__main__":
    for tech, msg in detect(json.load(open(sys.argv[1] if len(sys.argv) > 1 else "security_log.json"))):
        print(f"[{tech}] {msg}")
