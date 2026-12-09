"""Lab 2.5 — VULNERABLE: state change with cookie auth and no CSRF token. 127.0.0.1 only."""
from flask import Flask, request, make_response

app = Flask(__name__)
BALANCES = {"alex": 500, "mallory": 0}
SESSIONS = {"s-alex": "alex"}


@app.get("/login-as-alex")
def demo_login():
    resp = make_response("logged in as alex (demo)")
    resp.set_cookie("sid", "s-alex")  # BUG: no SameSite
    return resp


@app.post("/transfer")
def transfer():
    user = SESSIONS.get(request.cookies.get("sid"))
    if not user:
        return "login", 401
    to, amt = request.form["to"], int(request.form["amount"])
    BALANCES[user] -= amt; BALANCES[to] += amt   # BUG: trusts any request that carries the cookie
    return f"sent {amt} to {to}. balances: {BALANCES}"


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
