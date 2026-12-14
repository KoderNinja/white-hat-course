#!/usr/bin/env python3
"""Build downloads/ethical-edge-course.zip: the whole course in one file.

Runs as the Render build command, so the zip always matches what's deployed.
Lesson order and links come from the COURSE-DATA block in assets/course.js.
Standard library only.  Usage:  python3 scripts/build_download.py
"""
import html, json, os, re, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "downloads")
OUT = os.path.join(OUT_DIR, "ethical-edge-course.zip")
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


def index_md(data):
    secs = {s["id"]: s["label"] for s in data["sections"]}
    out = ["# Ethical Edge: course index", "",
           "Every lesson in order. Work top to bottom. Lessons marked *(on-site)* are",
           "HTML pages in this folder; the rest are lesson docs (open the link).", "",
           "To browse offline: `python3 -m http.server` in this folder, then open http://localhost:8000", ""]
    cur, step = None, 0
    for l in data["lessons"]:
        if not present(l):
            continue
        if l["section"] != cur:
            cur = l["section"]
            out += ["", "## " + secs[cur], ""]
        step += 1
        if l.get("page"):
            link = "[%s](%s) *(on-site)*" % (l["title"], l["page"])
        else:
            link = "[%s](%s)" % (l["title"], l["doc"])
        out.append("%d. **%s** %s%s" % (step, l["id"], link, (" — " + l["blurb"]) if l.get("blurb") else ""))
    out += ["", "Live site: " + SITE, ""]
    return "\n".join(out)


def index_html(data):
    secs = {s["id"]: s["label"] for s in data["sections"]}
    e = html.escape
    rows, cur, step = [], None, 0
    for l in data["lessons"]:
        if not present(l):
            continue
        if l["section"] != cur:
            if cur is not None:
                rows.append("</ol>")
            cur = l["section"]
            rows.append("<h2>%s</h2><ol start=\"%d\">" % (e(secs[cur]), step + 1))
        step += 1
        href = l.get("page") or l["doc"]
        kind = "on-site" if l.get("page") else "doc"
        rows.append('<li><b>%s</b> <a href="%s">%s</a> <small>%s</small><br><span>%s</span></li>'
                    % (e(l["id"]), e(href), e(l["title"]), kind, e(l.get("blurb", ""))))
    rows.append("</ol>")
    return """<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Ethical Edge: course index</title>
<style>body{font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;color:#1b1a17;background:#f7f5f0}
h1{margin-bottom:4px}h2{margin-top:34px;border-bottom:1px solid #e4dfd4;padding-bottom:6px}li{margin:10px 0}
a{color:#b0761a;font-weight:600}small{font:12px monospace;color:#6c6659;border:1px solid #e4dfd4;border-radius:9px;padding:1px 7px}
span{color:#6c6659;font-size:14.5px}</style></head><body>
<h1>Ethical Edge: course index</h1><p>Every lesson in order. <i>on-site</i> lessons are pages in this folder; <i>doc</i> lessons open online.
Open <a href="index.html">index.html</a> for the full site (best served with <code>python3 -m http.server</code>).</p>
%s
<p>Live site: <a href="%s">%s</a></p></body></html>
""" % ("\n".join(rows), SITE, SITE)


def files():
    for d, dirs, fs in os.walk(ROOT):
        dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS)
        for f in sorted(fs):
            if f in SKIP_FILES or f.endswith(SKIP_SUFFIX):
                continue
            p = os.path.join(d, f)
            yield p, os.path.relpath(p, ROOT)


def main():
    data = course()
    os.makedirs(OUT_DIR, exist_ok=True)
    n = 0
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        for p, rel in files():
            z.write(p, TOP + "/" + rel.replace(os.sep, "/"))
            n += 1
        z.writestr(TOP + "/COURSE-INDEX.md", index_md(data))
        z.writestr(TOP + "/COURSE-INDEX.html", index_html(data))
    print("wrote %s (%d files + course index, %.1f KB)" % (os.path.relpath(OUT, ROOT), n, os.path.getsize(OUT) / 1024))


if __name__ == "__main__":
    main()
