"""Lab 3.8 — writes a HARMLESS fake 'malware' sample to analyze. It's a text blob with a
fake PE header and suspicious-looking strings. Nothing in it can run."""
import base64, pathlib

SAMPLE = (b"MZ\x90\x00" + b"\x00" * 60 + b"This program cannot be run in DOS mode.\r\n"
          + b"\x00\x00kernel32.dll\x00VirtualAlloc\x00CreateRemoteThread\x00WriteProcessMemory\x00"
          + b"http://update-check.evil.lab/gate.php\x00"
          + b"Software\\Microsoft\\Windows\\CurrentVersion\\Run\x00"
          + b"203.0.113.66\x00"
          + base64.b64encode(b"powershell -nop -w hidden IEX(fake.lab.download)") + b"\x00"
          + b"EE-LAB-FAKE-MALWARE\x00")


def write(path="sample.bin"):
    pathlib.Path(path).write_bytes(SAMPLE)
    return path


if __name__ == "__main__":
    print("wrote", write())
