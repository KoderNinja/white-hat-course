"""Lab 1.2 — VULNERABLE link checker.

A mail filter decides whether a link is "safe" (points to acme.com).
It just checks whether the text "acme.com" appears anywhere in the URL.
"""
TRUSTED = "acme.com"


def is_trusted_link(url: str) -> bool:
    return TRUSTED in url  # BUG: substring check, not a real hostname check


if __name__ == "__main__":
    for u in ["https://sso.acme.com/login", "https://acme.com.evil.lab/login",
              "https://evil.lab/acme.com", "https://acme.com@evil.lab/"]:
        print(f"{'TRUSTED ' if is_trusted_link(u) else 'blocked '}  {u}")
