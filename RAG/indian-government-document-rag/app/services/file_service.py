import os
import shutil
import uuid
from fastapi import UploadFile
from pathlib import Path
from app.core.config import settings

def save_upload_file_tmp(upload_file: UploadFile) -> Path:
    """Saves an uploaded file to a temporary location securely."""
    try:
        # Create temp dir if it doesn't exist
        temp_dir = Path(settings.UPLOAD_DIR) / "temp"
        temp_dir.mkdir(parents=True, exist_ok=True)
        
        # Generate random filename to prevent path traversal and collisions
        ext = os.path.splitext(upload_file.filename)[1] if upload_file.filename else ""
        random_name = f"{uuid.uuid4().hex}{ext}"
        file_path = temp_dir / random_name
        
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(upload_file.file, buffer)
            
        return file_path
    finally:
        upload_file.file.close()

def cleanup_file(file_path: Path):
    """Safely deletes a file."""
    try:
        if file_path and file_path.exists():
            os.remove(file_path)
    except Exception as e:
        print(f"Error cleaning up file {file_path}: {e}")
