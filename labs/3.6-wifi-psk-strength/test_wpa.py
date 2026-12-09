def test_pmk_matches_known_vector(lab):
    # IEEE 802.11i test vector: passphrase "password", SSID "IEEE"
    assert lab("wpa").pmk("password", "IEEE").hex().startswith("f42c6fc52df0ebef9ebb4b90b38a5f90")


def test_weak_passphrase_falls_to_wordlist(lab, here):
    wpa = lab("wpa")
    target = wpa.pmk("smithfamily1", "EE-Lab-Home")
    found, _ = wpa.dictionary_attack(target, "EE-Lab-Home", (here / "wordlist.txt").read_text().split())
    assert found == "smithfamily1"


def test_strong_passphrase_survives(lab, here):
    wpa = lab("wpa")
    target = wpa.pmk("Correct-Horse-Battery-Staple-42", "EE-Lab-Home")
    assert wpa.dictionary_attack(target, "EE-Lab-Home", (here / "wordlist.txt").read_text().split())[0] is None
    assert wpa.strength("smithfamily1")["verdict"] == "WEAK"
    assert wpa.strength("Correct-Horse-Battery-Staple-42")["verdict"] == "STRONG"
