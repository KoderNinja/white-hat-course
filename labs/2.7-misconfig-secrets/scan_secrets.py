"""Lab 2.7 — tiny secret scanner (like a mini gitleaks). Usage: python scan_secrets.py <folder>"""
import math, pathlib, re, sys

PATTERNS = {
    "assignment": re.compile(r"(?i)\b(\w*(?:password|secret|token|api_key|apikey)\w*)\s*[=:]\s*['\"]?([^\s'\"#]{8,})"),
    "private_key": re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
}


def entropy(s: str) -> float:
    return -sum(s.count(c) / len(s) * math.log2(s.count(c) / len(s)) for c in set(s))


def scan(folder):
    findings = []
    for path in sorted(pathlib.Path(folder).rglob("*")):
        if not path.is_file() or ".git" in path.parts:
            continue
        for n, line in enumerate(path.read_text(errors="ignore").splitlines(), 1):
            for kind, rx in PATTERNS.items():
                m = rx.search(line)
                if m:
                    value = m.group(2) if kind == "assignment" else m.group(0)
                    findings.append({"file": str(path.relative_to(folder)), "line": n, "kind": kind,
                                     "name": m.group(1) if kind == "assignment" else kind,
                                     "entropy": round(entropy(value), 2)})
    return findings


if __name__ == "__main__":
    hits = scan(sys.argv[1] if len(sys.argv) > 1 else "sample-repo")
    for h in hits:
        print(f"{h['file']}:{h['line']}  {h['name']}  (entropy {h['entropy']})")
    sys.exit(1 if hits else 0)
