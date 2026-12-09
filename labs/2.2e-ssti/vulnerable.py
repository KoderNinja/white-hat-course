"""Lab 2.2e — VULNERABLE: user input becomes part of the Jinja2 template. 127.0.0.1 only."""
from flask import Flask, request, render_template_string

app = Flask(__name__)
app.config["SECRET_KEY"] = "lab-secret-signing-key-do-not-leak"


@app.get("/greet")
def greet():
    name = request.args.get("name", "friend")
    template = f"<h1>Hello {name}!</h1>"  # BUG: input is glued into the template source
    return render_template_string(template)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
