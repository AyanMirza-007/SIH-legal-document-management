import google.generativeai as genai
from app.core.config import settings
import os

# Initialize Gemini
genai.configure(api_key=settings.GEMINI_API_KEY)

def generate_embedding(text: str) -> list[float]:
    """Generates embeddings using Gemini's text-embedding model."""
    try:
        # We use the configurable embedding model
        result = genai.embed_content(
            model=settings.GEMINI_EMBEDDING_MODEL,
            content=text,
            task_type="retrieval_document"
        )
        return result['embedding']
    except Exception as e:
        print(f"Embedding generation error: {e}")
        return []
