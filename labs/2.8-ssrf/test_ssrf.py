import socket

BYPASSES = [
    "http://2130706433/admin",          # 127.0.0.1 as one decimal number
    "http://0x7f000001/admin",          # hex
    "http://127.1/admin",               # short form
    "http://[::1]/admin",               # IPv6 loopback
    "http://[::ffff:7f00:1]/admin",      # IPv4-mapped IPv6
    "http://cloud-meta.attacker.test/latest/meta-data/",  # attacker DNS name -> metadata IP
    "http://LOCALHOST/admin",           # case
]
FAKE_DNS = {"cloud-meta.attacker.test": ["169.254.169.254"], "example.com": ["93.184.215.14"],
            "rebind.lab": ["93.184.215.14", "10.0.0.5"]}


def fake_resolve(host):
    if host in FAKE_DNS:
        return FAKE_DNS[host]
    return [ai[4][0] for ai in socket.getaddrinfo(host, None)]  # IP literals resolve offline


def test_blocklist_is_bypassed_on_vulnerable(lab):
    v = lab("vulnerable")
    assert all(v.is_allowed(u) for u in BYPASSES)
    v.fetch = lambda url: "INTERNAL ADMIN PANEL"
    r = v.app.test_client().get("/preview", query_string={"url": BYPASSES[0]})
    assert r.get_json()["preview"] == "INTERNAL ADMIN PANEL"


def test_patched_blocks_all_bypasses(lab):
    p = lab("patched"); p.resolve = fake_resolve
    for u in BYPASSES + ["http://rebind.lab/", "file:///etc/passwd", "gopher://127.0.0.1/",
                         "http://user@example.com/"]:
        assert not p.is_allowed(u), u
    assert p.is_allowed("https://example.com/page")
