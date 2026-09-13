from pydantic import BaseModel
from typing import List, Optional, Literal

class VerificationResponse(BaseModel):
    success: bool
    classification: Literal["YES", "NO"] = "NO"
    is_indian_government_document: bool = False
    confidence: float = 0.0
    document_type: Optional[str] = None
    issuing_authority: Optional[str] = None
    government_level: Optional[str] = None
    country: Optional[str] = None
    evidence: List[str] = []
    warnings: List[str] = []
    reason: str = ""
    error: Optional[str] = None

class HealthResponse(BaseModel):
    status: str
    message: str
