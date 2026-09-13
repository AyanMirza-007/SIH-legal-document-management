import os
import magic
from fastapi import HTTPException, UploadFile, status

ALLOWED_MIME_TYPES = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
    "application/pdf": [".pdf"],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"]
}

def validate_file_size(file_size: int, max_size_mb: int):
    max_size_bytes = max_size_mb * 1024 * 1024
    if file_size > max_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Maximum allowed size is {max_size_mb} MB"
        )
    if file_size == 0:
         raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File is empty"
        )

def validate_file_extension(filename: str) -> str:
    ext = os.path.splitext(filename)[1].lower()
    allowed_exts = [ext for exts in ALLOWED_MIME_TYPES.values() for ext in exts]
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file extension. Allowed: {', '.join(allowed_exts)}"
        )
    return ext

def validate_mime_type(content: bytes, filename: str):
    ext = os.path.splitext(filename)[1].lower()
    
    # We use python-magic to guess mime type from content (first 2048 bytes usually enough)
    mime = magic.Magic(mime=True)
    detected_mime = mime.from_buffer(content[:2048])
    
    if detected_mime not in ALLOWED_MIME_TYPES:
         # Some DOCX might be detected as zip, handle this loosely for now if needed, but strict is better.
         # For production, might need more robust signature checking.
         if ext == ".docx" and "zip" in detected_mime.lower():
             pass # allow zip for docx
         else:
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail=f"Invalid file content. Detected MIME: {detected_mime}"
            )
    elif ext not in ALLOWED_MIME_TYPES[detected_mime]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Extension {ext} does not match file content type {detected_mime}"
        )
