"""Lab 2.2b — VULNERABLE: reflected + stored XSS. Binds to 127.0.0.1 only."""
from flask import Flask, request

app = Flask(__name__)
COMMENTS = []


@app.get("/search")
def search():
    q = request.args.get("q", "")
    return f"<h1>Results for: {q}</h1><p>0 products found.</p>"  # BUG: raw input in HTML


@app.post("/comments")
def add_comment():
    COMMENTS.append(request.form.get("text", ""))
    return "saved", 201


@app.get("/comments")
def comments():
    return "<h1>Comments</h1>" + "".join(f"<div class='c'>{c}</div>" for c in COMMENTS)  # BUG: stored


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
