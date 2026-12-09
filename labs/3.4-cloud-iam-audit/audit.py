"""Lab 3.4 — offline cloud misconfig auditor (like a mini Prowler/ScoutSuite) for exported JSON.
Usage: python audit.py vulnerable_policy.json"""
import json, sys


def _list(x):
    return x if isinstance(x, list) else [x]


def audit(cfg):
    f = []
    for name, pol in cfg.get("iam_policies", {}).items():
        for st in pol["Statement"]:
            if st["Effect"] != "Allow":
                continue
            acts, res = _list(st["Action"]), _list(st["Resource"])
            if "*" in acts:
                f.append(("CRITICAL", name, "allows every action (Action: *)"))
            elif any(a.endswith(":*") for a in acts):
                f.append(("HIGH", name, "service-wide wildcard action"))
            if "iam:PassRole" in acts and "*" in res:
                f.append(("HIGH", name, "iam:PassRole on any role = privilege escalation"))
            if "*" in res and "*" not in acts:
                f.append(("MEDIUM", name, "Resource: * (scope it to specific ARNs)"))
    for name, b in cfg.get("buckets", {}).items():
        if any(st.get("Principal") in ("*", {"AWS": "*"}) and st["Effect"] == "Allow" for st in b["Statement"]):
            f.append(("CRITICAL", name, "bucket readable by anyone on the internet"))
        if not b.get("block_public_access"):
            f.append(("HIGH", name, "Block Public Access is off"))
        if not b.get("encryption"):
            f.append(("MEDIUM", name, "no default encryption"))
    for name, i in cfg.get("instances", {}).items():
        if not i.get("imds_v2_required"):
            f.append(("HIGH", name, "IMDSv1 allowed (SSRF can steal role credentials)"))
    order = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2}
    return sorted(f, key=lambda x: order[x[0]])


if __name__ == "__main__":
    findings = audit(json.load(open(sys.argv[1] if len(sys.argv) > 1 else "vulnerable_policy.json")))
    for sev, res, msg in findings:
        print(f"[{sev:8}] {res}: {msg}")
    print(f"{len(findings)} findings")
    sys.exit(1 if findings else 0)
