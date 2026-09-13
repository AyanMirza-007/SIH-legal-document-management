import { api } from "./api";

export const calendarService = {
  getEvents: async () => {
    try {
      const res = await api.get("/calendar");
      const data = res.data || res;
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error("Failed to fetch calendar events:", err);
      return [];
    }
  },

  addEvent: async (event) => {
    const res = await api.post("/calendar", {
      title: event.title,
      type: event.type || "Hearing",
      court: event.court || "",
      judge: event.judge || "",
      caseNumber: event.caseNumber || "",
      caseTitle: event.caseTitle || "",
      date: event.date,
      priority: event.priority || "High",
      notes: event.notes || event.description || ""
    });
    return res.data || res;
  },

  deleteEvent: async (id) => {
    return await api.delete(`/calendar/${id}`);
  }
};

export default calendarService;
