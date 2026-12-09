"""Lab 3.1 — PATCHED job: absolute path, fixed safe PATH, no shell."""
import shutil, subprocess

SAFE_PATH = "/usr/bin:/bin:/usr/sbin:/sbin"
TAR = shutil.which("tar", path=SAFE_PATH) or "/usr/bin/tar"


def run_backup_job(workdir, env_path=None):
    # env_path is ignored on purpose: privileged jobs never inherit the caller's PATH
    return subprocess.run([TAR, "--version"], cwd=workdir, env={"PATH": SAFE_PATH},
                          capture_output=True, text=True)
