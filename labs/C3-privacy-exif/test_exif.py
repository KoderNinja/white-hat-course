def test_demo_photo_leaks_location(lab, tmp_path):
    t = lab("exif_tool")
    info = t.show(t.make_demo(tmp_path / "demo.jpg"))
    assert info["gps"] == (40.74843, -73.98566) and info["camera"] == "LabPhone LP-15"


def test_strip_removes_everything(lab, tmp_path):
    t = lab("exif_tool")
    src = t.make_demo(tmp_path / "demo.jpg")
    info = t.show(t.strip(src, tmp_path / "clean.jpg"))
    assert info == {"camera": None, "taken": None}
