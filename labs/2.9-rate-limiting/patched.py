"""Lab 2.9 — PATCHED: per-IP and per-account token buckets + 429 + Retry-After."""
import importlib.util, pathlib, secrets
from flask import Flask, request

_s = importlib.util.spec_from_file_location("rl_limiter", pathlib.Path(__file__).with_name("limiter.py"))
limiter = importlib.util.module_from_spec(_s); _s.loader.exec_module(limiter)

app = Flask(__name__)
PINS = {"alex": "0427"}
per_ip = limiter.TokenBucket(capacity=10, rate=10 / 60)       # 10 tries/min per IP
per_account = limiter.TokenBucket(capacity=5, rate=5 / 900)   # 5 tries/15 min per account


@app.post("/pin-login")
def pin_login():
    u, pin = request.form.get("user", ""), request.form.get("pin", "")
    ip = request.remote_addr
    for bucket, key in ((per_ip, ip), (per_account, u)):        # FIX: both limits
        if not bucket.allow(key):
            return "slow down", 429, {"Retry-After": str(bucket.retry_after(key))}
    ok = secrets.compare_digest(PINS.get(u, "\0"), pin)
    return ("ok", 200) if ok else ("wrong pin", 401)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
