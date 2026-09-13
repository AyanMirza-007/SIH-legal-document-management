import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock
from app.main import app
import os
from io import BytesIO

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "message": "Service is running"}

def test_verify_no_file():
    response = client.post("/verify")
    assert response.status_code in [400, 422]

def test_verify_invalid_extension():
    file_content = b"This is a test text file."
    files = {"file": ("test.txt", BytesIO(file_content), "text/plain")}
    response = client.post("/verify", files=files)
    assert response.status_code == 415

def test_verify_empty_file():
    file_content = b""
    files = {"file": ("test.pdf", BytesIO(file_content), "application/pdf")}
    response = client.post("/verify", files=files)
    assert response.status_code == 400

def test_verify_mime_mismatch():
    file_content = b"This is clearly not a PDF file format."
    files = {"file": ("test.pdf", BytesIO(file_content), "application/pdf")}
    response = client.post("/verify", files=files)
    assert response.status_code in [400, 415]

# Mocked Pipeline Tests
@patch('app.services.verification_service.extract_text_from_pdf')
@patch('app.services.verification_service.retrieve_relevant_knowledge')
@patch('app.services.verification_service.analyze_document_with_gemini')
def test_verify_mocked_government_pdf(mock_gemini, mock_rag, mock_pdf):
    # Setup mocks
    mock_pdf.return_value = {"text": "GOVERNMENT OF INDIA NOTIFICATION..."}
    mock_rag.return_value = [{"content": "Official Notification Format", "metadata": {}}]
    mock_gemini.return_value = {
        "is_indian_government_document": True,
        "classification": "YES",
        "confidence": 0.95,
        "document_type": "Notification",
        "issuing_authority": "Govt of India",
        "government_level": "Central",
        "country": "India",
        "evidence": ["Found Govt of India text"],
        "warnings": ["AI-assisted classification; not legal authentication."],
        "reason": "Strong evidence."
    }

    # We need a valid PDF header so python-magic doesn't fail the MIME check
    valid_pdf_header = b"%PDF-1.4\n%..." + b" " * 2048
    files = {"file": ("test_real.pdf", BytesIO(valid_pdf_header), "application/pdf")}
    
    response = client.post("/verify", files=files)
    
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["classification"] == "YES"
    assert data["confidence"] == 0.95

@patch('app.services.verification_service.extract_text_from_pdf')
@patch('app.services.verification_service.retrieve_relevant_knowledge')
@patch('app.services.verification_service.analyze_document_with_gemini')
def test_verify_mocked_private_document(mock_gemini, mock_rag, mock_pdf):
    # Setup mocks
    mock_pdf.return_value = {"text": "Private Company Inc. Invoice... Mentions Government of India."}
    mock_rag.return_value = []
    mock_gemini.return_value = {
        "is_indian_government_document": False,
        "classification": "NO",
        "confidence": 0.99, # Confidence that it is NOT a government doc
        "document_type": "Invoice",
        "issuing_authority": "Private Company Inc.",
        "evidence": ["Private issuer identified"],
        "warnings": [],
        "reason": "It is a private invoice."
    }

    valid_pdf_header = b"%PDF-1.4\n%..." + b" " * 2048
    files = {"file": ("private.pdf", BytesIO(valid_pdf_header), "application/pdf")}
    
    response = client.post("/verify", files=files)
    
    assert response.status_code == 200
    data = response.json()
    assert data["classification"] == "NO"
