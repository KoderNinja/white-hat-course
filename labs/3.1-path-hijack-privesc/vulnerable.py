"""Lab 3.1 — VULNERABLE "admin cleanup job". Imagine this runs as root from cron.

It calls `tar` by bare name, so it trusts whatever `tar` comes first on PATH.
We simulate it safely: the "job" runs as you, inside a temp folder, and the "evil" tar
only writes a marker file."""
import os, subprocess


def run_backup_job(workdir, env_path=None):
    env = dict(os.environ, PATH=env_path or os.environ["PATH"])  # BUG: inherits a PATH the user controls
    return subprocess.run("tar --version", shell=True, cwd=workdir, env=env,
                          capture_output=True, text=True)        # BUG: bare command name + shell
