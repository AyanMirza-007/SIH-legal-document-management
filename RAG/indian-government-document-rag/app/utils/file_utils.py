import os
import uuid
from pathlib import Path

def generate_safe_filename(original_name: str) -> str:
    """Generates a safe, random filename preserving the extension."""
    ext = os.path.splitext(original_name)[1].lower()
    return f"{uuid.uuid4().hex}{ext}"

def get_file_size(file_path: Path) -> int:
    """Returns file size in bytes."""
    if file_path.exists():
        return os.path.getsize(file_path)
    return 0
