"""Lab 3.10 — dependency hygiene checker (like a mini pip-audit + typosquat + pinning linter).
Usage: python check_deps.py vulnerable-requirements.txt [package.json]"""
import json, pathlib, re, sys

POPULAR = ["requests", "flask", "django", "numpy", "pandas", "urllib3", "boto3", "pyyaml", "cryptography", "pillow"]


def edit_distance(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def _ver(v):
    return tuple(int(x) for x in re.findall(r"\d+", v))


def check_requirements(text, advisories):
    findings, joined = [], re.sub(r"\\\n\s*", " ", text)
    for raw in joined.splitlines():
        line = raw.split("#")[0].strip()
        if not line:
            continue
        if line.startswith(("git+", "http://", "https://")):
            findings.append(("HIGH", line, "installs straight from a URL/repo, not a reviewed release"))
            continue
        m = re.match(r"([A-Za-z0-9_.-]+)\s*(==|>=|<=|~=|>|<)?\s*([\w.]*)", line)
        name, op, ver = m.group(1).lower(), m.group(2), m.group(3)
        if op != "==":
            findings.append(("MEDIUM", name, "not pinned to an exact version"))
        if "--hash=" not in line:
            findings.append(("LOW", name, "no hash, so a swapped package wouldn't be noticed"))
        for pop in POPULAR:
            if name != pop and edit_distance(name, pop) <= 2 and name not in POPULAR:
                findings.append(("CRITICAL", name, f"looks like a typosquat of '{pop}'"))
        for adv in advisories.get(name, []):
            if ver and _ver(ver) < _ver(adv["affected_below"]):
                findings.append(("HIGH", name, f"{adv['id']}: {adv['summary']}"))
    return findings


def check_package_json(pkg):
    f = []
    for hook in ("preinstall", "install", "postinstall"):
        if hook in pkg.get("scripts", {}):
            f.append(("HIGH", hook, f"runs code at install time: {pkg['scripts'][hook]}"))
    for name, ver in pkg.get("dependencies", {}).items():
        if ver in ("*", "latest") or ver.startswith(("^", "~")):
            f.append(("MEDIUM", name, f"floating version '{ver}' (commit a lockfile, use npm ci)"))
    return f


if __name__ == "__main__":
    here = pathlib.Path(__file__).parent
    adv = json.loads((here / "advisories.json").read_text())
    out = check_requirements(pathlib.Path(sys.argv[1]).read_text(), adv)
    if len(sys.argv) > 2:
        out += check_package_json(json.loads(pathlib.Path(sys.argv[2]).read_text()))
    for sev, what, why in out:
        print(f"[{sev:8}] {what}: {why}")
    sys.exit(1 if any(s in ("CRITICAL", "HIGH") for s, _, _ in out) else 0)
