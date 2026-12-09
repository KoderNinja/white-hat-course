# Lab 2.2c — Command injection

1. `python vulnerable.py`, then `curl "http://127.0.0.1:5000/ping?host=127.0.0.1;whoami"` — your username comes back.
   Try `;ls`, `&&id`, `$(pwd)`. Every one is a second command the app never meant to run.
2. Read `patched.py`: an allowlist regex **and** `subprocess.run([...])` with no shell. Either alone helps; both is defense in depth.
3. `pytest -v`

**Takeaway:** never pass user input to a shell. Use argument lists.
