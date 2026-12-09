BYPASS = {"username": "admin' --", "password": "anything"}
UNION = "x' UNION SELECT username, password FROM users --"


def test_login_bypass_on_vulnerable(lab):
    r = lab("vulnerable").app.test_client().post("/login", data=BYPASS)
    assert r.status_code == 200 and b"admin (admin)" in r.data


def test_union_dumps_passwords_on_vulnerable(lab):
    r = lab("vulnerable").app.test_client().get("/products", query_string={"category": UNION})
    assert ["admin", "Adm1n-only-n0body-guesses-this"] in r.get_json()["results"]


def test_errors_leak_sql_on_vulnerable(lab):
    r = lab("vulnerable").app.test_client().get("/products", query_string={"category": "'"})
    assert "syntax" in r.get_json()["error"].lower() or "unrecognized" in r.get_json()["error"].lower()


def test_patched_blocks_everything(lab):
    c = lab("patched").app.test_client()
    assert c.post("/login", data=BYPASS).status_code == 401
    assert c.get("/products", query_string={"category": UNION}).get_json()["results"] == []
    assert c.post("/login", data={"username": "alex", "password": "Summer2024!"}).status_code == 200
