import getpass

import pytest

ATTACKS = ["127.0.0.1; whoami", "127.0.0.1 && whoami", "127.0.0.1 | whoami", "$(whoami)", "`whoami`"]


@pytest.mark.parametrize("payload", ATTACKS)
def test_injection_runs_whoami_on_vulnerable(lab, payload):
    r = lab("vulnerable").app.test_client().get("/ping", query_string={"host": payload})
    assert getpass.getuser().encode() in r.data


@pytest.mark.parametrize("payload", ATTACKS)
def test_patched_rejects(lab, payload):
    r = lab("patched").app.test_client().get("/ping", query_string={"host": payload})
    assert r.status_code == 400 and getpass.getuser().encode() not in r.data


def test_patched_still_works(lab):
    assert b"pinging example.lab" in lab("patched").app.test_client().get("/ping?host=example.lab").data
