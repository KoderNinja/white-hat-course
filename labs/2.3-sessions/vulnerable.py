"""Lab 2.3 — VULNERABLE sessions: guessable IDs, fixation, no expiry. 127.0.0.1 only."""
import itertools
from flask import Flask, request, make_response

app = Flask(__name__)
USERS = {"alex": "Summer2024!", "admin": "Adm1n-only-n0body-guesses-this"}
SESSIONS = {}              # session_id -> username
_counter = itertools.count(1000)


@app.get("/")
def home():
    sid = request.cookies.get("sid") or request.args.get("sid")  # BUG: accepts sid from URL
    resp = make_response(f"hi {SESSIONS.get(sid, 'guest')}")
    if not sid:
        sid = str(next(_counter))  # BUG: sequential = guessable
        SESSIONS[sid] = None
        resp.set_cookie("sid", sid)  # BUG: no HttpOnly/Secure/SameSite
    return resp


@app.post("/login")
def login():
    u, p = request.form.get("username"), request.form.get("password")
    sid = request.cookies.get("sid") or request.args.get("sid")
    if USERS.get(u) != p:
        return "invalid", 401
    if not sid:
        sid = str(next(_counter))
    SESSIONS[sid] = u  # BUG: keeps the pre-login ID (session fixation)
    resp = make_response(f"welcome {u}")
    resp.set_cookie("sid", sid)
    return resp


@app.get("/me")
def me():
    who = SESSIONS.get(request.cookies.get("sid"))
    return (f"you are {who}", 200) if who else ("log in first", 401)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
