import time


def test_md5_db_falls_to_wordlist(lab):
    v, c = lab("vulnerable"), lab("crack")
    found = c.crack(v.USERS, v.verify)
    assert found == {"alex": "Summer2024!", "sam": "letmein", "jo": "letmein"}  # riley survives: long passphrase


def test_md5_leaks_password_reuse(lab):
    v = lab("vulnerable")
    assert v.USERS["sam"] == v.USERS["jo"]


def test_patched_salts_every_hash(lab):
    p = lab("patched")
    a, b = p.hash_password("letmein"), p.hash_password("letmein")
    assert a != b and p.verify("letmein", a) and not p.verify("nope", a)


def test_patched_makes_each_guess_expensive(lab):
    v, p = lab("vulnerable"), lab("patched")
    stored_md5, stored_scrypt = v.hash_password("x"), p.hash_password("x")
    t = time.perf_counter(); [v.verify("guess", stored_md5) for _ in range(20)]; fast = time.perf_counter() - t
    t = time.perf_counter(); [p.verify("guess", stored_scrypt) for _ in range(20)]; slow = time.perf_counter() - t
    assert slow > fast * 50  # real GPUs do billions of MD5s/sec; scrypt kills that
