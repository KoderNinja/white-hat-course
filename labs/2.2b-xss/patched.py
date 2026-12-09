"""Lab 2.2b — PATCHED: output encoding + Content-Security-Policy."""
from flask import Flask, request
from markupsafe import escape

app = Flask(__name__)
COMMENTS = []


@app.after_request
def csp(resp):
    # Second layer: even if something slips through, inline scripts won't run.
    resp.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; object-src 'none'"
    resp.headers["X-Content-Type-Options"] = "nosniff"
    return resp


@app.get("/search")
def search():
    q = request.args.get("q", "")
    return f"<h1>Results for: {escape(q)}</h1><p>0 products found.</p>"


@app.post("/comments")
def add_comment():
    COMMENTS.append(request.form.get("text", ""))
    return "saved", 201


@app.get("/comments")
def comments():
    return "<h1>Comments</h1>" + "".join(f"<div class='c'>{escape(c)}</div>" for c in COMMENTS)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
