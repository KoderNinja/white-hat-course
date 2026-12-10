#!/usr/bin/env bash
# Ethical Edge — one-shot setup for Apple Silicon Macs (M1/M2/M3/M4).
# Installs every tool, Python dependency, and wordlist the course uses,
# clones the repo, and runs the 106-test lab suite to prove it all works.
#
# Everything here targets your OWN machine and the course's local labs
# (127.0.0.1) or the one explicitly-legal practice host, scanme.nmap.org.
# Nothing in this script attacks anyone else.
#
# Usage:
#   chmod +x setup-macos.sh && ./setup-macos.sh
set -euo pipefail

say() { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }

# ---------------------------------------------------------------------------
# 1. Xcode command-line tools (gives you git + a C compiler for the
#    buffer-overflow lab 3.2). Pops a GUI installer the first time.
# ---------------------------------------------------------------------------
say "Xcode command-line tools (git + C compiler)"
xcode-select -p >/dev/null 2>&1 || xcode-select --install || true

# ---------------------------------------------------------------------------
# 2. Homebrew (Apple Silicon installs to /opt/homebrew)
# ---------------------------------------------------------------------------
say "Homebrew"
if ! command -v brew >/dev/null 2>&1; then
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  eval "$(/opt/homebrew/bin/brew shellenv)"
fi
eval "$(/opt/homebrew/bin/brew shellenv)"

# ---------------------------------------------------------------------------
# 3. Course tools (used across the Payload Playbook + lessons)
# ---------------------------------------------------------------------------
say "Command-line tools"
brew install \
  python@3.12 git \
  nmap ffuf gobuster \
  netcat \
  hashcat john-jumbo \
  hey \
  restic gitleaks pre-commit

# ---------------------------------------------------------------------------
# 4. Wordlists — hashcat/ffuf/gobuster do NOT ship with these.
#    Grab rockyou.txt + a dir list from SecLists (the standard repo).
# ---------------------------------------------------------------------------
say "Wordlists (rockyou + SecLists)"
WL="$HOME/wordlists"
mkdir -p "$WL"
if [ ! -f "$WL/rockyou.txt" ]; then
  curl -fsSL -o "$WL/rockyou.txt" \
    https://raw.githubusercontent.com/zacheller/rockyou/master/rockyou.txt \
    || curl -fsSL https://github.com/danielmiessler/SecLists/raw/master/Passwords/Leaked-Databases/rockyou.txt.tar.gz \
       | tar -xz -C "$WL"
fi
if [ ! -f "$WL/common.txt" ]; then
  curl -fsSL -o "$WL/common.txt" \
    https://raw.githubusercontent.com/danielmiessler/SecLists/master/Discovery/Web-Content/common.txt
fi
echo "Wordlists in $WL  (point -w at these, e.g. -w $WL/rockyou.txt)"

# ---------------------------------------------------------------------------
# 5. The course repo + Python lab dependencies in an isolated venv
#    (a venv sidesteps Homebrew Python's "externally-managed" pip error)
# ---------------------------------------------------------------------------
say "Course repo + lab dependencies"
SRC="$HOME/white-hat-course"
if [ ! -d "$SRC/.git" ]; then
  git clone https://github.com/koderninja/white-hat-course "$SRC"
fi
cd "$SRC"

python3 -m venv .venv
# shellcheck disable=SC1091
source .venv/bin/activate
pip install --quiet --upgrade pip
pip install --quiet -r labs/requirements.txt bcrypt   # flask, pytest, pillow + bcrypt

# ---------------------------------------------------------------------------
# 6. Prove it works — run the full lab suite
# ---------------------------------------------------------------------------
say "Running the lab test suite (expect 106 passed)"
( cd labs && python -m pytest -q )

say "Done."
cat <<EOF

Everything's installed. To work on the labs later:

    cd "$SRC" && source .venv/bin/activate
    cd labs && python -m pytest -q        # run all 106 tests
    python -m pytest 2.2a-sqli/ -q         # run just one lab

Wordlists live in: $WL
Payload reference:  $SRC/PAYLOADS.md

Reminder: fire payloads only at 127.0.0.1, your own lab VMs, or
scanme.nmap.org (the one host explicitly licensed for scan practice).
EOF
