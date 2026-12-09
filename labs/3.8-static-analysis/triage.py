"""Lab 3.8 — static triage: hashes, file type, strings, IOCs, decoded base64, suspicious APIs.
Never runs the sample. Usage: python triage.py sample.bin"""
import base64, binascii, hashlib, json, re, sys

SUSPICIOUS_APIS = {"VirtualAlloc", "CreateRemoteThread", "WriteProcessMemory", "SetWindowsHookEx", "GetAsyncKeyState"}


def strings(data, min_len=6):
    return [s.decode() for s in re.findall(rb"[\x20-\x7e]{%d,}" % min_len, data)]


def triage(data: bytes):
    s = strings(data)
    joined = "\n".join(s)
    decoded = []
    for blob in re.findall(r"[A-Za-z0-9+/]{20,}={0,2}", joined):
        try:
            text = base64.b64decode(blob, validate=True).decode()
            if text.isprintable():
                decoded.append(text)
        except (binascii.Error, UnicodeDecodeError):
            pass
    return {
        "sha256": hashlib.sha256(data).hexdigest(),
        "md5": hashlib.md5(data).hexdigest(),
        "type": "PE (Windows executable)" if data[:2] == b"MZ" else "unknown",
        "urls": re.findall(r"https?://[\w.-]+(?:/[\w./-]*)?", joined),
        "ips": re.findall(r"\b(?:\d{1,3}\.){3}\d{1,3}\b", joined),
        "persistence": [x for x in s if "CurrentVersion\\Run" in x],
        "suspicious_apis": sorted(SUSPICIOUS_APIS & set(re.findall(r"[A-Za-z]+", joined))),
        "decoded_base64": decoded,
    }


if __name__ == "__main__":
    print(json.dumps(triage(open(sys.argv[1] if len(sys.argv) > 1 else "sample.bin", "rb").read()), indent=2))
