import fitz  # PyMuPDF
from pdf2image import convert_from_path
import os
from .ocr_service import extract_text_from_image

def extract_text_from_pdf(pdf_path: str) -> dict:
    """
    Extracts text from PDF.
    Attempts direct text extraction first. If it seems to be a scanned PDF (little text),
    falls back to rendering pages to images and OCRing them.
    """
    text = ""
    is_scanned = False
    pages_data = []

    try:
        # Open PDF
        doc = fitz.open(pdf_path)
        
        # Try text extraction
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            page_text = page.get_text()
            if page_text:
                text += page_text + "\n"
                pages_data.append({"page": page_num + 1, "text": page_text.strip()})

        # If very little text is extracted, it might be a scanned PDF
        if len(text.strip()) < 50 and len(doc) > 0:
            is_scanned = True
            text = ""
            pages_data = []
            
            # Convert PDF pages to images
            # Requires poppler installed on system
            try:
                images = convert_from_path(pdf_path)
                for i, img in enumerate(images):
                    # Save temp image
                    temp_img_path = f"{pdf_path}_page_{i}.png"
                    img.save(temp_img_path, 'PNG')
                    
                    # OCR the image
                    ocr_result = extract_text_from_image(temp_img_path)
                    if ocr_result["text"]:
                        text += ocr_result["text"] + "\n"
                        pages_data.append({"page": i + 1, "text": ocr_result["text"].strip()})
                    
                    # Cleanup temp image
                    if os.path.exists(temp_img_path):
                        os.remove(temp_img_path)
            except Exception as e:
                print(f"pdf2image fallback failed: {e}")

        return {
            "text": text.strip(),
            "pages_data": pages_data,
            "is_scanned": is_scanned
        }

    except Exception as e:
        print(f"PDF extraction error: {e}")
        return {
            "text": "",
            "pages_data": [],
            "error": str(e)
        }
