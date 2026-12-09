"""Lab 1.3 — VULNERABLE password storage: fast, unsalted MD5."""
import hashlib


def hash_password(pw: str) -> str:
    return hashlib.md5(pw.encode()).hexdigest()  # BUG: fast + no salt


def verify(pw: str, stored: str) -> bool:
    return hash_password(pw) == stored


# what an attacker gets after a database leak
USERS = {
    "alex": hash_password("Summer2024!"),
    "sam": hash_password("letmein"),
    "jo": hash_password("letmein"),                       # same password -> SAME hash
    "riley": hash_password("correct-horse-battery-7-staple"),
}
