# Lab 2.2d — NoSQL & LDAP injection

No MongoDB or LDAP server needed: `minidb.py` mimics how they match queries.

1. `python vulnerable.py`, then:
   - `curl -H 'Content-Type: application/json' -d '{"uid":"admin","password":{"$ne":""}}' http://127.0.0.1:5000/api/login`
   - `curl -d 'uid=*&password=*' http://127.0.0.1:5000/ldap/login`
   - `curl --data-urlencode 'uid=admin)(|(uid=*' --data-urlencode 'password=x)' http://127.0.0.1:5000/ldap/login`
2. Print `filt` in `ldap_login()` and see how your input rewrote the filter.
3. `diff vulnerable.py patched.py`, then `pytest -v`.

**Takeaway:** check the *type* of input (a string, not an object) and escape LDAP special characters `* ( ) \ NUL`.
