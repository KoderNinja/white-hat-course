"""Lab 3.5 — VULNERABLE REST API: mass assignment, excessive data exposure, BOLA. 127.0.0.1 only."""
from flask import Flask, request

app = Flask(__name__)
TOKENS = {"tok-alex": 1, "tok-sam": 2}
USERS = {
    1: {"id": 1, "name": "alex", "email": "alex@lab.test", "role": "user", "password_hash": "scrypt$ab$cd", "credit": 0},
    2: {"id": 2, "name": "sam", "email": "sam@lab.test", "role": "user", "password_hash": "scrypt$ef$gh", "credit": 0},
}


def me():
    return TOKENS.get(request.headers.get("Authorization", "").removeprefix("Bearer "))


@app.get("/api/v1/users/<int:uid>")
def get_user(uid):
    if not me():
        return {"error": "auth"}, 401
    return USERS[uid]                       # BUG: any user's record (BOLA) + every field incl. hash


@app.put("/api/v1/users/<int:uid>")
def update_user(uid):
    if me() != uid:
        return {"error": "forbidden"}, 403
    USERS[uid].update(request.get_json())   # BUG: mass assignment, can set role/credit
    return USERS[uid]


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
