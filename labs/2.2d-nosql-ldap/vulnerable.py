"""Lab 2.2d — VULNERABLE: NoSQL + LDAP injection. Binds to 127.0.0.1 only."""
import importlib.util, pathlib
from flask import Flask, request

_s = importlib.util.spec_from_file_location("nosql_minidb", pathlib.Path(__file__).with_name("minidb.py"))
db = importlib.util.module_from_spec(_s); _s.loader.exec_module(db)
app = Flask(__name__)


@app.post("/api/login")
def nosql_login():
    body = request.get_json(force=True)
    # BUG: whatever JSON the client sends goes straight into the query.
    user = db.find_one({"uid": body.get("uid"), "password": body.get("password")})
    return ({"ok": True, "as": user["uid"]}, 200) if user else ({"ok": False}, 401)


@app.post("/ldap/login")
def ldap_login():
    u, p = request.form.get("uid", ""), request.form.get("password", "")
    filt = f"(&(uid={u})(password={p}))"  # BUG: string-built filter
    hits = db.ldap_search(filt)
    return (f"welcome {hits[0]['uid']}", 200) if hits else ("denied", 401)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
