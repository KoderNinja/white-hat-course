"""Lab 1.5 — what a sniffer (Wireshark/tcpdump) sees in a plain-HTTP packet.

CAPTURE is a request YOU would capture from your own lab traffic. Over HTTPS
the same bytes would be encrypted gibberish.
"""
import base64
import re

CAPTURE = (
    b"POST /login HTTP/1.1\r\n"
    b"Host: 127.0.0.1:5000\r\n"
    b"Authorization: Basic " + base64.b64encode(b"alex:Summer2024!") + b"\r\n"
    b"Cookie: session=sess-alex\r\n"
    b"\r\n"
)


def extract_secrets(raw: bytes) -> dict:
    out = {}
    if m := re.search(rb"Authorization: Basic (\S+)", raw):
        out["basic_auth"] = base64.b64decode(m.group(1)).decode()   # base64 is NOT encryption
    if m := re.search(rb"Cookie: (.+?)\r\n", raw):
        out["cookies"] = m.group(1).decode()
    return out


if __name__ == "__main__":
    print(extract_secrets(CAPTURE))
