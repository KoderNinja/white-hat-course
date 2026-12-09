# Lab 3.2 — Buffer overflow (C)

Needs a compiler: `xcode-select --install` (once).

1. `cc -O0 -fno-stack-protector -o vulnerable vulnerable.c`
2. `./vulnerable alex` → `is_admin=0`
3. `./vulnerable AAAAAAAAAAAAAAAAAAAA` (20 A's) → the extra bytes spill into `is_admin` → **ADMIN ACCESS GRANTED**. Try 16, 17, 20 A's and watch the number change (`0x41` = 'A').
4. Look at memory: `lldb ./vulnerable -- AAAAAAAAAAAAAAAAAAAA`, `b main`, `r`, `n` a few times, `p a`, `memory read &a`.
5. `cc -O2 -Wall -fstack-protector-strong -o patched patched.c && ./patched AAAAAAAAAAAAAAAAAAAA` → rejected.
6. `pytest -v`

**Takeaway:** never copy without a length. Prefer `snprintf`/`strlcpy`, compiler hardening flags, or a memory-safe language.
