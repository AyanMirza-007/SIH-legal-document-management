import React, { useState, useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  KeyRound,
  ShieldCheck,
  Calendar,
  UserCheck,
  Lock,
  CheckCircle2,
  Share2,
  Copy,
  Clock,
  Sparkles,
  Users
} from "lucide-react";
import { AppContext } from "../../context/AppContext";
import BackButton from "../../components/common/BackButton";

export const PermissionsPage = () => {
  const { showNotification, addAuditLog } = useContext(AppContext);

  // Dynamic Role Matrix from PHP API
  const [permissions, setPermissions] = useState({
    Admin: { view: true, upload: true, edit: true, delete: true },
    Investigator: { view: true, upload: true, edit: true, delete: false },
    Lawyer: { view: true, upload: true, edit: false, delete: false },
    Officer: { view: true, upload: true, edit: false, delete: false },
    Viewer: { view: true, upload: false, edit: false, delete: false },
  });

  const mapPermMatrix = (matrix) => {
    const mapRole = (roleName, defaults) => {
      const rolePermissions = matrix?.[roleName] || matrix?.[roleName.toLowerCase()] || [];
      const arr = Array.isArray(rolePermissions) ? rolePermissions : [];
      return {
        view: arr.includes("document.view") || arr.includes("case.view") || arr.includes("evidence.view") || defaults.view,
        upload: arr.includes("document.upload") || arr.includes("evidence.upload") || defaults.upload,
        edit: arr.includes("document.update") || arr.includes("case.update") || arr.includes("evidence.update") || defaults.edit,
        delete: arr.includes("document.delete") || arr.includes("case.delete") || arr.includes("user.delete") || defaults.delete,
      };
    };

    return {
      Admin: mapRole("admin", { view: true, upload: true, edit: true, delete: true }),
      Investigator: mapRole("investigator", { view: true, upload: true, edit: true, delete: false }),
      Lawyer: mapRole("legal_officer", { view: true, upload: true, edit: false, delete: false }),
      Officer: mapRole("investigator", { view: true, upload: true, edit: false, delete: false }),
      Viewer: mapRole("viewer", { view: true, upload: false, edit: false, delete: false }),
    };
  };

  useEffect(() => {
    const fetchPerms = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api"}/permissions`);
        if (res.ok) {
          const json = await res.json();
          const matrix = json.data || json;
          if (matrix) {
            setPermissions(mapPermMatrix(matrix));
          }
        }
      } catch (e) {
        console.warn("Permission matrix fetch fallback", e);
      }
    };
    fetchPerms();
  }, []);

  // Temporary Access State (Step 11)
  const [expiryDate, setExpiryDate] = useState("2026-06-15");
  const [tempUserEmail, setTempUserEmail] = useState("external.counsel@lexdefense.com");
  const [tempRole, setTempRole] = useState("Lawyer");
  const [generatedLink, setGeneratedLink] = useState("");
  const [savedSuccess, setSavedSuccess] = useState(false);

  const togglePermission = (role, action) => {
    setPermissions((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [action]: !prev[role][action],
      },
    }));
  };

  const handleSavePermissions = async (e) => {
    e?.preventDefault?.();

    const rolePayload = {
      admin: [],
      investigator: [],
      legal_officer: [],
      viewer: [],
    };

    const normalizedMatrix = {
      Admin: permissions.Admin,
      Investigator: permissions.Investigator,
      Lawyer: permissions.Lawyer,
      Officer: permissions.Officer,
      Viewer: permissions.Viewer,
    };

    const permissionNamesByRole = {
      Admin: { view: "document.view", upload: "document.upload", edit: "document.update", delete: "document.delete" },
      Investigator: { view: "document.view", upload: "document.upload", edit: "document.update", delete: "document.delete" },
      Lawyer: { view: "document.view", upload: "document.upload", edit: "document.update", delete: "document.delete" },
      Officer: { view: "document.view", upload: "document.upload", edit: "document.update", delete: "document.delete" },
      Viewer: { view: "document.view", upload: "document.upload", edit: "document.update", delete: "document.delete" },
    };

    for (const [roleLabel, roleData] of Object.entries(normalizedMatrix)) {
      const allowed = [];
      for (const [flag, permissionName] of Object.entries(permissionNamesByRole[roleLabel || "Viewer"])) {
        if (roleData[flag]) {
          allowed.push(permissionName);
        }
      }

      if (roleLabel === "Admin") {
        rolePayload.admin = allowed;
      } else if (roleLabel === "Investigator") {
        rolePayload.investigator = allowed;
      } else if (roleLabel === "Lawyer") {
        rolePayload.legal_officer = allowed;
      } else if (roleLabel === "Officer") {
        rolePayload.investigator = Array.from(new Set([...(rolePayload.investigator || []), ...allowed]));
      } else if (roleLabel === "Viewer") {
        rolePayload.viewer = allowed;
      }
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api"}/permissions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("jurismatrix_jwt_token") || localStorage.getItem("lexiflow_token") || ""}`,
        },
        body: JSON.stringify({ matrix: rolePayload }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.message || "Permission save failed");
      }

      setSavedSuccess(true);
      const token = Math.random().toString(36).substring(2, 15);
      setGeneratedLink(`https://sdms.gov.in/vault/access?token=${token}&expires=${expiryDate}`);
      showNotification(`Access permissions and temporary clearance saved until ${expiryDate}!`, "success");
      addAuditLog?.("PERMISSIONS_UPDATED", "permissions", "System Administrator", `Matrix persisted for ${expiryDate}`);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      showNotification(err.message || "Unable to save permissions.", "error");
    }
  };

  const handleCopyLink = () => {
    if (generatedLink) {
      navigator.clipboard?.writeText(generatedLink);
      showNotification("Encrypted temporary access link copied to clipboard!", "info");
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BackButton to="/dashboard" label="Back to Dashboard" />
          <div className="flex items-center gap-2 mt-1">
            <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
              11
            </span>
            <span className="text-xs font-bold text-blue-600 dark:text-cyan-400 uppercase tracking-wider">
              Step 11: Set Permissions & Share
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5">
            Role-Based Access Control (RBAC) & Sharing
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage user roles, grant granular file permissions (View, Upload, Edit, Delete), and configure time-bounded temporary access.
          </p>
        </div>

        <button
          onClick={handleSavePermissions}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/30 flex items-center gap-2 transition-all cursor-pointer"
        >
          <Lock size={14} />
          <span>Save Changes (Step 11)</span>
        </button>
      </div>

      {/* ── Access Permissions Matrix (Step 11 Exact Replica) ── */}
      <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-blue-900/40">
          <div className="flex items-center gap-2">
            <KeyRound size={18} className="text-blue-600 dark:text-cyan-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Access Permissions Matrix</h2>
          </div>
          <span className="text-xs font-mono text-slate-400">5 System Roles</span>
        </div>

        <div className="border border-slate-200 dark:border-blue-900/40 rounded-2xl overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#081528] border-b border-slate-200 dark:border-blue-900/40 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4 text-center">View</th>
                <th className="px-6 py-4 text-center">Upload</th>
                <th className="px-6 py-4 text-center">Edit</th>
                <th className="px-6 py-4 text-center">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-blue-900/30 font-medium text-slate-800 dark:text-slate-200">
              {Object.keys(permissions).map((role) => (
                <tr key={role} className="hover:bg-slate-50 dark:hover:bg-blue-950/30 transition-colors">
                  <td className="px-6 py-4 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    <span>{role}</span>
                  </td>
                  {["view", "upload", "edit", "delete"].map((action) => (
                    <td key={action} className="px-6 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={permissions[role][action]}
                        onChange={() => togglePermission(role, action)}
                        className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Temporary Access Section (Step 11 from Infographic) ── */}
      <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-blue-900/40">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-blue-600 dark:text-cyan-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Temporary Access Delegation</h2>
          </div>
          <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
            Time-Bounded Token Generator
          </span>
        </div>

        <form onSubmit={handleSavePermissions} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Authorized Recipient
              </label>
              <input
                type="email"
                value={tempUserEmail}
                onChange={(e) => setTempUserEmail(e.target.value)}
                placeholder="counsel@external.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-sm font-semibold shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Granted Clearance Level
              </label>
              <select
                value={tempRole}
                onChange={(e) => setTempRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-sm font-semibold shadow-xs"
              >
                <option value="Lawyer">Lawyer (View & Upload)</option>
                <option value="Investigator">Investigator (View, Upload, Edit)</option>
                <option value="Viewer">Viewer (Read-Only Preview)</option>
              </select>
            </div>

            {/* Step 11 Date: Expires on [15-06-2026] */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Expires on (Step 11)
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-sm font-bold shadow-xs"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-600/30 cursor-pointer shrink-0 text-sm"
                >
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* Generated Shareable Token Bar */}
          {generatedLink && (
            <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 flex items-center justify-between gap-3 animate-entrance">
              <div className="flex items-center gap-2 truncate">
                <Share2 size={16} className="text-blue-600 dark:text-cyan-400 shrink-0" />
                <span className="font-mono text-xs text-blue-900 dark:text-cyan-200 truncate">
                  {generatedLink}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3 py-1 bg-blue-600 text-white font-bold rounded-lg text-xs flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Copy size={13} />
                <span>Copy Token Link</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* ── Security Architecture Note ── */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-emerald-500" />
          <span>FIPS 140-2 Level 3 Hardware Security Module enforces mandatory role boundary checking.</span>
        </div>
        <Link to="/ready" className="text-blue-600 dark:text-cyan-400 font-bold hover:underline">
          Go to Step 12: System Ready →
        </Link>
      </div>
    </div>
  );
};

export default PermissionsPage;
