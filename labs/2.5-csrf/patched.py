"""Lab 2.5 — PATCHED: per-session CSRF token + SameSite cookie + Origin check."""
import secrets
from flask import Flask, request, make_response

app = Flask(__name__)
BALANCES = {"alex": 500, "mallory": 0}
SESSIONS = {"s-alex": "alex"}
CSRF = {}                      # sid -> token
ALLOWED_ORIGINS = {"http://127.0.0.1:5000", "http://localhost:5000"}


@app.get("/login-as-alex")
def demo_login():
    resp = make_response("logged in as alex (demo)")
    resp.set_cookie("sid", "s-alex", httponly=True, samesite="Lax")  # FIX 1
    return resp


@app.get("/transfer-form")
def form():
    sid = request.cookies.get("sid")
    if sid not in SESSIONS:
        return "login", 401
    tok = CSRF.setdefault(sid, secrets.token_urlsafe(32))
    return (f'<form method=post action=/transfer><input type=hidden name=csrf value="{tok}">'
            '<input name=to><input name=amount><button>Send</button></form>')


@app.post("/transfer")
def transfer():
    sid = request.cookies.get("sid")
    user = SESSIONS.get(sid)
    if not user:
        return "login", 401
    origin = request.headers.get("Origin")
    if origin and origin not in ALLOWED_ORIGINS:                       # FIX 3
        return "bad origin", 403
    if not secrets.compare_digest(CSRF.get(sid, "\0"), request.form.get("csrf", "")):  # FIX 2
        return "missing or wrong CSRF token", 403
    to, amt = request.form["to"], int(request.form["amount"])
    BALANCES[user] -= amt; BALANCES[to] += amt
    return f"sent {amt} to {to}"


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
