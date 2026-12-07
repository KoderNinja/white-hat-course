# White Hat

A hands-on ethical hacking course website. Every lesson runs a real attack against a
legal practice lab you build yourself, then fixes it in code — across three difficulty
levels plus three capstone sections.

The site is a single self-contained `index.html` (no build step, no dependencies).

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
- `render.yaml` — Render static-site blueprint.
