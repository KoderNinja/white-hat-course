def test_path_exists_before(lab, here):
    ap = lab("attack_paths")
    d = ap.load(here / "domain.json")
    path = ap.shortest_path(d, "intern.sam")
    assert [r for _, r, _ in path] == ["MemberOf", "AdminTo", "HasSession", "MemberOf", "AdminTo", "HasSession", "MemberOf"]
    assert ap.kerberoast_risks(d) == ["svc.backup"]
    assert ap.shortest_path(d, "alex") is None


def test_no_path_after_remediation(lab, here):
    ap, fix = lab("attack_paths"), lab("remediate")
    d = fix.apply(ap.load(here / "domain.json"))
    assert ap.shortest_path(d, "intern.sam") is None
    assert ap.kerberoast_risks(d) == []
