import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const AdminOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading, isAdmin } = useAuth();

  if (loading) {
    return <Loader fullPage message="Authenticating DocSecure SDMS session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Layouts
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import AdminLayout from "../layouts/AdminLayout";

// Auth Pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";

// Pages
import LandingPage from "../pages/landing/LandingPage";
import Dashboard from "../pages/dashboard/Dashboard";
import Documents from "../pages/documents/Documents";
import UploadDocument from "../pages/documents/UploadDocument";
import DocumentDetails from "../pages/documents/DocumentDetails";
import DocumentPreviewPage from "../pages/documents/DocumentPreview";
import Cases from "../pages/cases/Cases";
import CreateCase from "../pages/cases/CreateCase";
import CaseDetailsPage from "../pages/cases/CaseDetails";
import Investigations from "../pages/investigation/Investigations";
import InvestigationDetails from "../pages/investigation/InvestigationDetails";
import Evidence from "../pages/evidence/Evidence";
import ChainOfCustodyPage from "../pages/evidence/ChainOfCustodyPage";
import CalendarPage from "../pages/calendar/CalendarPage";
import SecurityCenter from "../pages/security/SecurityCenter";
import Users from "../pages/users/Users";
import AuditLogs from "../pages/audit/AuditLogs";
import Settings from "../pages/settings/Settings";
import Loader from "../components/common/Loader";

import MasterStepGuidePage from "../pages/landing/MasterStepGuidePage";
import SystemReadyPage from "../pages/landing/SystemReadyPage";
import PermissionsPage from "../pages/security/PermissionsPage";

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader fullPage message="Authenticating DocSecure SDMS session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Landing & Master 12-Step Poster Showcase */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/steps" element={<MasterStepGuidePage />} />

      {/* Public Auth Routes (Steps 1 & 2) */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Protected DocSecure SDMS Application (Steps 3 - 12) */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        {/* Step 3: Dashboard Overview */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Step 6 & 7: Documents Organize & Search */}
        <Route path="/documents" element={<Documents />} />
        <Route path="/documents/upload" element={<UploadDocument />} />
        <Route path="/documents/preview" element={<DocumentPreviewPage />} />
        <Route path="/documents/:id" element={<DocumentDetails />} />
        <Route path="/documents/:id/preview" element={<DocumentPreviewPage />} />

        {/* Step 4 & 5: Cases & Dockets */}
        <Route path="/cases" element={<Cases />} />
        <Route path="/cases/create" element={<CreateCase />} />
        <Route path="/cases/:id" element={<CaseDetailsPage />} />

        {/* Investigations */}
        <Route path="/investigation" element={<Investigations />} />
        <Route path="/investigation/:id" element={<InvestigationDetails />} />

        {/* Step 10: Evidence & Chain of Custody */}
        <Route path="/evidence" element={<Evidence />} />
        <Route path="/chain-of-custody/:id" element={<ChainOfCustodyPage />} />
        <Route path="/chain-of-custody" element={<ChainOfCustodyPage />} />

        {/* Step 11: Permissions & Share */}
        <Route path="/permissions" element={<AdminOnlyRoute><PermissionsPage /></AdminOnlyRoute>} />

        {/* Step 9: Audit Logs */}
        <Route path="/audit" element={<AuditLogs />} />

        {/* Step 12: Start Working & Stay Secure */}
        <Route path="/ready" element={<SystemReadyPage />} />

        {/* Calendar & Deadlines */}
        <Route path="/calendar" element={<CalendarPage />} />

        {/* Security Center */}
        <Route path="/security" element={<SecurityCenter />} />

        {/* Settings */}
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Admin Route */}
      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/users" element={<Users />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};


export default AppRoutes;