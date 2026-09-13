import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { ShieldCheck } from "lucide-react";
import DashboardLayout from "./DashboardLayout";

export const AdminLayout = () => {
  const { user, isAdmin, loading } = useAuth();

  if (loading) return null;

  if (!user || !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-dark-950">
      <div className="bg-gradient-to-r from-blue-900/60 to-indigo-900/60 border-b border-blue-800/40 text-blue-200 px-6 py-1.5 text-xs flex items-center justify-between">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>Elevated Administrator Privileges Active</span>
        </div>
        <span className="font-mono text-[11px] text-blue-300/80">{user.email}</span>
      </div>
      <DashboardLayout />
    </div>
  );
};

export default AdminLayout;
