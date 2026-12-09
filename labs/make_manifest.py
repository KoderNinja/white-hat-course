"""Rebuilds manifest.json (used by labs.html on the site). Run after adding a lab: python make_manifest.py"""
import json, pathlib, re

here = pathlib.Path(__file__).parent
SKIP = {"__pycache__", ".pytest_cache", "uploads", ".venv"}


def order(name):
    for i, prefix in enumerate(["README", "vulnerable", "patched"]):
        if name.startswith(prefix):
            return (i, name)
    return (9 if name.startswith("test_") else 5, name)


labs = []
def natural(p):
    return [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", p.name.split("-")[0])]


for d in sorted((p for p in here.iterdir() if p.is_dir() and p.name not in SKIP and not p.name.startswith(".")), key=natural):
    title = (d / "README.md").read_text().splitlines()[0].lstrip("# ").strip()
    title = re.sub(r"^(Lab|Capstone) [\w.+]+ — ", "", title)
    files = sorted((str(f.relative_to(d)) for f in d.rglob("*")
                    if f.is_file() and not SKIP & set(f.relative_to(d).parts)), key=order)
    lesson = d.name.split("-")[0]
    level = "capstone" if lesson.startswith("C") else lesson[0]
    labs.append({"id": d.name, "lesson": lesson, "level": level, "title": title, "files": files})

(here / "manifest.json").write_text(json.dumps(labs, indent=1, ensure_ascii=False))
print(f"{len(labs)} labs written to manifest.json")
