from fastapi import APIRouter, UploadFile, File, HTTPException, status
from app.models.schemas import VerificationResponse, HealthResponse
from app.services.verification_service import verify_document_pipeline

router = APIRouter()

@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    return HealthResponse(status="ok", message="Service is running")

@router.post("/verify", response_model=VerificationResponse)
async def verify_document(file: UploadFile = File(...)):
    """
    Verifies if the uploaded document is an Indian Government document.
    """
    if not file:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file provided")
        
    result = await verify_document_pipeline(file)
    
    if not result.get("success"):
        # If pipeline failed completely (not just a NO classification)
        error_msg = result.get("error", "Unknown processing error")
        return VerificationResponse(
            success=False,
            error=error_msg,
            reason="Processing failed. See error field."
        )
        
    return VerificationResponse(**result)
