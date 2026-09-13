// Base API client helper for DocSecure SDMS PHP Backend

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const getAuthHeader = () => {
  const token = localStorage.getItem("jurismatrix_jwt_token") || localStorage.getItem("lexiflow_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const isFormData = options.body instanceof FormData;
  
  const headers = {
    ...(!isFormData && { "Content-Type": "application/json" }),
    ...getAuthHeader(),
    ...options.headers
  };

  try {
    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem("jurismatrix_jwt_token");
        localStorage.removeItem("jurismatrix_active_session");
        localStorage.removeItem("lexiflow_token");
        localStorage.removeItem("lexiflow_user");
        
        if (
          typeof window !== "undefined" &&
          !window.location.pathname.startsWith("/login") &&
          !window.location.pathname.startsWith("/register") &&
          window.location.pathname !== "/"
        ) {
          window.location.href = "/login?expired=1";
        }
      }
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API error: ${response.status}`);
    }
    const result = await response.json();
    return result.data !== undefined ? result.data : result;
  } catch (error) {
    console.warn(`[API Client] Falling back or failed on ${endpoint}:`, error.message);
    throw error;
  }
};

export const api = {
  get: (endpoint, options) => apiRequest(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options) => apiRequest(endpoint, { ...options, method: "POST", body: body instanceof FormData ? body : JSON.stringify(body) }),
  put: (endpoint, body, options) => apiRequest(endpoint, { ...options, method: "PUT", body: body instanceof FormData ? body : JSON.stringify(body) }),
  delete: (endpoint, options) => apiRequest(endpoint, { ...options, method: "DELETE" }),
  upload: (endpoint, formData, options) => apiRequest(endpoint, { ...options, method: "POST", body: formData })
};

export default api;
