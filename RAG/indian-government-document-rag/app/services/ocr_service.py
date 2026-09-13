import pytesseract
from PIL import Image
import cv2
import numpy as np
from app.core.config import settings

def extract_text_from_image(image_path: str) -> dict:
    """
    Extracts text from an image using Tesseract OCR.
    Attempts basic preprocessing for better results.
    """
    if settings.TESSERACT_CMD:
        pytesseract.pytesseract.tesseract_cmd = settings.TESSERACT_CMD
    try:
        # Read image using OpenCV
        img = cv2.imread(image_path)
        if img is None:
            # Fallback to PIL
            pil_img = Image.open(image_path)
            img = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

        # Convert to grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Apply thresholding
        # Using OTSU thresholding as a generic approach
        _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

        # Extract text (lang eng+hin if available, otherwise just eng)
        # Note: 'hin' requires Hindi traineddata for tesseract.
        try:
            text = pytesseract.image_to_string(thresh, lang='eng+hin')
        except pytesseract.TesseractError:
            text = pytesseract.image_to_string(thresh, lang='eng')

        # Get confidence (optional, more complex, just returning basic for now)
        data = pytesseract.image_to_data(thresh, output_type=pytesseract.Output.DICT)
        confidences = [int(conf) for conf in data['conf'] if str(conf).isdigit() and int(conf) >= 0]
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0.0

        return {
            "text": text.strip(),
            "confidence": avg_confidence / 100.0, # normalized 0-1
            "language": "eng/hin" 
        }
    except Exception as e:
        print(f"OCR Error: {e}")
        return {
            "text": "",
            "confidence": 0.0,
            "language": "unknown",
            "error": str(e)
        }
