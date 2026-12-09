"""Lab 3.1 — read-only audit: which PATH folders could a normal user write to?
Usage: python audit_path.py"""
import os, stat, sys


def risky_dirs(path_value):
    out = []
    for i, d in enumerate(p for p in path_value.split(os.pathsep) if p):
        if d in (".", "") or not os.path.isabs(d):
            out.append((i, d, "relative entry (current folder)"))
        elif os.path.isdir(d):
            st = os.stat(d)
            if st.st_mode & stat.S_IWOTH:
                out.append((i, d, "world-writable"))
            elif os.access(d, os.W_OK):
                out.append((i, d, "writable by you"))
    return out


if __name__ == "__main__":
    hits = risky_dirs(os.environ.get("PATH", ""))
    for i, d, why in hits:
        print(f"[{i}] {d}: {why}")
    print("no risky PATH entries" if not hits else
          "Anything that runs with more privilege and inherits this PATH can be hijacked.")
    sys.exit(1 if hits else 0)
