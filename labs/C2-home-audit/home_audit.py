"""Capstone C2 — home security audit: router settings + Mac checks (read-only).
Usage:
  python home_audit.py router router_config.json
  python home_audit.py mac            # runs read-only status commands on YOUR Mac
  python home_audit.py mac sample_mac_outputs.txt   # parse saved outputs instead"""
import json, subprocess, sys

DEFAULT_PASSWORDS = {"admin", "password", "1234", "", "root"}
MAC_CMDS = {
    "socketfilterfw --getglobalstate": ["/usr/libexec/ApplicationFirewall/socketfilterfw", "--getglobalstate"],
    "fdesetup status": ["fdesetup", "status"],
    "spctl --status": ["spctl", "--status"],
    "softwareupdate -l": ["softwareupdate", "-l"],
}


def audit_router(c):
    f = []
    if c["admin_password"].lower() in DEFAULT_PASSWORDS: f.append("Change the router admin password (it's a default)")
    if "WPA3" not in c["wifi_security"]: f.append(f"Switch Wi-Fi to WPA3 (or WPA2-AES at least), now {c['wifi_security']}")
    if c["wps_enabled"]: f.append("Turn WPS off")
    if c["upnp_enabled"]: f.append("Turn UPnP off unless you really need it")
    if c["remote_admin"]: f.append("Disable remote (WAN) admin")
    if c["firmware_age_days"] > 180: f.append("Update firmware (or replace a router that no longer gets updates)")
    if not c["guest_network_for_iot"]: f.append("Put smart-home/IoT gadgets on a guest network")
    return f


def parse_mac(outputs: dict):
    f = []
    if "disabled" in outputs.get("socketfilterfw --getglobalstate", "").lower(): f.append("Turn on the macOS firewall")
    if "off" in outputs.get("fdesetup status", "").lower(): f.append("Turn on FileVault disk encryption")
    if "disabled" in outputs.get("spctl --status", "").lower(): f.append("Re-enable Gatekeeper")
    if "found the following" in outputs.get("softwareupdate -l", "").lower(): f.append("Install pending macOS updates")
    return f


def read_saved(path):
    out, cur = {}, None
    for line in open(path):
        if line.startswith("### "):
            cur = line[4:].strip(); out[cur] = ""
        elif cur:
            out[cur] += line
    return out


def run_live():
    out = {}
    for k, cmd in MAC_CMDS.items():
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
            out[k] = r.stdout + r.stderr
        except Exception as e:
            out[k] = f"error: {e}"
    return out


if __name__ == "__main__":
    if sys.argv[1] == "router":
        todo = audit_router(json.load(open(sys.argv[2])))
    else:
        todo = parse_mac(read_saved(sys.argv[2]) if len(sys.argv) > 2 else run_live())
    print("\n".join(f"[ ] {t}" for t in todo) or "All good!")
