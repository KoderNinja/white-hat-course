def test_sniffer_reads_plain_http(lab):
    s = lab("sniff")
    assert s.extract_secrets(s.CAPTURE) == {"basic_auth": "alex:Summer2024!", "cookies": "session=sess-alex"}


def test_vulnerable_cookie_is_naked(lab):
    c = lab("vulnerable").app.test_client()
    r = c.post("/login", data={"user": "alex", "pw": "Summer2024!"})
    cookie = r.headers["Set-Cookie"]
    assert r.status_code == 200 and "Secure" not in cookie and "HttpOnly" not in cookie
    assert "sess-alex" in cookie  # predictable, too


def test_patched_refuses_plain_http(lab):
    r = lab("patched").app.test_client().post("/login", data={"user": "alex", "pw": "Summer2024!"})
    assert r.status_code == 301 and r.headers["Location"].startswith("https://")


def test_patched_cookie_is_locked_down(lab):
    c = lab("patched").app.test_client()
    r = c.post("/login", data={"user": "alex", "pw": "Summer2024!"}, base_url="https://localhost")
    cookie = r.headers["Set-Cookie"]
    assert all(x in cookie for x in ("Secure", "HttpOnly", "SameSite=Lax"))
    assert "Strict-Transport-Security" in r.headers and "sess-alex" not in cookie
