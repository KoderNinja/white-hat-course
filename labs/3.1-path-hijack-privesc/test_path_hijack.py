import os, stat


def plant_fake_tar(tmp_path):
    evil_dir = tmp_path / "user-writable-bin"; evil_dir.mkdir()
    marker = tmp_path / "PWNED.txt"
    fake = evil_dir / "tar"
    fake.write_text(f"#!/bin/sh\necho 'fake tar ran' > '{marker}'\n")
    fake.chmod(fake.stat().st_mode | stat.S_IEXEC)
    return f"{evil_dir}:{os.environ['PATH']}", marker


def test_hijack_on_vulnerable(lab, tmp_path):
    path, marker = plant_fake_tar(tmp_path)
    lab("vulnerable").run_backup_job(tmp_path, env_path=path)
    assert marker.exists()


def test_patched_ignores_planted_binary(lab, tmp_path):
    path, marker = plant_fake_tar(tmp_path)
    r = lab("patched").run_backup_job(tmp_path, env_path=path)
    assert not marker.exists() and "tar" in (r.stdout + r.stderr).lower()


def test_audit_flags_writable_and_relative(lab, tmp_path):
    audit = lab("audit_path")
    hits = audit.risky_dirs(f".:{tmp_path}:/usr/bin")
    reasons = {d: why for _, d, why in hits}
    assert reasons["."].startswith("relative") and str(tmp_path) in reasons
    assert "/usr/bin" not in reasons or os.access("/usr/bin", os.W_OK)
