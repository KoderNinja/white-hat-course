"""Lab 2.9 — VULNERABLE: 4-digit PIN login with no rate limit. 127.0.0.1 only."""
from flask import Flask, request

app = Flask(__name__)
PINS = {"alex": "0427"}


@app.post("/pin-login")
def pin_login():
    u, pin = request.form.get("user"), request.form.get("pin")
    return ("ok", 200) if PINS.get(u) == pin else ("wrong pin", 401)   # BUG: unlimited guesses


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
