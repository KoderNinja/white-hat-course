NOSQL = {"uid": "admin", "password": {"$ne": ""}}
REGEX = {"uid": {"$regex": "^adm"}, "password": {"$gt": ""}}
LDAP = {"uid": "admin)(|(uid=*", "password": "x)"}   # -> (&(uid=admin)(|(uid=*)(password=x)))
STAR = {"uid": "*", "password": "*"}


def test_nosql_operator_bypass_on_vulnerable(lab):
    c = lab("vulnerable").app.test_client()
    assert c.post("/api/login", json=NOSQL).get_json()["as"] == "admin"
    assert c.post("/api/login", json=REGEX).get_json()["as"] == "admin"


def test_ldap_bypass_on_vulnerable(lab):
    c = lab("vulnerable").app.test_client()
    assert c.post("/ldap/login", data=LDAP).status_code == 200
    assert c.post("/ldap/login", data=STAR).status_code == 200


def test_patched_blocks(lab):
    c = lab("patched").app.test_client()
    assert c.post("/api/login", json=NOSQL).status_code == 400
    assert c.post("/api/login", json=REGEX).status_code == 400
    assert c.post("/ldap/login", data=LDAP).status_code == 401
    assert c.post("/ldap/login", data=STAR).status_code == 401
    assert c.post("/api/login", json={"uid": "alex", "password": "Summer2024!"}).status_code == 200
    assert c.post("/ldap/login", data={"uid": "alex", "password": "Summer2024!"}).status_code == 200
