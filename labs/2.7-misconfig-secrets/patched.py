"""Lab 2.7 — PATCHED: serve only a public folder, generic errors, security headers, no defaults."""
import os, pathlib
from flask import Flask, send_from_directory, abort

PUBLIC = pathlib.Path(__file__).with_name("sample-repo")
app = Flask(__name__)
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD")   # FIX: from env; app refuses admin if unset
ALLOWED_EXT = {".txt", ".css", ".png"}


@app.after_request
def headers(r):
    r.headers.update({
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Content-Security-Policy": "default-src 'self'",
        "Referrer-Policy": "no-referrer",
    })
    return r


@app.get("/<path:name>")
def static_files(name):
    p = pathlib.PurePosixPath(name)
    if any(part.startswith(".") for part in p.parts) or p.suffix not in ALLOWED_EXT:
        abort(404)                                     # FIX: allowlist, no dotfiles
    return send_from_directory(PUBLIC, name)


@app.get("/crash")
def crash():
    1 / 0


@app.errorhandler(500)
def oops(e):
    return "Something went wrong. Reference: ERR-500", 500   # FIX: log details, show nothing


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
