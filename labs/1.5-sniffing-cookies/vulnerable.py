"""Lab 1.5 — VULNERABLE login: plain HTTP, sniffable cookie. Binds to 127.0.0.1 only."""
from flask import Flask, make_response, request

app = Flask(__name__)
USERS = {"alex": "Summer2024!"}


@app.post("/login")
def login():
    if USERS.get(request.form.get("user")) == request.form.get("pw"):
        resp = make_response("welcome")
        resp.set_cookie("session", "sess-" + request.form["user"])  # BUG: no Secure / HttpOnly / SameSite
        return resp
    return "bad credentials", 401


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
