"""Lab 2.7 — VULNERABLE: misconfigured app. 127.0.0.1 only."""
import pathlib, traceback
from flask import Flask, send_from_directory

ROOT = pathlib.Path(__file__).with_name("sample-repo")
app = Flask(__name__)
ADMIN = ("admin", "admin")                      # BUG: default credentials


@app.get("/<path:name>")
def static_files(name):
    return send_from_directory(ROOT, name)      # BUG: serves the whole project, dotfiles included


@app.get("/crash")
def crash():
    try:
        1 / 0
    except Exception:
        return "<pre>" + traceback.format_exc() + "</pre>", 500   # BUG: stack traces to users


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
