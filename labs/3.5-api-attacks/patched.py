"""Lab 3.5 — PATCHED: object-level checks, input allowlist, output schema."""
from flask import Flask, request

app = Flask(__name__)
TOKENS = {"tok-alex": 1, "tok-sam": 2}
USERS = {
    1: {"id": 1, "name": "alex", "email": "alex@lab.test", "role": "user", "password_hash": "scrypt$ab$cd", "credit": 0},
    2: {"id": 2, "name": "sam", "email": "sam@lab.test", "role": "user", "password_hash": "scrypt$ef$gh", "credit": 0},
}
WRITABLE = {"name": str, "email": str}             # FIX: what a client may change, and its type
PUBLIC_FIELDS = ("id", "name", "email", "role")     # FIX: what a client may see


def me():
    return TOKENS.get(request.headers.get("Authorization", "").removeprefix("Bearer "))


def view(u):
    return {k: u[k] for k in PUBLIC_FIELDS}


@app.get("/api/v1/users/<int:uid>")
def get_user(uid):
    if me() != uid:                                 # FIX: object-level authorization
        return {"error": "not found"}, 404
    return view(USERS[uid])


@app.put("/api/v1/users/<int:uid>")
def update_user(uid):
    if me() != uid:
        return {"error": "not found"}, 404
    body = request.get_json()
    unknown = set(body) - set(WRITABLE)
    if unknown:
        return {"error": f"not allowed: {sorted(unknown)}"}, 400
    if not all(isinstance(body[k], WRITABLE[k]) for k in body):
        return {"error": "bad types"}, 400
    USERS[uid].update(body)
    return view(USERS[uid])


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
