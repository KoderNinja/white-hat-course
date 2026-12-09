# Lab 3.6 — Wi-Fi password strength (WPA2-PSK)

1. `python crack_lab.py` → the lab network's family-name password falls in milliseconds.
2. Read `pmk()` in `wpa.py`: that's exactly how WPA2 derives the key. 4096 rounds slows guessing, but not enough for weak passwords.
3. Check your own password idea (locally, never paste it anywhere): `python -c "import wpa; print(wpa.strength('your idea'))"`
4. For the real capture workflow, only on **your own** router in the Kali VM with a USB adapter, follow lesson 3.6 (`hcxdumptool` / `hashcat -m 22000`).
5. `pytest -v`

**Takeaway:** 16+ random characters or a 4-5 word passphrase, WPA3 if your router supports it, and WPS off.
