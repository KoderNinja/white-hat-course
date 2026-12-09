def test_triage_extracts_iocs(lab, tmp_path):
    path = lab("make_sample").write(tmp_path / "sample.bin")
    r = lab("triage").triage(path.read_bytes())
    assert r["type"].startswith("PE")
    assert r["urls"] == ["http://update-check.evil.lab/gate.php"]
    assert r["ips"] == ["203.0.113.66"]
    assert r["persistence"] and "CreateRemoteThread" in r["suspicious_apis"]
    assert any("IEX" in d for d in r["decoded_base64"])
    assert len(r["sha256"]) == 64


def test_clean_file_has_no_iocs(lab):
    r = lab("triage").triage(b"just a normal text file about cats and dogs")
    assert r["type"] == "unknown" and not (r["urls"] or r["ips"] or r["suspicious_apis"] or r["decoded_base64"])
