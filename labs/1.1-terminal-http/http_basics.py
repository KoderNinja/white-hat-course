"""Lab 1.1 — What actually happens when you load a page.

Starts a tiny web server on 127.0.0.1, then talks to it the hard way:
DNS lookup -> TCP connect -> raw HTTP text -> parse the reply.
Run:  python http_basics.py
"""
import http.server
import socket
import threading


def resolve(host):
    """DNS step: turn a name into IP addresses (like `dig` / `nslookup`)."""
    return sorted({info[4][0] for info in socket.getaddrinfo(host, None)})


def build_request(host, path="/"):
    """An HTTP request is just text. This is exactly what your browser sends."""
    return (
        f"GET {path} HTTP/1.1\r\n"
        f"Host: {host}\r\n"
        "User-Agent: ethical-edge-lab/1.0\r\n"
        "Connection: close\r\n"
        "\r\n"
    ).encode()


def parse_response(raw: bytes):
    """Split a raw HTTP response into (status_code, headers_dict, body)."""
    head, _, body = raw.partition(b"\r\n\r\n")
    lines = head.decode("iso-8859-1").split("\r\n")
    status = int(lines[0].split()[1])
    headers = {}
    for line in lines[1:]:
        k, _, v = line.partition(":")
        headers[k.strip().lower()] = v.strip()
    return status, headers, body


def fetch(host, port, path="/"):
    """TCP connect + send raw HTTP + read everything back."""
    with socket.create_connection((host, port), timeout=5) as s:
        s.sendall(build_request(host, path))
        chunks = []
        while data := s.recv(4096):
            chunks.append(data)
    return parse_response(b"".join(chunks))


class Hello(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        body = b"<h1>hello from your own server</h1>"
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):  # keep output clean
        pass


def start_local_server():
    srv = http.server.HTTPServer(("127.0.0.1", 0), Hello)  # port 0 = pick a free one
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


if __name__ == "__main__":
    print("1) DNS:   localhost ->", resolve("localhost"))
    srv = start_local_server()
    port = srv.server_address[1]
    print(f"2) TCP:   connecting to 127.0.0.1:{port}")
    print("3) HTTP:  sending ->")
    print(build_request("127.0.0.1", "/").decode().replace("\r\n", "\n   "))
    status, headers, body = fetch("127.0.0.1", port)
    print(f"4) Reply: {status}  content-type={headers.get('content-type')}")
    print("   body:", body.decode())
    print(f"\nNow try it yourself in another terminal while this sleeps:\n  curl -v http://127.0.0.1:{port}/")
    input("Press Enter to stop the server...")
