"""Lab 3.6 — how WPA2-Personal turns your Wi-Fi password into a key, and why weak ones fall.

PMK = PBKDF2-HMAC-SHA1(passphrase, SSID, 4096 iterations, 32 bytes). That's the real formula.
An attacker who captures a handshake can test guesses offline; this lab skips the capture and
just gives you the PMK of a lab network so you can see the guessing part."""
import hashlib, math, re, string


def pmk(passphrase: str, ssid: str) -> bytes:
    return hashlib.pbkdf2_hmac("sha1", passphrase.encode(), ssid.encode(), 4096, 32)


def dictionary_attack(target_pmk: bytes, ssid: str, words):
    for i, w in enumerate(words, 1):
        if 8 <= len(w) <= 63 and pmk(w, ssid) == target_pmk:
            return w, i
    return None, len(words)


def strength(passphrase: str, guesses_per_sec=1_000_000):
    """Rough brute-force estimate. A GPU rig does ~1M WPA2 guesses/sec."""
    pool = 0
    for chars in (string.ascii_lowercase, string.ascii_uppercase, string.digits, string.punctuation):
        if any(c in chars for c in passphrase):
            pool += len(chars)
    bits = len(passphrase) * math.log2(pool or 1)
    years = 2 ** bits / guesses_per_sec / 3600 / 24 / 365
    common = passphrase.lower() in {"password", "password1", "12345678", "qwertyuiop", "iloveyou"}
    word_plus_digits = re.fullmatch(r"[a-z]+\d{0,4}", passphrase) is not None  # first thing crackers try
    verdict = "WEAK" if common or word_plus_digits or len(passphrase) < 12 or bits < 60 else ("OK" if bits < 90 else "STRONG")
    return {"bits": round(bits), "years_to_brute_force": years, "verdict": verdict}
