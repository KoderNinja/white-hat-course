"""Lab 3.6 — crack the lab network's PMK with the wordlist. Usage: python crack_lab.py"""
import importlib.util, pathlib, time

here = pathlib.Path(__file__).parent
spec = importlib.util.spec_from_file_location("wpa", here / "wpa.py")
wpa = importlib.util.module_from_spec(spec); spec.loader.exec_module(wpa)

SSID = "EE-Lab-Home"
LAB_PMK = wpa.pmk("smithfamily1", SSID)  # pretend this came from your own captured handshake

if __name__ == "__main__":
    words = (here / "wordlist.txt").read_text().split()
    t = time.time()
    found, tries = wpa.dictionary_attack(LAB_PMK, SSID, words)
    print(f"{'FOUND ' + found if found else 'not found'} after {tries} guesses in {time.time() - t:.2f}s")
    for p in ["smithfamily1", "Correct-Horse-Battery-Staple-42", "q7#Vt9!mZ2@pL4$wX8"]:
        print(p, wpa.strength(p))
