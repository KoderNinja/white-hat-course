"""Tiny Mongo-style matcher + LDAP filter evaluator so the lab needs no database server."""
import re

USERS = [
    {"uid": "admin", "password": "Adm1n-only-n0body-guesses-this", "role": "admin"},
    {"uid": "alex", "password": "Summer2024!", "role": "user"},
]


def _match_value(doc_val, cond):
    if isinstance(cond, dict):  # operator object like {"$ne": ""}
        for op, arg in cond.items():
            if op == "$ne" and doc_val == arg: return False
            if op == "$gt" and not (doc_val is not None and str(doc_val) > str(arg)): return False
            if op == "$regex" and not re.search(arg, str(doc_val)): return False
            if op not in ("$ne", "$gt", "$regex"): return False
        return True
    return doc_val == cond


def find_one(query):
    """Like collection.find_one(query)."""
    for doc in USERS:
        if all(_match_value(doc.get(k), v) for k, v in query.items()):
            return doc
    return None


# ---- LDAP: evaluate filters like (&(uid=alex)(password=x)) ----
def _parse(s, i=0):
    assert s[i] == "("; i += 1
    if s[i] in "&|":
        op, i, kids = s[i], i + 1, []
        while s[i] == "(":
            node, i = _parse(s, i); kids.append(node)
        assert s[i] == ")"; return (op, kids), i + 1
    j = s.index(")", i)
    attr, _, val = s[i:j].partition("=")
    return ("=", attr, val), j + 1


def _eval(node, doc):
    if node[0] == "&": return all(_eval(k, doc) for k in node[1])
    if node[0] == "|": return any(_eval(k, doc) for k in node[1])
    _, attr, val = node
    pattern = "^" + ".*".join(re.escape(p) for p in val.split("*")) + "$"
    return attr in doc and re.match(pattern, str(doc[attr])) is not None


def ldap_search(filter_str):
    node, end = _parse(filter_str)  # like OpenLDAP, ignores trailing junk after the first filter
    return [d for d in USERS if _eval(node, d)]
