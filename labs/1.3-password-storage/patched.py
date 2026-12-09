"""Lab 1.3 — PATCHED password storage: salted, deliberately slow scrypt (stdlib)."""
import hashlib
import hmac
import os

N, R, P = 2**14, 8, 1  # cost: ~16 MB RAM + real CPU per guess


def hash_password(pw: str) -> str:
    salt = os.urandom(16)  # unique per user -> identical passwords look different
    h = hashlib.scrypt(pw.encode(), salt=salt, n=N, r=R, p=P)
    return f"scrypt${salt.hex()}${h.hex()}"


def verify(pw: str, stored: str) -> bool:
    _, salt, h = stored.split("$")
    test = hashlib.scrypt(pw.encode(), salt=bytes.fromhex(salt), n=N, r=R, p=P)
    return hmac.compare_digest(test.hex(), h)  # constant-time compare
