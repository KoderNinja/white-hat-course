ALEX = {"Authorization": "Bearer tok-alex"}


def test_alex_reads_and_edits_sams_invoice_on_vulnerable(lab):
    c = lab("vulnerable").app.test_client()
    assert c.get("/api/invoices/102", headers=ALEX).get_json()["address"] == "7 Pine Ave"
    r = c.patch("/api/invoices/102", headers=ALEX, json={"amount": 0, "owner": "alex"})
    assert r.get_json()["owner"] == "alex"


def test_enumeration_on_vulnerable(lab):
    c = lab("vulnerable").app.test_client()
    found = [i for i in range(95, 110) if c.get(f"/api/invoices/{i}", headers=ALEX).status_code == 200]
    assert found == [101, 102]


def test_patched_scopes_to_owner(lab):
    c = lab("patched").app.test_client()
    assert c.get("/api/invoices/102", headers=ALEX).status_code == 404
    assert c.patch("/api/invoices/102", headers=ALEX, json={"amount": 0}).status_code == 404
    r = c.patch("/api/invoices/101", headers=ALEX, json={"address": "1 New Rd", "amount": 0, "owner": "sam"})
    assert r.get_json() == {"owner": "alex", "amount": 40, "address": "1 New Rd"}
