import pytest

TRICKS = [
    "https://acme.com.evil.lab/login",   # trusted name used as a SUBDOMAIN of the attacker
    "https://evil.lab/acme.com",          # trusted name in the PATH
    "https://acme.com@evil.lab/",         # trusted name as fake "username"
    "http://acme.com/login",              # downgraded to plain http
]


@pytest.mark.parametrize("url", TRICKS[:3])
def test_vulnerable_is_fooled(lab, url):
    assert lab("vulnerable").is_trusted_link(url) is True


@pytest.mark.parametrize("url", TRICKS)
def test_patched_blocks_tricks(lab, url):
    assert lab("patched").is_trusted_link(url) is False


@pytest.mark.parametrize("mod", ["vulnerable", "patched"])
def test_real_links_still_work(lab, mod):
    assert lab(mod).is_trusted_link("https://sso.acme.com/login")


def test_lookalike_domains(lab):
    p = lab("patched")
    assert p.looks_like("acrne.com") and p.looks_like("acme-it-helpdesk.com") and p.looks_like("acme.co")
    assert not p.looks_like("mail.acme.com") and not p.looks_like("github.com")


def test_scores_the_shinyhunters_style_lure(lab):
    flags = lab("patched").score_email(
        "it-support@acme-it-helpdesk.com",
        "[Action required within 2 hours] MFA re-verification",
        "Please sign in and enter the 6-digit code from your authenticator.",
        ["https://acme-sso-verify.com/login"],
    )
    assert len(flags) == 4
