import { api } from "./api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
const getToken = () => localStorage.getItem("jurismatrix_jwt_token") || localStorage.getItem("lexiflow_token") || "";

export const evidenceService = {
  getEvidenceList: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append("search", filters.search);
    if (filters.caseId) params.append("caseId", filters.caseId);
    const query = params.toString() ? `?${params.toString()}` : "";

    const res = await api.get(`/evidence${query}`);
    return Array.isArray(res) ? res : res.data || [];
  },

  getEvidence: async (filters = {}) => {
    return await evidenceService.getEvidenceList(filters);
  },

  getEvidenceById: async (id) => {
    const res = await api.get(`/evidence/${id}`);
    return res.data || res;
  },

  previewEvidenceFile: async (evidenceId, filename = "evidence") => {
    const response = await fetch(`${API_BASE_URL}/evidence/${evidenceId}/preview`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `Preview failed: ${response.status}`);
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    window.open(objectUrl, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1200);
  },

  downloadEvidenceFile: async (evidenceId, filename = "evidence") => {
    const response = await fetch(`${API_BASE_URL}/evidence/${evidenceId}/download`, {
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
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1200);
  },

  addEvidence: async (evidenceData) => {
    const res = await api.post("/evidence", evidenceData);
    return res.data || res;
  },

  verifyEvidenceIntegrity: async (evidenceId) => {
    const res = await api.post(`/evidence/${evidenceId}/tamper`, {});
    return res.data || res;
  },

  toggleTamperSimulation: async (evidenceId, isCurrentlyTampered = false) => {
    return evidenceService.verifyEvidenceIntegrity(evidenceId);
  },

  addCustodyTransfer: async (evidenceId, transferData) => {
    const res = await api.post(`/evidence/${evidenceId}/custody`, transferData);
    return res.data || res;
  },

  getCustodyTrail: async (evidenceId) => {
    const item = await evidenceService.getEvidenceById(evidenceId);
    return item?.custodyTimeline || [];
  }
};

export default evidenceService;
