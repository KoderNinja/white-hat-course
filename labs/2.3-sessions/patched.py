"""Lab 2.3 — PATCHED: random IDs, rotate on login, expiry, cookie flags, cookie-only."""
import secrets, time
from flask import Flask, request, make_response

app = Flask(__name__)
USERS = {"alex": "Summer2024!", "admin": "Adm1n-only-n0body-guesses-this"}
SESSIONS = {}              # session_id -> (username, expires_at)
TTL = 15 * 60
now = time.time            # tests can swap this for a fake clock


def _set(resp, sid):
    resp.set_cookie("sid", sid, httponly=True, secure=True, samesite="Lax", max_age=TTL)


def current_user():
    sid = request.cookies.get("sid")      # FIX: cookie only, never the URL
    rec = SESSIONS.get(sid)
    if not rec or rec[1] < now():
        SESSIONS.pop(sid, None)
        return None
    return rec[0]


@app.get("/")
def home():
    return f"hi {current_user() or 'guest'}"


@app.post("/login")
def login():
    u, p = request.form.get("username"), request.form.get("password")
    if not secrets.compare_digest(USERS.get(u, "\0"), p or ""):
        return "invalid", 401
    SESSIONS.pop(request.cookies.get("sid"), None)   # FIX: throw away the old ID
    sid = secrets.token_urlsafe(32)                  # FIX: 256 bits of randomness
    SESSIONS[sid] = (u, now() + TTL)                 # FIX: expires
    resp = make_response(f"welcome {u}")
    _set(resp, sid)
    return resp


@app.post("/logout")
def logout():
    SESSIONS.pop(request.cookies.get("sid"), None)
    resp = make_response("bye")
    resp.delete_cookie("sid")
    return resp


@app.get("/me")
def me():
    who = current_user()
    return (f"you are {who}", 200) if who else ("log in first", 401)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
