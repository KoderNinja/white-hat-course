import json


def load_events(here):
    return json.loads((here / "identity_log.json").read_text())


def test_naive_detector_misses_everything(lab, here):
    assert lab("vulnerable").detect(load_events(here)) == []


def test_patched_catches_the_full_chain(lab, here):
    kinds = {k for u, k, _ in lab("patched").detect(load_events(here)) if u == "jlee"}
    assert kinds == {"impossible_travel", "mfa_added_after_helpdesk_reset",
                     "rule_hides_security_emails", "bulk_download"}


def test_normal_user_is_quiet(lab, here):
    assert not [a for a in lab("patched").detect(load_events(here)) if a[0] == "mpatel"]
