"""Lab 1.3 — dictionary attack against YOUR OWN leaked lab database."""
import pathlib
import time

WORDS = (pathlib.Path(__file__).parent / "wordlist.txt").read_text().split()


def crack(users: dict, verify) -> dict:
    found = {}
    for user, stored in users.items():
        for w in WORDS:
            if verify(w, stored):
                found[user] = w
                break
    return found


if __name__ == "__main__":
    import importlib.util, sys
    for name in ("vulnerable", "patched"):
        spec = importlib.util.spec_from_file_location(name, pathlib.Path(__file__).parent / f"{name}.py")
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        users = m.USERS if hasattr(m, "USERS") else {u: m.hash_password(p) for u, p in
                 {"alex": "Summer2024!", "sam": "letmein", "jo": "letmein"}.items()}
        t = time.perf_counter(); res = crack(users, m.verify)
        print(f"{name:10} cracked {res} in {time.perf_counter() - t:.2f}s")
