from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    PROJECT_NAME: str = "Indian Government Document Verification RAG"
    GEMINI_API_KEY: str = Field(default="demo-gemini-api-key", description="Google Gemini API Key")
    GEMINI_MODEL: str = Field(default="gemini-1.5-pro", description="Gemini Model Name")
    GEMINI_EMBEDDING_MODEL: str = Field(default="models/text-embedding-004", description="Gemini Embedding Model Name")
    TESSERACT_CMD: str = Field(default=r"C:\Program Files\Tesseract-OCR\tesseract.exe", description="Path to Tesseract executable")
    CHROMA_DB_DIR: str = "./chroma"
    UPLOAD_DIR: str = "./uploads"
    MAX_FILE_SIZE_MB: int = 10
    
    # RAG Settings
    CHUNK_SIZE: int = 1000
    CHUNK_OVERLAP: int = 200
    TOP_K_RETRIEVAL: int = 5
    
    # Confidence Weights
    WEIGHT_AUTHORITY: float = 0.25
    WEIGHT_RAG: float = 0.20
    WEIGHT_STRUCTURE: float = 0.15
    WEIGHT_TEXT: float = 0.15
    WEIGHT_VISUAL: float = 0.10
    WEIGHT_DOMAIN: float = 0.10
    WEIGHT_METADATA: float = 0.05
    
    DECISION_THRESHOLD: float = 0.80

    class Config:
        env_file = ".env"

settings = Settings()
