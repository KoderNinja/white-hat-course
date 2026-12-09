import json


def test_router(lab, here):
    a = lab("home_audit")
    assert len(a.audit_router(json.load(open(here / "router_config.json")))) == 7
    assert a.audit_router(json.load(open(here / "router_config_fixed.json"))) == []


def test_mac_parsing(lab, here):
    a = lab("home_audit")
    todo = a.parse_mac(a.read_saved(here / "sample_mac_outputs.txt"))
    assert todo == ["Turn on the macOS firewall", "Turn on FileVault disk encryption", "Install pending macOS updates"]
    good = {"socketfilterfw --getglobalstate": "Firewall is enabled. (State = 1)",
            "fdesetup status": "FileVault is On.", "spctl --status": "assessments enabled",
            "softwareupdate -l": "No new software available."}
    assert a.parse_mac(good) == []
