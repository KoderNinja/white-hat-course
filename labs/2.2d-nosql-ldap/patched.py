"""Lab 2.2d — PATCHED: type-check NoSQL input, escape LDAP filter values (RFC 4515)."""
import importlib.util, pathlib
from flask import Flask, request

_s = importlib.util.spec_from_file_location("nosql_minidb_p", pathlib.Path(__file__).with_name("minidb.py"))
db = importlib.util.module_from_spec(_s); _s.loader.exec_module(db)
app = Flask(__name__)


def ldap_escape(value: str) -> str:
    out = []
    for ch in value:
        out.append("\\%02x" % ord(ch) if ch in "\\*()\x00" else ch)
    return "".join(out)


@app.post("/api/login")
def nosql_login():
    body = request.get_json(force=True)
    uid, pw = body.get("uid"), body.get("password")
    if not isinstance(uid, str) or not isinstance(pw, str):  # FIX: no operator objects allowed
        return {"ok": False, "error": "bad input"}, 400
    user = db.find_one({"uid": uid, "password": pw})
    return ({"ok": True, "as": user["uid"]}, 200) if user else ({"ok": False}, 401)


@app.post("/ldap/login")
def ldap_login():
    u, p = request.form.get("uid", ""), request.form.get("password", "")
    filt = f"(&(uid={ldap_escape(u)})(password={ldap_escape(p)}))"  # FIX
    hits = db.ldap_search(filt)
    return (f"welcome {hits[0]['uid']}", 200) if hits else ("denied", 401)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
