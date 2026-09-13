import re

def clean_text(text: str) -> str:
    """
    Basic text cleaning to improve embedding quality.
    """
    if not text:
        return ""
    # Remove multiple spaces
    text = re.sub(r'\s+', ' ', text)
    # Remove special characters that aren't useful
    text = re.sub(r'[^\w\s.,;:()\-/\\]', '', text)
    return text.strip()

def normalize_government_terms(text: str) -> str:
    """
    Normalizes common variations of government terminology.
    This doesn't verify the document, just makes retrieval more consistent.
    """
    if not text:
        return ""
    
    text = text.lower()
    text = text.replace("govt of india", "government of india")
    text = text.replace("govt. of india", "government of india")
    text = text.replace("goi", "government of india")
    # transliterated Hindi
    text = text.replace("bharat sarkar", "government of india")
    
    return text
