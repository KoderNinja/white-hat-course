# Lab 2.2e — Server-side template injection (Jinja2)

1. `python vulnerable.py`, then open:
   - `http://127.0.0.1:5000/greet?name={{7*7}}` → shows **49** (the server ran your math)
   - `http://127.0.0.1:5000/greet?name={{config.SECRET_KEY}}` → leaks the signing key
2. Same URLs against `python patched.py` just echo your text back.
3. `diff vulnerable.py patched.py`, then `pytest -v`.

**Takeaway:** templates are code. Never build them from user input; pass input in as a variable.
