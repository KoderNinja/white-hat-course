"""Lab 2.6 — VULNERABLE: path traversal download + unrestricted upload. 127.0.0.1 only."""
import os, pathlib
from flask import Flask, request

app = Flask(__name__)
BASE = pathlib.Path(__file__).with_name("files")
UPLOADS = pathlib.Path(__file__).with_name("uploads")


@app.get("/download")
def download():
    name = request.args.get("file", "welcome.txt")
    with open(os.path.join(BASE, name)) as f:       # BUG: "../secret.txt" walks out of BASE
        return f.read()


@app.post("/upload")
def upload():
    f = request.files["file"]
    UPLOADS.mkdir(exist_ok=True)
    dest = os.path.join(UPLOADS, f.filename)        # BUG: trusts name, any type, can traverse
    f.save(dest)
    return {"saved": dest}


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
