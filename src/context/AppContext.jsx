import React, { createContext, useState, useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { api } from "../services/api";

export const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [notification, setNotification] = useState(null);

  const fetchLiveLogs = async () => {
    const token = localStorage.getItem("jurismatrix_jwt_token") || localStorage.getItem("lexiflow_token");

    if (!token) {
      setAuditLogs([]);
      return;
    }

    try {
      const res = await api.get("/audit-logs");
      const logs = res?.data || res;
      if (Array.isArray(logs)) {
        setAuditLogs(logs);
      }
    } catch (e) {
      // unauthenticated or backend unavailable should not spam the public boot screen
      setAuditLogs([]);
    }
  };

  useEffect(() => {
    fetchLiveLogs();
  }, []);

  const showNotification = (message, type = "info") => {
    const id = Date.now();
    setNotification({ message, type, id });
    setTimeout(() => {
      setNotification((curr) => (curr?.id === id ? null : curr));
    }, 4000);
  };

  const addAuditLog = async (action, entity, performedBy, details, status = "Success") => {
    try {
      const res = await api.post("/audit-logs", {
        user_name: performedBy || "System User",
        action: action,
        entity_type: "System",
        entity_name: entity,
        details: details || `Performed action: ${action}`,
        status: status
      });

      const saved = res.data || res;
      setAuditLogs((prev) => [saved, ...prev]);
      return saved;
    } catch (e) {
      console.error("Failed to record audit log:", e);
    }
  };

  return (
    <AppContext.Provider
      value={{
        auditLogs,
        addAuditLog,
        fetchLiveLogs,
        notification,
        showNotification
      }}
    >
      {children}

      {/* Dark Theme Toast Banner */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl bg-dark-900 border border-slate-700 text-slate-100 text-sm animate-fade-in">
          {notification.type === "success" && <CheckCircle2 size={18} className="text-emerald-400" />}
          {notification.type === "error" && <AlertCircle size={18} className="text-rose-400" />}
          {notification.type === "info" && <Info size={18} className="text-blue-400" />}
          <span className="font-medium">{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="ml-2 text-slate-400 hover:text-slate-200"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </AppContext.Provider>
  );
};

export default AppProvider;
