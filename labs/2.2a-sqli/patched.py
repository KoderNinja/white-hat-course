"""Lab 2.2a — PATCHED: parameterized queries + generic errors."""
import importlib.util, pathlib
from flask import Flask, request

_spec = importlib.util.spec_from_file_location("sqli_db", pathlib.Path(__file__).with_name("db.py"))
_db = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_db)

app = Flask(__name__)
db = _db.make_db()


@app.post("/login")
def login():
    u, p = request.form.get("username", ""), request.form.get("password", "")
    row = db.execute("SELECT username, role FROM users WHERE username = ? AND password = ?", (u, p)).fetchone()
    return (f"logged in as {row[0]} ({row[1]})", 200) if row else ("invalid login", 401)
    # (real apps also hash passwords — see lab 1.3)


@app.get("/products")
def products():
    cat = request.args.get("category", "tools")
    try:
        return {"results": db.execute("SELECT name, category FROM products WHERE category = ?", (cat,)).fetchall()}
    except Exception:
        return {"error": "something went wrong"}, 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
