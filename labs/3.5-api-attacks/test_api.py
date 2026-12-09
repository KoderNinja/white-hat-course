ALEX = {"Authorization": "Bearer tok-alex"}


def test_vulnerable(lab):
    c = lab("vulnerable").app.test_client()
    sam = c.get("/api/v1/users/2", headers=ALEX).get_json()
    assert sam["password_hash"] and sam["email"] == "sam@lab.test"            # BOLA + data exposure
    me = c.put("/api/v1/users/1", headers=ALEX, json={"role": "admin", "credit": 9999}).get_json()
    assert me["role"] == "admin" and me["credit"] == 9999                       # mass assignment


def test_patched(lab):
    c = lab("patched").app.test_client()
    assert c.get("/api/v1/users/2", headers=ALEX).status_code == 404
    mine = c.get("/api/v1/users/1", headers=ALEX).get_json()
    assert "password_hash" not in mine
    assert c.put("/api/v1/users/1", headers=ALEX, json={"role": "admin"}).status_code == 400
    ok = c.put("/api/v1/users/1", headers=ALEX, json={"name": "Alex R"}).get_json()
    assert ok == {"id": 1, "name": "Alex R", "email": "alex@lab.test", "role": "user"}
