import { api } from "./api";

export const caseService = {
  getCases: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append("search", filters.search);
    if (filters.status && filters.status !== "All") params.append("status", filters.status);
    if (filters.priority && filters.priority !== "All") params.append("priority", filters.priority);
    const query = params.toString() ? `?${params.toString()}` : "";

    const res = await api.get(`/cases${query}`);
    return Array.isArray(res) ? res : res.data || [];
  },

  getCaseById: async (id) => {
    const res = await api.get(`/cases/${id}`);
    return res.data || res;
  },

  createCase: async (newCase) => {
    const res = await api.post("/cases", newCase);
    return res.data || res;
  },

  updateCase: async (id, updates) => {
    const res = await api.put(`/cases/${id}`, updates);
    return res.data || res;
  },

  deleteCase: async (id) => {
    return await api.delete(`/cases/${id}`);
  }
};

export default caseService;
