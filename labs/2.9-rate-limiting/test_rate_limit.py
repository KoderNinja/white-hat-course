def brute(client, max_tries=10000):
    for n in range(max_tries):
        r = client.post("/pin-login", data={"user": "alex", "pin": f"{n:04d}"})
        if r.status_code != 401:
            return r.status_code, n + 1
    return None, max_tries


def test_bruteforce_succeeds_on_vulnerable(lab):
    code, tries = brute(lab("vulnerable").app.test_client())
    assert code == 200 and tries == 428


def test_patched_stops_after_five(lab):
    code, tries = brute(lab("patched").app.test_client())
    assert code == 429 and tries == 6


def test_per_ip_limit_also_catches_spraying(lab):
    p = lab("patched")
    p.PINS.update({f"user{i}": "9999" for i in range(20)})
    c = p.app.test_client()
    codes = [c.post("/pin-login", data={"user": f"user{i}", "pin": "0000"}).status_code for i in range(12)]
    assert codes[:10] == [401] * 10 and codes[10] == 429


def test_bucket_refills(lab):
    t = [0.0]
    b = lab("limiter").TokenBucket(capacity=2, rate=1.0, clock=lambda: t[0])
    assert b.allow("k") and b.allow("k") and not b.allow("k")
    t[0] = 1.0
    assert b.allow("k")
