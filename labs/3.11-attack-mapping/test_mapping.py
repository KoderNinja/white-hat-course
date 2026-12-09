import json


def test_every_step_maps(lab, here):
    m = lab("mapper")
    mapped = m.map_steps(json.load(open(here / "incident.json")))
    assert all(x["techniques"] for x in mapped)
    ids = [t[0] for x in mapped for t in x["techniques"]]
    assert ids[0] == "T1566.004" and "T1564.008" in ids and "T1567.002" in ids


def test_layer_shape(lab, here):
    m = lab("mapper")
    layer = m.navigator_layer(m.map_steps(json.load(open(here / "incident.json"))))
    assert layer["domain"] == "enterprise-attack" and len(layer["techniques"]) == 8
    assert {t["tactic"] for t in layer["techniques"]} >= {"initial-access", "persistence", "exfiltration", "impact"}
