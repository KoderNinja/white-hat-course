FORGED = {"to": "mallory", "amount": "100"}
EVIL = {"Origin": "http://localhost:8000"}


def test_forged_post_works_on_vulnerable(lab):
    v = lab("vulnerable")
    c = v.app.test_client()
    c.get("/login-as-alex")
    assert c.post("/transfer", data=FORGED, headers=EVIL).status_code == 200
    assert v.BALANCES["mallory"] == 100


def test_patched_needs_token(lab):
    p = lab("patched")
    c = p.app.test_client()
    assert "SameSite=Lax" in c.get("/login-as-alex").headers["Set-Cookie"]
    assert c.post("/transfer", data=FORGED, headers=EVIL).status_code == 403
    assert c.post("/transfer", data=FORGED).status_code == 403          # no token, no origin
    html = c.get("/transfer-form").data.decode()
    tok = html.split('value="')[1].split('"')[0]
    assert c.post("/transfer", data={**FORGED, "csrf": tok}, headers=EVIL).status_code == 403
    assert c.post("/transfer", data={**FORGED, "csrf": tok}).status_code == 200
    assert p.BALANCES["mallory"] == 100
