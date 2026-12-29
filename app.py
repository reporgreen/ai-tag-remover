import os, uuid
from pathlib import Path
from flask import Flask, render_template, request, jsonify, send_from_directory, abort
from werkzeug.utils import secure_filename
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent
UPLOAD_DIR = ROOT / "uploads"
OUTPUT_DIR = ROOT / "outputs"
UPLOAD_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 500 * 1024 * 1024
app.config["UPLOAD_FOLDER"] = str(UPLOAD_DIR)

IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}
VIDEO_EXT = {".mp4", ".mov", ".webm", ".m4v"}
ALLOWED = IMAGE_EXT | VIDEO_EXT

def public_file(path):
    return path.name

@app.route("/")
def home():
    return render_template("index.html")

@app.post("/api/upload")
def upload():
    f = request.files.get("file")
    if not f or not f.filename:
        return jsonify(error="Choose a file first."), 400
    original = secure_filename(f.filename)
    ext = Path(original).suffix.lower()
    if ext not in ALLOWED:
        return jsonify(error="Supported formats: JPG, PNG, WEBP, BMP, MP4, MOV and WEBM."), 415
    stored = f"{uuid.uuid4().hex}{ext}"
    target = UPLOAD_DIR / stored
    f.save(target)
    kind = "image" if ext in IMAGE_EXT else "video"
    return jsonify(
        id=stored, name=original, kind=kind,
        url=f"/media/{stored}",
        size=target.stat().st_size
    )

@app.get("/media/<path:filename>")
def media(filename):
    safe = secure_filename(filename)
    path = UPLOAD_DIR / safe
    if not path.is_file():
        abort(404)
    return send_from_directory(UPLOAD_DIR, safe, as_attachment=False)

@app.post("/api/process-image")
def process_image():
    data = request.get_json(silent=True) or {}
    filename = secure_filename(data.get("id", ""))
    source = UPLOAD_DIR / filename
    if not source.is_file() or source.suffix.lower() not in IMAGE_EXT:
        return jsonify(error="Image not found."), 404
    try:
        brightness = max(0.2, min(2.0, float(data.get("brightness", 1))))
        contrast = max(0.2, min(2.0, float(data.get("contrast", 1))))
        image = Image.open(source).convert("RGB")
        image = ImageEnhance.Brightness(image).enhance(brightness)
        image = ImageEnhance.Contrast(image).enhance(contrast)
        output_name = f"{uuid.uuid4().hex}.jpg"
        output_path = OUTPUT_DIR / output_name
        image.save(output_path, "JPEG", quality=95, optimize=True)
        return jsonify(url=f"/download/{output_name}", name=f"edited-{source.stem}.jpg")
    except Exception:
        return jsonify(error="Could not process this image. Please try another file."), 400

@app.post("/api/export-original")
def export_original():
    data = request.get_json(silent=True) or {}
    filename = secure_filename(data.get("id", ""))
    source = UPLOAD_DIR / filename
    if not source.is_file():
        return jsonify(error="Media not found."), 404
    return jsonify(url=f"/download-original/{filename}", name=source.name)

@app.get("/download/<path:filename>")
def download_output(filename):
    safe = secure_filename(filename)
    if not (OUTPUT_DIR / safe).is_file():
        abort(404)
    return send_from_directory(OUTPUT_DIR, safe, as_attachment=True)

@app.get("/download-original/<path:filename>")
def download_original(filename):
    safe = secure_filename(filename)
    if not (UPLOAD_DIR / safe).is_file():
        abort(404)
    return send_from_directory(UPLOAD_DIR, safe, as_attachment=True)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)