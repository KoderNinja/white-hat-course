import shutil, subprocess
import pytest

CC = shutil.which("cc") or shutil.which("clang") or shutil.which("gcc")
pytestmark = pytest.mark.skipif(not CC, reason="needs a C compiler (xcode-select --install)")


def build(here, tmp_path, name, *flags):
    out = tmp_path / name
    subprocess.run([CC, *flags, "-o", str(out), str(here / f"{name}.c")], check=True)
    return out


def test_overflow_flips_admin_on_vulnerable(here, tmp_path):
    exe = build(here, tmp_path, "vulnerable", "-O0", "-fno-stack-protector", "-w")
    ok = subprocess.run([exe, "alex"], capture_output=True, text=True)
    assert "is_admin=0" in ok.stdout and "ADMIN" not in ok.stdout
    boom = subprocess.run([exe, "A" * 20], capture_output=True, text=True)
    assert "ADMIN ACCESS GRANTED" in boom.stdout          # 'AAAA' = 0x41414141 landed in is_admin


def test_patched_rejects_long_input(here, tmp_path):
    exe = build(here, tmp_path, "patched", "-O2", "-Wall", "-fstack-protector-strong")
    boom = subprocess.run([exe, "A" * 20], capture_output=True, text=True)
    assert boom.returncode == 1 and "ADMIN" not in boom.stdout
    assert "is_admin=0" in subprocess.run([exe, "alex"], capture_output=True, text=True).stdout
