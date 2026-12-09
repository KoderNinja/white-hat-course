"""Lab 3.3 — a tiny BloodHound: shortest attack path to Domain Admins in a JSON graph.
Usage: python attack_paths.py domain.json intern.sam"""
import json, sys
from collections import deque

# Edges an attacker can actually *use* to move from source to target.
ABUSABLE = {"MemberOf", "AdminTo", "HasSession", "GenericAll", "GenericWrite", "WriteDacl", "ForceChangePassword"}


def load(path):
    return json.load(open(path))


def shortest_path(domain, start, goal="Domain Admins"):
    graph = {}
    for src, rel, dst in domain["edges"]:
        if rel in ABUSABLE:
            graph.setdefault(src, []).append((rel, dst))
    queue, seen = deque([(start, [])]), {start}
    while queue:
        node, path = queue.popleft()
        if node == goal:
            return path
        for rel, nxt in graph.get(node, []):
            if nxt not in seen:
                seen.add(nxt); queue.append((nxt, path + [(node, rel, nxt)]))
    return None


def kerberoast_risks(domain, max_age=365):
    """Service accounts whose tickets could be cracked offline (old password, RC4 allowed)."""
    return sorted(a for a, i in domain.get("spn_accounts", {}).items()
                  if i["password_age_days"] > max_age or not i["aes_only"])


if __name__ == "__main__":
    d = load(sys.argv[1] if len(sys.argv) > 1 else "domain.json")
    who = sys.argv[2] if len(sys.argv) > 2 else "intern.sam"
    p = shortest_path(d, who)
    if p:
        print(f"{who} can reach Domain Admins in {len(p)} hops:")
        for s, r, t in p:
            print(f"  {s} --{r}--> {t}")
    else:
        print(f"no path from {who} to Domain Admins")
    print("kerberoastable risks:", ", ".join(kerberoast_risks(d)) or "none")
