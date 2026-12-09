"""Lab 1.5 — PATCHED login: HTTPS-only, HSTS, locked-down random session cookie."""
import secrets

from flask import Flask, make_response, redirect, request

app = Flask(__name__)
USERS = {"alex": "Summer2024!"}


@app.before_request
def force_https():
    if not request.is_secure:
        return redirect(request.url.replace("http://", "https://", 1), code=301)


@app.after_request
def hsts(resp):
    resp.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains"
    return resp


@app.post("/login")
def login():
    if USERS.get(request.form.get("user")) == request.form.get("pw"):
        resp = make_response("welcome")
        resp.set_cookie("session", secrets.token_urlsafe(32),
                        secure=True,      # never sent over plain http
                        httponly=True,    # JavaScript (XSS) can't read it
                        samesite="Lax")   # not sent on cross-site POSTs (CSRF)
        return resp
    return "bad credentials", 401


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, ssl_context="adhoc")  # pip install cryptography for adhoc TLS
