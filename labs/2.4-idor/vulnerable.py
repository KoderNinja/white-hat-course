"""Lab 2.4 — VULNERABLE: IDOR. Any logged-in user can read/edit any invoice. 127.0.0.1 only."""
from flask import Flask, request

app = Flask(__name__)
TOKENS = {"tok-alex": "alex", "tok-sam": "sam"}           # pretend login tokens
INVOICES = {
    101: {"owner": "alex", "amount": 40, "address": "12 Oak St"},
    102: {"owner": "sam", "amount": 990, "address": "7 Pine Ave"},
}


def who():
    return TOKENS.get(request.headers.get("Authorization", "").removeprefix("Bearer "))


@app.get("/api/invoices/<int:inv_id>")
def get_invoice(inv_id):
    if not who():
        return {"error": "login"}, 401
    inv = INVOICES.get(inv_id)
    return (inv, 200) if inv else ({"error": "not found"}, 404)  # BUG: never checks owner


@app.patch("/api/invoices/<int:inv_id>")
def edit_invoice(inv_id):
    if not who():
        return {"error": "login"}, 401
    INVOICES[inv_id].update(request.get_json())  # BUG: no owner check, and accepts any field
    return INVOICES[inv_id]


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
