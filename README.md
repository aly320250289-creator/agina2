# AI Document Analyzer

A client-side web application that analyzes architectural and engineering documents using AI-powered OCR — entirely in your browser with **zero API keys** and **no backend server**.

## Features

- **100% Client-Side Processing** - No data leaves your device
- **Zero API Keys Required** - Uses Tesseract.js and PDF.js
- **Granular Data Extraction** - Every item is listed independently (no deduplication)
- **Visual Proof** - Full page thumbnails + cropped bounding box snippets
- **Engineering-Focused** - Detects dimensions, areas, volumes, loads, pressure, material specs, rebar details, elevations, drawing references
- **Export to JSON** - Download all extracted data
- **Live Progress Tracking** - Real-time progress bars during OCR

## Tech Stack

- React 18 + Vite
- Tesseract.js (OCR engine compiled to WebAssembly)
- PDF.js (PDF rendering)
- Lucide React (icons)

## Quick Start

```bash
npm install
npm run dev
```

## Deployment

1. Update `vite.config.js` - replace `ai-document-analyzer` with your actual repo name
2. Update `package.json` `homepage` field with your actual GitHub Pages URL
3. Push to GitHub
4. Go to **Settings → Pages → Source** and select **GitHub Actions**
5. The workflow in `.github/workflows/deploy.yml` will auto-deploy on push

## Privacy

All document processing happens locally in your browser. No files are uploaded to any server.
