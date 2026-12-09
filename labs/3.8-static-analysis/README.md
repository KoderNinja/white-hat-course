# Lab 3.8 — Static malware triage

The sample is fake and harmless (text with a fake header), so you can practice on your Mac. Real samples only go in the isolated VM from lesson 3.8.

1. `python make_sample.py` → `sample.bin`
2. Look first: `file sample.bin`, `shasum -a 256 sample.bin`, `strings sample.bin`, `xxd sample.bin | head`
3. `python triage.py sample.bin` → URLs, IP, Run-key persistence, injection APIs, decoded PowerShell.
4. Look up the hash on VirusTotal (search only, don't upload private files).
5. `pytest -v`

**Takeaway:** you can learn a lot without running anything: hashes, strings, IOCs, and what APIs it wants.
