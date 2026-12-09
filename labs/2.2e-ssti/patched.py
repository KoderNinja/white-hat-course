"""Lab 2.2e — PATCHED: fixed template, input passed as data (auto-escaped)."""
from flask import Flask, request, render_template_string

app = Flask(__name__)
app.config["SECRET_KEY"] = "lab-secret-signing-key-do-not-leak"

TEMPLATE = "<h1>Hello {{ name }}!</h1>"  # FIX: template never changes


@app.get("/greet")
def greet():
    return render_template_string(TEMPLATE, name=request.args.get("name", "friend"))


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
