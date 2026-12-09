"""Lab 2.2c — PATCHED: validate input, and never use a shell."""
import re
import subprocess
from flask import Flask, abort, request
from markupsafe import escape

app = Flask(__name__)
HOST = re.compile(r"^[A-Za-z0-9.-]{1,253}$")


@app.get("/ping")
def ping():
    host = request.args.get("host", "127.0.0.1")
    if not HOST.fullmatch(host):
        abort(400, "invalid host")
    out = subprocess.run(["echo", "pinging", host], capture_output=True, text=True)  # list args, no shell
    return f"<pre>{escape(out.stdout)}</pre>"


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
