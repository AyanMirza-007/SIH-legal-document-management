import { api } from "./api";
import { USER_ROLES } from "../utils/constants";

export const userService = {
  getUsers: async (filters = {}) => {
    try {
      const res = await api.get("/users");
      let data = res.data || res;
      if (!Array.isArray(data)) data = [];

      let filtered = data.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department || "General Legal",
        phone: u.phone || "+1 (555) 000-0000",
        status: "Active",
        barNumber: u.badge_number || u.barNumber || "N/A",
        joinedDate: u.created_at ? u.created_at.split(" ")[0] : new Date().toISOString().split("T")[0],
        avatar: u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=1e293b&color=93c5fd&bold=true`
      }));

      if (filters.search) {
        const q = filters.search.toLowerCase();
        filtered = filtered.filter(
          (u) =>
            u.name?.toLowerCase().includes(q) ||
            u.email?.toLowerCase().includes(q) ||
            u.department?.toLowerCase().includes(q)
        );
      }

      if (filters.role && filters.role !== "All") {
        filtered = filtered.filter((u) => u.role?.toLowerCase() === filters.role.toLowerCase());
      }

      return filtered;
    } catch (err) {
      console.error("userService.getUsers error:", err);
      return [];
    }
  },

  getUserById: async (id) => {
    try {
      const res = await api.get(`/users/${id}`);
      const u = res.data || res;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department || "General Legal",
        phone: u.phone || "+1 (555) 000-0000",
        status: "Active",
        barNumber: u.badge_number || u.barNumber || "N/A",
        joinedDate: u.created_at ? u.created_at.split(" ")[0] : new Date().toISOString().split("T")[0],
        avatar: u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=1e293b&color=93c5fd&bold=true`
      };
    } catch {
      return null;
    }
  },

  createUser: async (userData) => {
    const res = await api.post("/users", {
      name: userData.name,
      email: userData.email,
      role: userData.role || USER_ROLES.JUNIOR_LAWYER,
      department: userData.department || "General Law",
      phone: userData.phone || "+1 (555) 000-0000",
      barNumber: userData.barNumber || "N/A",
      avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=1e293b&color=93c5fd&bold=true`
    });
    const u = res.data || res;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department || "General Law",
      phone: u.phone || "+1 (555) 000-0000",
      status: "Active",
      barNumber: u.badge_number || u.barNumber || "N/A",
      joinedDate: u.created_at ? u.created_at.split(" ")[0] : new Date().toISOString().split("T")[0],
      avatar: u.avatar
    };
  },

  updateUser: async (id, updates) => {
    const res = await api.put(`/users/${id}`, updates);
    const u = res.data || res;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
      phone: u.phone,
      status: "Active",
      barNumber: u.badge_number || u.barNumber || "N/A",
      joinedDate: u.created_at ? u.created_at.split(" ")[0] : new Date().toISOString().split("T")[0],
      avatar: u.avatar
    };
  },

  deleteUser: async (id) => {
    return await api.delete(`/users/${id}`);
  },

  updateRole: async (id, role) => {
    return await api.put(`/users/${id}/role`, { role });
  }
};

export default userService;
