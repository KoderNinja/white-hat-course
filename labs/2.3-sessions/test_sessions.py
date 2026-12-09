ALEX = {"username": "alex", "password": "Summer2024!"}


def test_ids_are_guessable_on_vulnerable(lab):
    v = lab("vulnerable")
    c = v.app.test_client()
    c.post("/login", data=ALEX)
    victim_sid = c.get_cookie("sid").value
    attacker = v.app.test_client()
    # attacker just tries nearby numbers
    for guess in range(int(victim_sid) - 5, int(victim_sid) + 5):
        attacker.set_cookie("sid", str(guess))
        if attacker.get("/me").status_code == 200:
            break
    assert attacker.get("/me").data == b"you are alex"


def test_session_fixation_on_vulnerable(lab):
    v = lab("vulnerable")
    v.SESSIONS["planted-by-attacker"] = None
    victim = v.app.test_client()
    victim.post("/login?sid=planted-by-attacker", data=ALEX)   # victim clicked a link with ?sid=
    attacker = v.app.test_client()
    attacker.set_cookie("sid", "planted-by-attacker")
    assert attacker.get("/me").data == b"you are alex"


def test_patched_rotates_randomizes_and_expires(lab):
    p = lab("patched")
    c = p.app.test_client()
    c.set_cookie("sid", "planted-by-attacker")
    r = c.post("/login", data=ALEX)
    cookie = r.headers["Set-Cookie"]
    assert "HttpOnly" in cookie and "Secure" in cookie and "SameSite=Lax" in cookie
    sid = cookie.split("sid=")[1].split(";")[0]
    assert sid != "planted-by-attacker" and len(sid) >= 40
    attacker = p.app.test_client()
    attacker.set_cookie("sid", "planted-by-attacker")
    assert attacker.get("/me").status_code == 401
    good = p.app.test_client(); good.set_cookie("sid", sid)
    assert good.get("/me").status_code == 200
    real_now = p.now
    p.now = lambda: real_now() + 3600       # an hour later...
    assert good.get("/me").status_code == 401
