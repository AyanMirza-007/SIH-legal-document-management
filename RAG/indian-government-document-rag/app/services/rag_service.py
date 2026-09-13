import chromadb
from app.core.config import settings
from .embedding_service import generate_embedding

# Initialize ChromaDB
chroma_client = chromadb.PersistentClient(path=settings.CHROMA_DB_DIR)

# Using a custom embedding function adapter for ChromaDB
class GeminiEmbeddingFunction(chromadb.EmbeddingFunction):
    def __call__(self, input: chromadb.Documents) -> chromadb.Embeddings:
        embeddings = []
        for text in input:
            emb = generate_embedding(text)
            embeddings.append(emb)
        return embeddings

gemini_ef = GeminiEmbeddingFunction()
collection_name = "gov_docs_collection"

# Get or create collection
collection = chroma_client.get_or_create_collection(
    name=collection_name, 
    embedding_function=gemini_ef
)

def retrieve_relevant_knowledge(query_text: str, top_k: int = settings.TOP_K_RETRIEVAL) -> list[dict]:
    """Retrieves relevant documents from ChromaDB based on query text."""
    if not query_text.strip():
        return []
        
    try:
        results = collection.query(
            query_texts=[query_text],
            n_results=top_k
        )
        
        retrieved_docs = []
        # Results structure: {'ids': [[...]], 'distances': [[...]], 'metadatas': [[...]], 'documents': [[...]]}
        if results and 'documents' in results and results['documents']:
            for i, doc in enumerate(results['documents'][0]):
                meta = results['metadatas'][0][i] if results['metadatas'] else {}
                dist = results['distances'][0][i] if 'distances' in results and results['distances'] else 0.0
                
                retrieved_docs.append({
                    "content": doc,
                    "metadata": meta,
                    "distance": dist
                })
        return retrieved_docs
    except Exception as e:
        print(f"RAG retrieval error: {e}")
        return []

def add_documents_to_rag(documents: list[str], metadatas: list[dict], ids: list[str]):
    """Adds or updates chunked documents in the ChromaDB collection."""
    try:
        collection.upsert(
            documents=documents,
            metadatas=metadatas,
            ids=ids
        )
        print(f"Successfully added {len(documents)} chunks to vector database.")
    except Exception as e:
        print(f"Error adding to RAG: {e}")
