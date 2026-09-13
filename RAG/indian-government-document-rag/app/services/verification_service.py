import os
from fastapi import UploadFile, HTTPException
from app.services.file_service import save_upload_file_tmp, cleanup_file
from app.services.pdf_service import extract_text_from_pdf
from app.services.doc_service import extract_text_from_docx
from app.services.image_service import process_image
from app.services.ocr_service import extract_text_from_image
from app.services.rag_service import retrieve_relevant_knowledge
from app.services.gemini_service import analyze_document_with_gemini
from app.core.security import validate_file_extension, validate_mime_type, validate_file_size
from app.core.config import settings
from pathlib import Path

async def verify_document_pipeline(file: UploadFile) -> dict:
    """
    The main orchestrator for the document verification process.
    """
    temp_path: Path = None
    
    try:
        # 1. Validation
        validate_file_size(file.size, settings.MAX_FILE_SIZE_MB)
        ext = validate_file_extension(file.filename)
        
        # Read content for mime check and processing
        content = await file.read()
        validate_mime_type(content, file.filename)
        
        # Reset file pointer after reading
        await file.seek(0)
        
        # 2. Save temporarily
        temp_path = save_upload_file_tmp(file)
        
        extracted_text = ""
        image_bytes = None
        mime_type = None
        
        # 3. Process based on type
        print(f"Processing file type: {ext}")
        if ext in [".pdf"]:
            pdf_result = extract_text_from_pdf(str(temp_path))
            if "error" in pdf_result:
                 raise Exception(pdf_result["error"])
            extracted_text = pdf_result.get("text", "")
            
        elif ext in [".docx"]:
            doc_result = extract_text_from_docx(str(temp_path))
            if "error" in doc_result:
                 raise Exception(doc_result["error"])
            extracted_text = doc_result.get("text", "")
            
        elif ext in [".jpg", ".jpeg", ".png", ".webp"]:
            # OCR for text
            ocr_result = extract_text_from_image(str(temp_path))
            extracted_text = ocr_result.get("text", "")
            
            # Prepare image for Gemini multimodal analysis
            img_result = process_image(str(temp_path))
            if "error" not in img_result:
                image_bytes = img_result.get("image_bytes")
                mime_type = img_result.get("mime_type")

        if not extracted_text.strip() and not image_bytes:
             raise Exception("Could not extract any text or visual data from the document.")

        # 4. RAG Retrieval
        print("Retrieving context from RAG...")
        # Use first 1000 chars for query to avoid huge payloads to embedding model
        query_text = extracted_text[:1000] if extracted_text else "Government document image"
        rag_context = retrieve_relevant_knowledge(query_text)
        
        # 5. Gemini Analysis
        print("Analyzing with Gemini...")
        gemini_result = analyze_document_with_gemini(
            extracted_text=extracted_text[:30000], # Limit text sent to avoid context explosion if huge
            rag_context=rag_context,
            image_bytes=image_bytes,
            mime_type=mime_type
        )
        
        if "error" in gemini_result:
            raise Exception(f"Gemini Analysis Failed: {gemini_result['error']}")

        # 6. Apply Decision Threshold & Formulate Response
        confidence = gemini_result.get("confidence", 0.0)
        
        # Force NO if confidence is below threshold, regardless of Gemini's initial classification
        if confidence < settings.DECISION_THRESHOLD:
            gemini_result["classification"] = "NO"
            gemini_result["is_indian_government_document"] = False
            if "Confidence below required threshold" not in gemini_result.get("warnings", []):
                warnings = gemini_result.get("warnings", [])
                warnings.append(f"Confidence score {confidence} is below the threshold of {settings.DECISION_THRESHOLD}.")
                gemini_result["warnings"] = warnings

        return {
            "success": True,
            **gemini_result
        }

    except HTTPException as he:
        # Re-raise HTTP exceptions to be handled by FastAPI
        raise he
    except Exception as e:
        print(f"Pipeline Error: {e}")
        return {
            "success": False,
            "error": str(e)
        }
    finally:
        # 7. Cleanup
        if temp_path:
            cleanup_file(temp_path)
