import io
from PIL import Image


def png_bytes():
    b = io.BytesIO(); Image.new("RGB", (2, 2), "red").save(b, "PNG"); return b.getvalue()


def test_traversal_on_vulnerable(lab):
    c = lab("vulnerable").app.test_client()
    assert b"LAB-FLAG" in c.get("/download", query_string={"file": "../secret.txt"}).data


def test_upload_anything_on_vulnerable(lab, tmp_path):
    v = lab("vulnerable"); v.UPLOADS = tmp_path / "up"
    r = v.app.test_client().post("/upload", data={"file": (io.BytesIO(b"<script>alert(1)</script>"), "page.html")})
    assert r.get_json()["saved"].endswith("page.html")


def test_patched(lab, tmp_path):
    p = lab("patched"); p.UPLOADS = tmp_path / "up"
    c = p.app.test_client()
    for evil in ["../secret.txt", "../../etc/passwd", "/etc/passwd", "..%2fsecret.txt"]:
        assert c.get("/download", query_string={"file": evil}).status_code == 404
    assert b"Welcome" in c.get("/download").data
    bad = c.post("/upload", data={"file": (io.BytesIO(b"<script>x</script>"), "cat.png")})
    assert bad.status_code == 400
    good = c.post("/upload", data={"file": (io.BytesIO(png_bytes()), "../../evil.html")})
    name = good.get_json()["saved"]
    assert name.endswith(".png") and "/" not in name and (p.UPLOADS / name).exists()
