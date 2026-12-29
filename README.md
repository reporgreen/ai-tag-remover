# Forma Studio — AI Media Studio starter

A polished Flask media workspace with image upload, image preview, brightness/contrast adjustments, high-quality JPEG export, video preview, and original-video download.

## Run locally

1. Install Python 3.10 or newer.
2. Open a terminal in this project folder.
3. Create and activate a virtual environment (recommended).
4. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

5. Start the app:

   ```bash
   python app.py
   ```

6. Open http://127.0.0.1:5000

## Included functionality

- Drag-and-drop and browse-to-upload.
- Image formats: JPG, JPEG, PNG, WEBP, BMP.
- Video formats: MP4, MOV, WEBM, M4V.
- Image brightness and contrast preview and export.
- Image exports use full pixel dimensions and JPEG quality 95.
- Video preview in the browser and download of the unchanged uploaded file.
- Upload size limit: 500 MB.

## Project structure

```text
ai_media_studio/
├── app.py
├── requirements.txt
├── README.md
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── app.js
├── uploads/       # created automatically
└── outputs/       # created automatically
```

## Notes

This starter does not remove watermarks, provenance labels, or authenticity metadata. Use media you own or have permission to edit. For production deployment, add authentication, CSRF protection, rate limiting, secure object storage, background processing, and automatic file-retention cleanup. Do not run Flask's development server with debug mode enabled in production.

Project have completed