"""Lab 1.6 — PATCHED persistence audit (read-only, safe to run on your own Mac).

Judges a LaunchAgent by WHAT IT RUNS and WHERE, not by its name.
"""
import pathlib
import plistlib

ROOTS = [pathlib.Path.home() / "Library/LaunchAgents", pathlib.Path("/Library/LaunchAgents"),
         pathlib.Path("/Library/LaunchDaemons")]
APPLE_DIRS = ("/System/", "/usr/libexec/", "/usr/sbin/", "/usr/bin/", "/Library/Apple/")
SUSPICIOUS = ("/tmp/", "/private/tmp/", "/Users/Shared/", "/var/tmp/")


def program_of(plist: dict) -> str:
    return plist.get("Program") or (plist.get("ProgramArguments") or [""])[0]


def judge(label: str, plist: dict) -> tuple[str, list[str]]:
    prog = program_of(plist)
    reasons = []
    if label.startswith("com.apple.") and not prog.startswith(APPLE_DIRS):
        reasons.append("claims to be Apple but runs from outside Apple's system folders")
    if prog.startswith(SUSPICIOUS):
        reasons.append("runs from a temp/shared folder")
    if any(part.startswith(".") for part in pathlib.PurePosixPath(prog).parts[1:-1]):
        reasons.append("runs from a hidden folder")
    if plist.get("RunAtLoad") and plist.get("KeepAlive"):
        reasons.append("auto-starts and respawns if killed (normal for some apps — check it)")
    verdict = "SUSPICIOUS" if any("Apple" in r or "temp" in r or "hidden" in r for r in reasons) else (
        "review" if reasons else "ok")
    return verdict, reasons


def audit(roots=ROOTS):
    out = []
    for root in map(pathlib.Path, roots):
        if not root.exists():
            continue
        for f in sorted(root.glob("*.plist")):
            try:
                pl = plistlib.loads(f.read_bytes())
            except Exception:
                out.append((f.stem, "review", ["unreadable plist"]))
                continue
            label = pl.get("Label", f.stem)
            out.append((label, *judge(label, pl)))
    return out


if __name__ == "__main__":
    for label, verdict, reasons in audit():
        print(f"{verdict:10} {label}")
        for r in reasons:
            print(f"{'':10}  - {r}")
