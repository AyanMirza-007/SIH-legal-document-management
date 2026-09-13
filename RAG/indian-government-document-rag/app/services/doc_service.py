import docx

def extract_text_from_docx(docx_path: str) -> dict:
    """
    Extracts text from a DOCX file.
    Note: .doc files (legacy) are harder to process natively in pure Python 
    without external tools like antiword or LibreOffice. We will primarily support DOCX.
    """
    if docx_path.lower().endswith('.doc'):
        return {
            "text": "",
            "error": "The .doc format is not supported natively. Please upload a .docx file or convert it to PDF."
        }
    try:
        doc = docx.Document(docx_path)
        full_text = []
        
        # Extract paragraphs
        for para in doc.paragraphs:
            if para.text.strip():
                full_text.append(para.text)
                
        # Extract tables
        for table in doc.tables:
            for row in table.rows:
                row_data = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_data:
                    full_text.append(" | ".join(row_data))
                    
        return {
            "text": "\n".join(full_text).strip(),
        }
    except Exception as e:
        print(f"DOCX extraction error: {e}")
        return {
            "text": "",
            "error": str(e)
        }
