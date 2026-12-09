"""Lab 2.6 — PATCHED: resolve + contain paths; uploads get a random name and must be real images."""
import io, pathlib, secrets
from flask import Flask, request
from PIL import Image

app = Flask(__name__)
BASE = pathlib.Path(__file__).with_name("files").resolve()
UPLOADS = pathlib.Path(__file__).with_name("uploads").resolve()
ALLOWED = {"PNG": ".png", "JPEG": ".jpg", "GIF": ".gif"}
MAX_BYTES = 2 * 1024 * 1024


def safe_path(base: pathlib.Path, name: str):
    p = (base / name).resolve()
    return p if p.is_relative_to(base) and p.is_file() else None   # FIX: must stay inside base


@app.get("/download")
def download():
    p = safe_path(BASE, request.args.get("file", "welcome.txt"))
    return (p.read_text(), 200) if p else ("not found", 404)


@app.post("/upload")
def upload():
    data = request.files["file"].read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        return {"error": "too big"}, 413
    try:
        img = Image.open(io.BytesIO(data)); img.verify()            # FIX: check real content
        ext = ALLOWED[img.format]
    except Exception:
        return {"error": "images only"}, 400
    UPLOADS.mkdir(exist_ok=True)
    dest = UPLOADS / (secrets.token_hex(16) + ext)                   # FIX: we pick the name
    dest.write_bytes(data)
    return {"saved": dest.name}


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
