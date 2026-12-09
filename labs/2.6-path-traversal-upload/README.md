# Lab 2.6 — Path traversal & file upload

1. `python vulnerable.py`
2. `curl 'http://127.0.0.1:5000/download?file=welcome.txt'`, then `curl 'http://127.0.0.1:5000/download?file=../secret.txt'` → flag.
3. Upload an HTML file pretending to be anything: `echo '<h1>hi</h1>' > x.html && curl -F 'file=@x.html' http://127.0.0.1:5000/upload`
4. Against `patched.py` both fail; a real PNG gets saved under a random name.
5. `pytest -v`

**Takeaway:** resolve the final path and confirm it's still inside the folder. For uploads: check the content, cap the size, and choose the filename yourself.
