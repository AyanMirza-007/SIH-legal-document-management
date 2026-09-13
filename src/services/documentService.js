import { api } from "./api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
const RAG_API_BASE_URL = import.meta.env.VITE_RAG_API_BASE_URL || "http://127.0.0.1:8001";
const getToken = () => localStorage.getItem("jurismatrix_jwt_token") || localStorage.getItem("lexiflow_token") || "";

export const documentService = {
  getDocuments: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append("search", filters.search);
    if (filters.category && filters.category !== "All") params.append("category", filters.category);
    if (filters.caseId) params.append("caseId", filters.caseId);
    const query = params.toString() ? `?${params.toString()}` : "";

    const res = await api.get(`/documents${query}`);
    return Array.isArray(res) ? res : res.data || [];
  },

  getDocumentById: async (id) => {
    const res = await api.get(`/documents/${id}`);
    return res.data || res;
  },

  getDocumentDownloadBlob: async (id) => {
    const response = await fetch(`${API_BASE_URL}/documents/${id}/download`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || `Download failed: ${response.status}`);
    }

    return await response.blob();
  },

  previewDocument: async (id) => {
    const response = await fetch(`${API_BASE_URL}/documents/${id}/preview`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `Preview failed: ${response.status}`);
    }

    return await response.blob();
  },

  downloadDocument: async (id, filename = "document.pdf") => {
    const response = await fetch(`${API_BASE_URL}/documents/${id}/download`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `Download failed: ${response.status}`);
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 100);
  },

  verifyWithRAG: async (file) => {
    if (!file) {
      throw new Error("No document file supplied for RAG verification");
    }

    const formData = new FormData();
    formData.append("file", file, file.name || "document.pdf");

    const response = await fetch(`${RAG_API_BASE_URL}/verify`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `RAG verification failed: ${response.status}`);
    }

    return await response.json();
  },

  uploadDocument: async (docData) => {
    // If docData is FormData (real file upload)
    if (docData instanceof FormData) {
      const res = await api.upload("/documents/upload", docData);

      const file = docData.get("file");
      if (file) {
        try {
          const ragResponse = await documentService.verifyWithRAG(file);
          return {
            ...(res.data || res),
            rag: ragResponse,
          };
        } catch (err) {
          return {
            ...(res.data || res),
            ragError: err.message,
          };
        }
      }

      return res.data || res;
    }

    // JSON upload
    const res = await api.post("/documents", docData);
    return res.data || res;
  },

  deleteDocument: async (id) => {
    return await api.delete(`/documents/${id}`);
  }
};

export default documentService;
