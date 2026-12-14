# White Hat

A hands-on ethical hacking course website. Every lesson runs a real attack against a
legal practice lab you build yourself, then fixes it in code — across three difficulty
levels plus three capstone sections.

Plain static HTML, no dependencies. The only build step (run by Render) zips the course for the
"Download everything" button: `python3 scripts/build_download.py` → `downloads/ethical-edge-course.zip`.

## Run locally

Just open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy on Render (static site)

Two ways:

**Blueprint (one click):** In Render, click **New + → Blueprint**, pick this repo, and
**Apply**. It reads `render.yaml` and deploys a static site.

**Manual:** **New + → Static Site**, connect this repo, and set:
- **Build Command:** *(leave blank)*
- **Publish Directory:** `.`

Render auto-deploys on every push to the default branch.

## Structure

- `index.html` — the full course homepage (lesson cards link to each lesson).
- `assets/course.js` — **the course map**: every lesson in order (start → Level 1 → 2 → 3 →
  Payload Playbook → Red Team → Capstone). Drives step numbers, "Step N of M" bars and
  prev/next links on every lesson page, and the download's `COURSE-INDEX`. Add new lessons here.
- `lesson.html?id=X` — on-site stop for lessons that live in claude.ai docs (opens the doc,
  links the code lab, mark-complete, prev/next).
- `scripts/build_download.py` — builds the download zip (stdlib only).
- `render.yaml` — Render static-site blueprint.
