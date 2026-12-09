def test_request_is_plain_text(lab):
    m = lab("http_basics")
    req = m.build_request("example.lab", "/x").decode()
    assert req.startswith("GET /x HTTP/1.1\r\n")
    assert "Host: example.lab" in req and req.endswith("\r\n\r\n")


def test_parse_response(lab):
    m = lab("http_basics")
    status, headers, body = m.parse_response(b"HTTP/1.1 404 Not Found\r\nServer: x\r\n\r\nnope")
    assert status == 404 and headers["server"] == "x" and body == b"nope"


def test_full_round_trip_on_localhost(lab):
    m = lab("http_basics")
    srv = m.start_local_server()
    try:
        status, headers, body = m.fetch("127.0.0.1", srv.server_address[1])
        assert status == 200 and b"hello" in body
    finally:
        srv.shutdown()


def test_dns_resolves_localhost(lab):
    m = lab("http_basics")
    assert any(ip in ("127.0.0.1", "::1") for ip in m.resolve("localhost"))
