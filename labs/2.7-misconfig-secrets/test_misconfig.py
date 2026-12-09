def test_dotenv_and_traces_leak_on_vulnerable(lab):
    c = lab("vulnerable").app.test_client()
    assert b"PAYMENT_API_KEY" in c.get("/config/.env").data
    assert b"API_TOKEN" in c.get("/app.py").data
    assert b"ZeroDivisionError" in c.get("/crash").data


def test_patched(lab):
    c = lab("patched").app.test_client()
    assert c.get("/config/.env").status_code == 404
    assert c.get("/app.py").status_code == 404
    r = c.get("/README.txt")
    assert r.status_code == 200 and r.headers["X-Content-Type-Options"] == "nosniff"
    crash = c.get("/crash")
    assert crash.status_code == 500 and b"ZeroDivisionError" not in crash.data


def test_scanner_finds_planted_secrets(lab, here):
    hits = lab("scan_secrets").scan(here / "sample-repo")
    names = {h["name"] for h in hits}
    assert {"DB_PASSWORD", "PAYMENT_API_KEY", "API_TOKEN"} <= names
    assert not any(h["file"] == "README.txt" for h in hits)
