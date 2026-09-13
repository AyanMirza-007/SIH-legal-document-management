import { api } from "./api";

export const investigationService = {
  getInvestigations: async () => {
    try {
      const res = await api.get("/investigations");
      const data = res.data || res;
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error("Failed to fetch investigations:", err);
      return [];
    }
  },

  getInvestigationById: async (id) => {
    try {
      const res = await api.get(`/investigations/${id}`);
      return res.data || res;
    } catch (err) {
      console.error("Failed to fetch investigation:", err);
      return null;
    }
  },

  createInvestigation: async (data) => {
    const res = await api.post("/investigations", data);
    return res.data || res;
  },

  addNote: async (id, content, author = "Senior Examiner") => {
    const res = await api.post(`/investigations/${id}/notes`, {
      content,
      author
    });
    return res.data || res;
  },

  deleteInvestigation: async (id) => {
    return await api.delete(`/investigations/${id}`);
  }
};

export default investigationService;
