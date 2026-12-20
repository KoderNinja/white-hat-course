#!/usr/bin/env python3
"""Build downloads/ethical-edge-course.zip (whole course) + ethical-edge-<path>.zip per learning path.

Runs as the Render build command, so the zip always matches what's deployed.
Lesson order and links come from the COURSE-DATA block in assets/course.js.
Standard library only.  Usage:  python3 scripts/build_download.py
"""
import html, json, os, re, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "downloads")
TOP = "ethical-edge-course"
SITE = "https://white-hat-course.onrender.com"

SKIP_DIRS = {".git", "downloads", "node_modules", "__pycache__", ".pytest_cache", ".venv", "scripts"}
SKIP_FILES = {".DS_Store", "render.yaml", ".gitignore"}
SKIP_SUFFIX = (".pyc", ".zip")


def course():
    src = open(os.path.join(ROOT, "assets", "course.js"), encoding="utf-8").read()
    m = re.search(r"/\*COURSE-DATA\*/(.*?)/\*END-COURSE-DATA\*/", src, re.S)
    if not m:
        sys.exit("COURSE-DATA block not found in assets/course.js")
    return json.loads(m.group(1))


def present(l):
    return not l.get("page") or os.path.exists(os.path.join(ROOT, l["page"]))


def path_lessons(data, path):
    by = {l["id"]: l for l in data["lessons"]}
    ids = [l["id"] for l in data["lessons"]] if path["id"] == "all" else path["lessons"]
    return [by[i] for i in ids if present(by[i])]


def index_md(data, path):
    secs = {s["id"]: s["label"] for s in data["sections"]}
    out = ["# Ethical Edge: %s" % path["label"], ""]
    if path["id"] != "all":
        out += [path["blurb"], "",
                "- **Who it's for:** " + path["who"],
                "- **You'll be able to:** " + path["outcome"],
                "- **Time:** %s · **Lines up with:** %s" % (path["time"], path["cert"]), ""]
    out += ["Work top to bottom. Lessons marked *(on-site)* are HTML pages in this folder;",
            "the rest are lesson docs (open the link).", "",
            "To browse offline: `python3 -m http.server` in this folder, then open http://localhost:8000", ""]
    for n, l in enumerate(path_lessons(data, path), 1):
        if l.get("page"):
            link = "[%s](%s) *(on-site)*" % (l["title"], l["page"])
        else:
            link = "[%s](%s)" % (l["title"], l["doc"])
        out.append("%d. **%s** %s · _%s_%s" % (n, l["id"], link, secs[l["section"]],
                                               (" — " + l["blurb"]) if l.get("blurb") else ""))
    if path["id"] == "all":
        out += ["", "## Learning paths", ""]
        for p in data["paths"]:
            if p["id"] != "all":
                out.append("- **%s** (%d lessons, %s): %s" % (p["label"], len(path_lessons(data, p)), p["time"], " → ".join(p["lessons"])))
    out += ["", "Live site: " + SITE, ""]
    return "\n".join(out)


def index_html(data, path):
    secs = {s["id"]: s["label"] for s in data["sections"]}
    e = html.escape
    rows = []
    for l in path_lessons(data, path):
        href = l.get("page") or l["doc"]
        kind = "on-site" if l.get("page") else "doc"
        rows.append('<li><b>%s</b> <a href="%s">%s</a> <small>%s</small> <small>%s</small><br><span>%s</span></li>'
                    % (e(l["id"]), e(href), e(l["title"]), kind, e(secs[l["section"]]), e(l.get("blurb", ""))))
    intro = ""
    if path["id"] != "all":
        intro = "<p>%s</p><p><b>Who it's for:</b> %s<br><b>You'll be able to:</b> %s<br><b>Time:</b> %s · <b>Lines up with:</b> %s</p>" % (
            e(path["blurb"]), e(path["who"]), e(path["outcome"]), e(path["time"]), e(path["cert"]))
    return """<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Ethical Edge: %s</title>
<style>body{font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;color:#1b1a17;background:#f7f5f0}
li{margin:10px 0}a{color:#b0761a;font-weight:600}small{font:12px monospace;color:#6c6659;border:1px solid #e4dfd4;border-radius:9px;padding:1px 7px}
span{color:#6c6659;font-size:14.5px}</style></head><body>
<h1>Ethical Edge: %s</h1>%s<p>Every lesson in order. <i>on-site</i> lessons are pages in this folder; <i>doc</i> lessons open online.
Open <a href="index.html">index.html</a> for the full site (best served with <code>python3 -m http.server</code>).</p>
<ol>%s</ol>
<p>Live site: <a href="%s">%s</a></p></body></html>
""" % (e(path["label"]), e(path["label"]), intro, "\n".join(rows), SITE, SITE)


def lesson_of_lab(folder):
    """'1.2plus-identity-logs' -> '1.2+', 'C1-pentest' -> 'C.1'"""
    n = folder.split("-")[0].replace("plus", "+")
    return "C." + n[1:] if re.fullmatch(r"C\d", n) else n


def files():
    for d, dirs, fs in os.walk(ROOT):
        dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS)
        for f in sorted(fs):
            if f in SKIP_FILES or f.endswith(SKIP_SUFFIX):
                continue
            p = os.path.join(d, f)
            yield p, os.path.relpath(p, ROOT)


def keep_for_path(rel, ids, pages):
    """Which files go in a single-path zip: shared site files, that path's pages and labs."""
    parts = rel.replace(os.sep, "/").split("/")
    if parts[0] == "labs" and len(parts) > 2:
        return lesson_of_lab(parts[1]) in ids
    if len(parts) == 1 and rel.endswith(".html"):
        return rel in pages or rel in SHARED_PAGES
    return True


SHARED_PAGES = {"index.html", "lesson.html", "labs.html", "practice.html", "payloads-cheatsheet.html",
                "dashboard.html", "beginner.html", "advanced.html", "terminal.html", "cyber-range.html",
                "assessments.html", "achievements.html", "capstone.html"}


def build(data, path, out, all_files):
    ids = {l["id"] for l in path_lessons(data, path)}
    pages = {l["page"] for l in path_lessons(data, path) if l.get("page")}
    top = TOP if path["id"] == "all" else TOP + "-" + path["id"]
    n = 0
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for p, rel in all_files:
            if path["id"] != "all" and not keep_for_path(rel, ids, pages):
                continue
            z.write(p, top + "/" + rel.replace(os.sep, "/"))
            n += 1
        z.writestr(top + "/COURSE-INDEX.md", index_md(data, path))
        z.writestr(top + "/COURSE-INDEX.html", index_html(data, path))
    print("wrote %s (%d files + index, %.1f KB)" % (os.path.relpath(out, ROOT), n, os.path.getsize(out) / 1024))


def main():
    data = course()
    os.makedirs(OUT_DIR, exist_ok=True)
    all_files = list(files())
    for path in data["paths"]:
        name = "ethical-edge-course.zip" if path["id"] == "all" else "ethical-edge-%s.zip" % path["id"]
        build(data, path, os.path.join(OUT_DIR, name), all_files)


if __name__ == "__main__":
    main()
