"""Lab 3.9 — SAFE ransomware *simulation* for testing your detector.

It only works inside a sandbox folder it created itself (marked with .ee-lab-sandbox).
It doesn't encrypt anything: it overwrites its OWN dummy files with random bytes, renames them,
and drops a note, which is what a detector sees. Usage: python simulate.py ./sandbox"""
import os, pathlib, sys

MARK = ".ee-lab-sandbox"


def make_sandbox(folder):
    d = pathlib.Path(folder); d.mkdir(parents=True, exist_ok=True)
    (d / MARK).write_text("created by Ethical Edge lab 3.9")
    for i in range(10):
        (d / f"doc{i}.txt").write_text(f"Quarterly notes #{i}\n" * 50)
    (d / "zz-canary-budget.xlsx").write_text("canary: nobody should ever touch this file")
    return d


def scramble(folder):
    d = pathlib.Path(folder)
    if not (d / MARK).exists():
        raise SystemExit("refusing: not a lab sandbox")
    for p in sorted(d.iterdir()):
        if p.name != MARK and p.is_file():
            p.write_bytes(os.urandom(p.stat().st_size))
            p.rename(p.with_name(p.name + ".locked"))
    (d / "HOW_TO_RESTORE.txt").write_text("LAB SIMULATION. Restore from your backup (lesson 3.9).")


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else "sandbox"
    make_sandbox(target)
    input(f"Sandbox ready in {target}. Take a baseline now (python monitor.py baseline {target}), then press Enter...")
    scramble(target)
    print("simulated attack done. Run: python monitor.py check", target)
