import json


def test_naive_misses_the_attack(lab, here):
    alerts = lab("vulnerable").detect(json.load(open(here / "security_log.json")))
    assert alerts == [("failed login", "alex", "WS-010")]    # only the harmless typo


def test_better_detector_catches_chain(lab, here):
    alerts = lab("patched").detect(json.load(open(here / "security_log.json")))
    techs = {t for t, _ in alerts}
    assert {"T1021", "T1021.002", "T1569.002", "T1053.005", "anomaly"} <= techs
    assert not any("alex" in m for _, m in alerts)          # normal user isn't flagged
