"""Lab 3.9 — file integrity monitor with ransomware heuristics.
Usage: python monitor.py baseline ./sandbox   then   python monitor.py check ./sandbox"""
import hashlib, json, math, pathlib, sys

CANARY_HINT = "canary"
SUS_EXT = {".locked", ".encrypted", ".crypt", ".enc"}
NOTE_WORDS = ("restore", "decrypt", "ransom", "readme")


def entropy(data: bytes) -> float:
    if not data:
        return 0.0
    counts = [data.count(b) for b in set(data)]
    return -sum(c / len(data) * math.log2(c / len(data)) for c in counts)


def baseline(folder):
    snap = {}
    for p in pathlib.Path(folder).iterdir():
        if p.is_file() and not p.name.startswith("."):
            data = p.read_bytes()
            snap[p.name] = {"sha256": hashlib.sha256(data).hexdigest(), "entropy": round(entropy(data), 2)}
    return snap


def check(folder, base, mass_threshold=0.3):
    now = baseline(folder)
    alerts = []
    for name in base:
        if CANARY_HINT in name and (name not in now or now[name]["sha256"] != base[name]["sha256"]):
            alerts.append(("CRITICAL", f"canary file {name} was modified or removed"))
    gone = [n for n in base if n not in now]
    changed = [n for n in base if n in now and now[n]["sha256"] != base[n]["sha256"]]
    new = [n for n in now if n not in base]
    high_entropy = [n for n in new + changed if now[n]["entropy"] > 7.0]
    if (len(gone) + len(changed)) / max(len(base), 1) >= mass_threshold:
        alerts.append(("HIGH", f"{len(gone) + len(changed)} of {len(base)} files changed or vanished at once"))
    if any(pathlib.Path(n).suffix in SUS_EXT for n in new):
        alerts.append(("HIGH", "files renamed to a ransomware-style extension"))
    if high_entropy:
        alerts.append(("HIGH", f"{len(high_entropy)} files now look random (entropy > 7.0)"))
    if any(any(w in n.lower() for w in NOTE_WORDS) for n in new):
        alerts.append(("HIGH", "possible ransom note appeared"))
    return alerts


if __name__ == "__main__":
    cmd, folder = sys.argv[1], sys.argv[2]
    state = pathlib.Path(folder).with_suffix(".baseline.json")
    if cmd == "baseline":
        state.write_text(json.dumps(baseline(folder))); print("baseline saved to", state)
    else:
        for sev, msg in check(folder, json.loads(state.read_text())) or [("OK", "no changes")]:
            print(f"[{sev}] {msg}")
