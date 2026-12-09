"""Lab 2.8 — VULNERABLE: URL preview with a string blocklist. 127.0.0.1 only.

`fetch` is swappable so the tests never touch the network."""
from urllib.request import urlopen
from flask import Flask, request

app = Flask(__name__)
BLOCKED = ["localhost", "127.0.0.1", "169.254.169.254"]


def is_allowed(url: str) -> bool:
    return not any(b in url for b in BLOCKED)   # BUG: string matching, many ways around it


def fetch(url):
    return urlopen(url, timeout=3).read(2000).decode(errors="ignore")


@app.get("/preview")
def preview():
    url = request.args.get("url", "")
    if not is_allowed(url):
        return {"error": "blocked"}, 400
    return {"preview": fetch(url)}


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
