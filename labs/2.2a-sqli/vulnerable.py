"""Lab 2.2a — VULNERABLE: SQL built with string formatting. Binds to 127.0.0.1 only."""
import importlib.util, pathlib
from flask import Flask, request

_spec = importlib.util.spec_from_file_location("sqli_db", pathlib.Path(__file__).with_name("db.py"))
_db = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_db)

app = Flask(__name__)
db = _db.make_db()


@app.post("/login")
def login():
    u, p = request.form.get("username", ""), request.form.get("password", "")
    q = f"SELECT username, role FROM users WHERE username = '{u}' AND password = '{p}'"  # BUG
    row = db.execute(q).fetchone()
    return (f"logged in as {row[0]} ({row[1]})", 200) if row else ("invalid login", 401)


@app.get("/products")
def products():
    cat = request.args.get("category", "tools")
    q = f"SELECT name, category FROM products WHERE category = '{cat}'"  # BUG
    try:
        return {"results": db.execute(q).fetchall()}
    except Exception as e:
        return {"error": str(e)}, 500  # BUG #2: leaks SQL errors to the attacker


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
