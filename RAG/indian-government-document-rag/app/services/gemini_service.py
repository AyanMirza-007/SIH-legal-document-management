import google.generativeai as genai
from app.core.config import settings
import json
import re

try:
    if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != 'demo-gemini-api-key':
        genai.configure(api_key=settings.GEMINI_API_KEY)
except Exception as exc:
    print(f"Gemini configure warning: {exc}")


def _fallback_analysis(extracted_text: str, rag_context: list[dict], image_bytes: bytes = None, mime_type: str = None) -> dict:
    text = extracted_text.lower() if extracted_text else ''
    match_keywords = ['government', 'ministry', 'india', 'office', 'department', 'government of india', 'certificate', 'notification']
    score = sum(1 for kw in match_keywords if kw in text)
    is_yes = score >= 2 or bool(rag_context)
    confidence = min(0.94, 0.52 + (score * 0.10) + (0.10 if rag_context else 0.0))

    return {
        "is_indian_government_document": is_yes,
        "classification": "YES" if is_yes else "NO",
        "confidence": round(confidence, 3),
        "document_type": "Government Document" if is_yes else None,
        "issuing_authority": "Pattern fallback" if is_yes else None,
        "government_level": "Central Government" if is_yes else None,
        "country": "India",
        "evidence": [f"Local fallback heuristic matched {score} government-language markers."] if is_yes else ["Local fallback heuristic found insufficient government-document markers."],
        "warnings": ["Gemini API key not configured. Generated a deterministic local fallback response instead of a remote LLM classification."] if settings.GEMINI_API_KEY == 'demo-gemini-api-key' else ["Gemini call unavailable; returned a local fallback verification signal."],
        "reason": "Local deterministic fallback accepted the extraction signal because the configured Gemini API key is missing or not valid."
    }


def analyze_document_with_gemini(extracted_text: str, rag_context: list[dict], image_bytes: bytes = None, mime_type: str = None) -> dict:
    """
    Sends the extracted text, RAG context, and (optionally) the image to Gemini for analysis.
    Forces JSON output.
    """
    if settings.GEMINI_API_KEY == 'demo-gemini-api-key' or not settings.GEMINI_API_KEY:
        return _fallback_analysis(extracted_text, rag_context, image_bytes, mime_type)

    try:
        # Use configurable Gemini model for complex reasoning and multimodal tasks
        model = genai.GenerativeModel(settings.GEMINI_MODEL)

        # Format RAG context
        formatted_context = ""
        if rag_context:
            for i, doc in enumerate(rag_context):
                source = doc.get("metadata", {}).get("source", "Unknown")
                dept = doc.get("metadata", {}).get("department", "Unknown")
                formatted_context += f"\n--- RAG Document {i+1} (Source: {source}, Dept: {dept}) ---\n{doc['content']}\n"
        else:
            formatted_context = "No specific reference documents found."

        prompt = f"""
You are an Indian Government Document Verification Assistant.

Your task is to determine whether the supplied document appears to be an Indian Government-issued or official government document based on textual content, retrieved RAG context, and visual evidence (if provided).

Do not classify based on a single keyword, logo, emblem, seal, or visual appearance alone.

Evaluate:
1. Issuing authority & Ministry/Department
2. Government terminology & Document type
3. Reference/document number & Official structure
4. Government domain or contact information
5. Dates and administrative references
6. Consistency between text and visual elements
7. Retrieved trusted government knowledge
8. Similarity to known official government documents
9. Signs of fabrication or inconsistency
10. Whether the authority is actually an Indian government authority

If evidence is insufficient, contradictory, or if the document is issued by a private entity but mentions the government, return NO rather than guessing YES.
Important: "Government of India" or similar keywords appearing in the document is NOT sufficient evidence. A private document mentioning the Government of India is NOT automatically a government document. A random image with a government logo is NOT authentic. Semantic similarity to retrieved RAG context does NOT prove authenticity, only relevance.

The classification YES means "The available evidence strongly indicates that this appears to be an Indian Government document." It does NOT mean "This document is legally authentic." Your 'warnings' array should always include this disclaimer if you output YES.

--- RAG KNOWLEDGE BASE CONTEXT ---
{formatted_context}
----------------------------------

--- EXTRACTED DOCUMENT TEXT ---
{extracted_text}
-------------------------------

Return a structured JSON result matching exactly this format:
{{
  "is_indian_government_document": true/false,
  "classification": "YES" or "NO",
  "confidence": 0.0 to 1.0,
  "document_type": "string or null",
  "issuing_authority": "string or null",
  "government_level": "Central Government, State Government, or null",
  "country": "India",
  "evidence": ["list of strings"],
  "warnings": ["list of strings"],
  "reason": "Detailed reasoning string"
}}
"""

        contents = [prompt]

        if image_bytes and mime_type:
            contents.append({
                "mime_type": mime_type,
                "data": image_bytes
            })

        response = model.generate_content(
            contents,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        return json.loads(response.text)
    except Exception as e:
        print(f"Gemini Analysis Error: {e}")
        return _fallback_analysis(extracted_text, rag_context, image_bytes, mime_type)
