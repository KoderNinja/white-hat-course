"""Lab 2.4 — PATCHED: every lookup is scoped to the logged-in user."""
from flask import Flask, request

app = Flask(__name__)
TOKENS = {"tok-alex": "alex", "tok-sam": "sam"}
INVOICES = {
    101: {"owner": "alex", "amount": 40, "address": "12 Oak St"},
    102: {"owner": "sam", "amount": 990, "address": "7 Pine Ave"},
}
EDITABLE = {"address"}


def who():
    return TOKENS.get(request.headers.get("Authorization", "").removeprefix("Bearer "))


def owned(inv_id, user):
    inv = INVOICES.get(inv_id)
    return inv if inv and inv["owner"] == user else None  # FIX: ownership check


@app.get("/api/invoices/<int:inv_id>")
def get_invoice(inv_id):
    user = who()
    if not user:
        return {"error": "login"}, 401
    inv = owned(inv_id, user)
    return (inv, 200) if inv else ({"error": "not found"}, 404)  # same answer as "doesn't exist"


@app.patch("/api/invoices/<int:inv_id>")
def edit_invoice(inv_id):
    user = who()
    inv = owned(inv_id, user) if user else None
    if not inv:
        return {"error": "not found"}, 404
    changes = {k: v for k, v in request.get_json().items() if k in EDITABLE}  # FIX: allowlist
    inv.update(changes)
    return inv


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
