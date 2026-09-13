# Indian Government Document Verification RAG System

A complete production-style Multimodal RAG system for verifying whether a document appears to be an authentic Indian Government document.

## Architecture

1. **FastAPI**: REST API handling file uploads (`/verify`).
2. **Document Processing**: OCR via Tesseract, PDF parsing via PyMuPDF, DOCX parsing.
3. **RAG Database**: ChromaDB storing trusted government terminology and formats.
4. **Multimodal LLM**: Google Gemini 1.5 Pro analyzes text, image bytes, and retrieved RAG context.

## Prerequisites

- Python 3.11+
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) installed on your system.
  - Windows: `winget install -e --id UB-Mannheim.TesseractOCR` (Add to PATH)
- [Poppler](https://poppler.freedesktop.org/) (required for `pdf2image` if dealing with scanned PDFs).
  - Windows: Download binaries and add `bin` folder to PATH.

## Setup Instructions

1. **Clone/Navigate to directory**:
   ```bash
   cd indian-government-document-rag
   ```

2. **Create Virtual Environment**:
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   # source venv/bin/activate # Linux/Mac
   ```

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Variables**:
   Copy `.env.example` to `.env` and add your Gemini API Key.
   ```bash
   copy .env.example .env
   # Edit .env and set GEMINI_API_KEY
   ```

5. **Populate RAG Knowledge Base**:
   Run the ingestion script to create the local ChromaDB vector database with trusted reference data.
   ```bash
   python ingest.py
   ```

6. **Run the API**:
   ```bash
   uvicorn app.main:app --port 8001 --reload
   ```

7. **Access Swagger UI**:
   Open `http://localhost:8001/docs` in your browser.

## Testing

Run tests with `pytest`:
```bash
pytest tests/
```

## Disclaimer
This system provides a high-confidence classification based on visual, textual, and RAG-retrieved evidence. **It does not constitute legal authentication of the document.**
