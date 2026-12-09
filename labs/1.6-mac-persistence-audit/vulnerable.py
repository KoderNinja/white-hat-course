"""Lab 1.6 — VULNERABLE audit: trusts anything NAMED like Apple.

Real Mac malware and stalkerware often name their LaunchAgent
'com.apple.something' to blend in. This audit falls for it.
"""
import pathlib
import plistlib

ROOTS = [pathlib.Path.home() / "Library/LaunchAgents", pathlib.Path("/Library/LaunchAgents"),
         pathlib.Path("/Library/LaunchDaemons")]


def audit(roots=ROOTS):
    results = []
    for root in roots:
        for f in sorted(pathlib.Path(root).glob("*.plist")) if pathlib.Path(root).exists() else []:
            label = plistlib.loads(f.read_bytes()).get("Label", f.stem)
            results.append((label, "trusted" if label.startswith("com.apple.") else "review"))
    return results


if __name__ == "__main__":
    for row in audit():
        print(*row)
