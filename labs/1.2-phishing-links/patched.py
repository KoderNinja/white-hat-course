"""Lab 1.2 — PATCHED link checker + phishing red-flag scorer."""
import re
from urllib.parse import urlsplit

TRUSTED = "acme.com"
URGENCY = re.compile(r"\b(urgent|immediately|within \d+ hours?|suspend(ed)?|final notice|action required)\b", re.I)
WANTS_CODE = re.compile(r"\b(6-digit|one-time|mfa|verification) code\b|\bauthenticator\b", re.I)


def edit_distance(a: str, b: str) -> int:
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def is_trusted_link(url: str) -> bool:
    parts = urlsplit(url)
    if parts.scheme != "https":
        return False
    if parts.username or parts.password:          # https://acme.com@evil.lab/
        return False
    host = (parts.hostname or "").lower().rstrip(".")
    if host.startswith("xn--") or ".xn--" in host:  # punycode look-alikes
        return False
    return host == TRUSTED or host.endswith("." + TRUSTED)  # the REAL hostname


def looks_like(domain: str, trusted: str = TRUSTED) -> bool:
    """acrne.com, acme-sso.com, acme.co -> suspicious cousins of the real domain."""
    domain = domain.lower()
    if domain == trusted or domain.endswith("." + trusted):
        return False
    base = trusted.split(".")[0]
    return edit_distance(domain, trusted) <= 2 or base in domain


def score_email(sender: str, subject: str, body: str, links: list[str]) -> list[str]:
    flags = []
    sender_domain = sender.rsplit("@", 1)[-1]
    if looks_like(sender_domain):
        flags.append(f"look-alike sender domain: {sender_domain}")
    if URGENCY.search(subject + " " + body):
        flags.append("manufactured urgency")
    if WANTS_CODE.search(body):
        flags.append("asks for an MFA / one-time code")
    for link in links:
        if not is_trusted_link(link):
            flags.append(f"untrusted link: {link}")
    return flags


if __name__ == "__main__":
    print(score_email(
        "it-support@acme-it-helpdesk.com",
        "[Action required within 2 hours] MFA re-verification",
        "Sign in and enter the 6-digit code from your authenticator.",
        ["https://acme-sso-verify.com/login"],
    ))
