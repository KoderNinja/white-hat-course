import json


def test_vulnerable_flags(lab, here):
    c = lab("check_deps")
    adv = json.loads((here / "advisories.json").read_text())
    f = c.check_requirements((here / "vulnerable-requirements.txt").read_text(), adv)
    text = " | ".join(f"{s} {w} {m}" for s, w, m in f)
    assert "CRITICAL reqeusts looks like a typosquat of 'requests'" in text
    assert "LAB-ADV-2026-001" in text and "installs straight from a URL" in text
    assert "flask not pinned" in text
    pj = c.check_package_json(json.loads((here / "package.json").read_text()))
    assert any(w == "postinstall" for _, w, _ in pj)


def test_patched_requirements_clean(lab, here):
    c = lab("check_deps")
    adv = json.loads((here / "advisories.json").read_text())
    assert c.check_requirements((here / "patched-requirements.txt").read_text(), adv) == []
