"""Lab 2.8 — PATCHED: parse, resolve, and block private/loopback/link-local addresses."""
import ipaddress, socket
from urllib.parse import urlsplit
from urllib.request import urlopen
from flask import Flask, request

app = Flask(__name__)


def resolve(host):  # swappable in tests
    return [ai[4][0] for ai in socket.getaddrinfo(host, None)]


def is_allowed(url: str) -> bool:
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.hostname or parts.username:
        return False
    try:
        addrs = resolve(parts.hostname)
    except (socket.gaierror, UnicodeError):
        return False
    for a in addrs:                                  # FIX: judge the IP it really goes to
        ip = ipaddress.ip_address(a.split("%")[0])
        if getattr(ip, "ipv4_mapped", None):
            ip = ip.ipv4_mapped
        if not ip.is_global:                         # loopback, private, link-local, reserved...
            return False
    return True


def fetch(url):
    # Real apps also: disable redirects (or re-check each hop) and connect to the IP you checked.
    return urlopen(url, timeout=3).read(2000).decode(errors="ignore")


@app.get("/preview")
def preview():
    url = request.args.get("url", "")
    if not is_allowed(url):
        return {"error": "blocked"}, 400
    return {"preview": fetch(url)}


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
