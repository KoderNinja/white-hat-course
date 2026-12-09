# Ethical Edge — Code Labs

Real, runnable code for every lesson. Each lab is a tiny, self-contained folder:

| File | What it is |
|---|---|
| `vulnerable.py` | The broken version. Read it, run it, break it. |
| `patched.py` | The fixed version. Diff it against `vulnerable.py` to see the fix. |
| `test_*.py` | Automated proof: the attack **works** on vulnerable and **fails** on patched. |
| `README.md` | What to try, step by step. |

Defense-led labs (DDoS, ransomware, malware, threat intel…) ship a **detector or audit tool** plus sample data instead of anything offensive.

> ⚠️ **Everything here runs on your own machine only.** Web labs bind to `127.0.0.1`, and the tests talk to the apps in-process — no network port is even opened. Never point any of this at a system you don't own or have written permission to test.

## Setup (Mac, Apple Silicon — one time)

```bash
git clone https://github.com/KoderNinja/white-hat-course.git
cd white-hat-course/labs
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run

```bash
pytest -v                          # every lab, every proof
pytest -v 2.2a-sqli                # just one lab
python 2.2a-sqli/vulnerable.py     # run a web lab, then open http://127.0.0.1:5000
code 2.2a-sqli                     # open it in VS Code
```

A passing test suite means: every exploit lands on the vulnerable code, and every patch holds. Your job in each lab is to **break it by hand first**, then read the patch and understand *why* it works.

The 3.2 buffer-overflow lab compiles a small C program and needs Xcode's command line tools (`xcode-select --install`).
