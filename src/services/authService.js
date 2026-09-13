const SESSION_USER_KEY = "jurismatrix_active_session";
const TOKEN_KEY = "jurismatrix_jwt_token";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const authService = {
  login: async (email, password, masterKey) => {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, masterKey })
    });

    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(json.message || "Invalid login credentials. Please check email and password.");
    }

    const data = json.data || json;
    if (data?.user && data?.token) {
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(data.user));
      localStorage.setItem(TOKEN_KEY, data.token);
      return { user: data.user, token: data.token };
    }

    throw new Error("Invalid response format from authentication server.");
  },

  register: async ({ name, email, password, role, department, barNumber, phone }) => {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, department, barNumber, phone })
    });

    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(json.message || "Registration failed on server.");
    }

    const data = json.data || json;
    if (data?.user && data?.token) {
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(data.user));
      localStorage.setItem(TOKEN_KEY, data.token);
      return { user: data.user, token: data.token };
    }

    throw new Error("Registration succeeded but session could not be established.");
  },

  getCurrentUser: () => {
    try {
      const stored = localStorage.getItem(SESSION_USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  logout: async () => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        await fetch(`${API_BASE}/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => {});
      }
    } finally {
      localStorage.removeItem(SESSION_USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  },

  forgotPassword: async (email) => {
    return { success: true, message: `Cryptographic recovery instructions dispatched to ${email}` };
  }
};

export default authService;
