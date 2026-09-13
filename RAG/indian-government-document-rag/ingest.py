import os
import json
from pathlib import Path
from dotenv import load_dotenv
from langchain_text_splitters import RecursiveCharacterTextSplitter

# Load environment before local imports
load_dotenv()

from app.services.rag_service import add_documents_to_rag
from app.core.config import settings
from app.utils.text_utils import clean_text, normalize_government_terms

def get_government_data_from_folder(folder_path="data/government_documents"):
    """
    Reads trusted government documents from the specified folder.
    Supports txt, json, md, and simple extraction for pdf/docx.
    """
    docs = []
    folder = Path(folder_path)
    
    if not folder.exists():
        print(f"Folder {folder_path} does not exist. Creating it...")
        folder.mkdir(parents=True, exist_ok=True)
        return []
        
    for file_path in folder.glob("*.*"):
        ext = file_path.suffix.lower()
        content = ""
        title = file_path.stem
        department = "Unknown"
        
        try:
            if ext in [".txt", ".md", ".json"]:
                with open(file_path, 'r', encoding='utf-8') as f:
                    if ext == ".json":
                        data = json.load(f)
                        content = data.get("content", "")
                        title = data.get("title", title)
                        department = data.get("department", department)
                    else:
                        content = f.read()
            elif ext == ".pdf":
                from app.services.pdf_service import extract_text_from_pdf
                pdf_res = extract_text_from_pdf(str(file_path))
                content = pdf_res.get("text", "")
            elif ext == ".docx":
                from app.services.doc_service import extract_text_from_docx
                doc_res = extract_text_from_docx(str(file_path))
                content = doc_res.get("text", "")
                
            if content.strip():
                docs.append({
                    "title": title,
                    "department": department,
                    "content": content,
                    "source": str(file_path.name)
                })
        except Exception as e:
            print(f"Failed to read {file_path}: {e}")
            
    return docs

def main():
    print("Starting RAG ingestion process...")
    
    # Initialize text splitter
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.CHUNK_SIZE,
        chunk_overlap=settings.CHUNK_OVERLAP,
        separators=["\n\n", "\n", ".", " ", ""]
    )
    
    docs = get_government_data_from_folder()
    
    all_chunks = []
    all_metadatas = []
    all_ids = []
    
    for i, doc in enumerate(docs):
        # Clean and normalize
        cleaned_text = clean_text(doc["content"])
        normalized_text = normalize_government_terms(cleaned_text)
        
        # Split text
        chunks = text_splitter.split_text(normalized_text)
        
        for j, chunk in enumerate(chunks):
            all_chunks.append(chunk)
            all_metadatas.append({
                "source": "Initial Trusted Dataset",
                "title": doc["title"],
                "department": doc["department"],
                "chunk_index": j
            })
            all_ids.append(f"{doc['source']}_chunk_{j}")
            
    if all_chunks:
        add_documents_to_rag(all_chunks, all_metadatas, all_ids)
        print("Ingestion complete.")
    else:
        print("No data to ingest.")

if __name__ == "__main__":
    main()
