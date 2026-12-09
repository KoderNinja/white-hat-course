"""Lab 2.2c — VULNERABLE: user input inside a shell command. Binds to 127.0.0.1 only.

To keep the lab instant and offline, the "ping tool" shells out to `echo`
instead of `ping`. The injection works exactly the same way.
"""
import subprocess
from flask import Flask, request

app = Flask(__name__)


@app.get("/ping")
def ping():
    host = request.args.get("host", "127.0.0.1")
    out = subprocess.run(f"echo pinging {host}", shell=True, capture_output=True, text=True)  # BUG
    return f"<pre>{out.stdout}</pre>"


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
