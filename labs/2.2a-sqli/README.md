# Lab 2.2a — SQL injection

1. `python vulnerable.py`, then:
   - `curl -d "username=admin' --&password=x" http://127.0.0.1:5000/login`
   - `curl "http://127.0.0.1:5000/products?category=x'%20UNION%20SELECT%20username,password%20FROM%20users%20--"`
   - Try it in Burp Suite: intercept the login and edit the body.
2. Print the `q` variable inside `login()` to see the SQL your input created.
3. Diff the fix: `diff vulnerable.py patched.py` (or open both side by side in VS Code).
4. `pytest -v`

**Takeaway:** keep data and code separate — always use `?` placeholders.
