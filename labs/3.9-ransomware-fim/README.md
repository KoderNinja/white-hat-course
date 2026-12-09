# Lab 3.9 — Ransomware detection (file integrity monitoring)

`simulate.py` is a **safe** stand-in: it only touches dummy files in a sandbox folder it made itself, and refuses any other folder. No encryption, no spreading.

1. `python simulate.py sandbox` (it pauses after making the folder)
2. In a second terminal: `python monitor.py baseline sandbox`, then press Enter in the first.
3. `python monitor.py check sandbox` → canary tripped, mass change, `.locked` extension, high entropy, ransom note.
4. Compare `vulnerable.py`: a "file count" check sees nothing wrong.
5. Practice recovery: restore `sandbox` from a `restic` snapshot (lesson 3.9).
6. `pytest -v`

**Takeaway:** canary files + mass-change + entropy alerts catch it early. Offline, versioned backups are what actually save you.
