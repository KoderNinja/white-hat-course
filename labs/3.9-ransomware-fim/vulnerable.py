"""Lab 3.9 — NAIVE monitor: only notices if files disappear. Renamed+scrambled files slip by."""
import pathlib


def baseline(folder):
    return len([p for p in pathlib.Path(folder).iterdir() if p.is_file()])


def check(folder, base):
    now = baseline(folder)
    return ["files deleted"] if now < base else []
