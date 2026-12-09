import json


def test_vulnerable_config_flagged(lab, here):
    f = lab("audit").audit(json.load(open(here / "vulnerable_policy.json")))
    msgs = " | ".join(m for _, _, m in f)
    for expected in ["Action: *", "PassRole", "anyone on the internet", "IMDSv1", "no default encryption"]:
        assert expected in msgs
    assert f[0][0] == "CRITICAL"


def test_patched_config_clean(lab, here):
    assert lab("audit").audit(json.load(open(here / "patched_policy.json"))) == []
