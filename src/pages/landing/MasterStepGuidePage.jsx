import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scale,
  Shield,
  ShieldCheck,
  Lock,
  KeyRound,
  LayoutDashboard,
  FolderPlus,
  UploadCloud,
  FolderTree,
  Search,
  FileCheck2,
  History,
  FileText,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Eye,
  Download,
  Calendar,
  Layers,
  Database,
  Bell,
  BarChart3,
  FileSignature,
  Server,
  Sparkles,
  Smartphone,
  ChevronRight
} from "lucide-react";
import ThemeToggle from "../../components/common/ThemeToggle";
import { useTheme } from "../../context/ThemeContext";

export const MasterStepGuidePage = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  // Interactive states for the mini-simulators
  const [masterKey, setMasterKey] = useState("INVESTIGATOR_MASTER_KEY_2026");
  const [activeStepTab, setActiveStepTab] = useState(null); // step modal view
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFolder, setSelectedFolder] = useState("Evidence");
  const [permMatrix, setPermMatrix] = useState({
    admin: { view: true, upload: true, edit: true, delete: true },
    investigator: { view: true, upload: true, edit: true, delete: false },
    lawyer: { view: true, upload: true, edit: false, delete: false },
    officer: { view: true, upload: true, edit: false, delete: false },
    viewer: { view: true, upload: false, edit: false, delete: false },
  });

  const togglePerm = (role, action) => {
    setPermMatrix((prev) => ({
      ...prev,
      [role]: { ...prev[role], [action]: !prev[role][action] },
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070e1b] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* ── Top Poster Header ── */}
      <header className="bg-gradient-to-r from-[#0b1d3a] via-[#102a52] to-[#0d2243] text-white border-b border-blue-900/50 px-4 sm:px-8 py-6 shadow-xl relative overflow-hidden">
        {/* Ambient subtle glow */}
        <div className="pointer-events-none absolute -top-24 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]" />
        
        <div className="max-w-[1500px] mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-white shadow-lg border border-blue-400/30 shrink-0">
              <Scale size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-blue-500/20 text-cyan-300 border border-blue-400/30">
                  Official SDMS Portal
                </span>
                <span className="text-xs text-blue-200/70 font-mono">sdms.gov.in</span>
              </div>
              <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white mt-1">
                Secure Digital Document Management System
              </h1>
              <p className="text-xs sm:text-sm text-blue-200/90 font-medium mt-0.5">
                for Legal and Investigation Documents — <span className="text-cyan-300 font-bold">Get Started in 12 Simple Steps</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 lg:self-center">
            <div className="text-right hidden xl:block">
              <div className="text-xs font-bold text-cyan-300 tracking-wider">
                Secure • Organized • Accessible • Accountable
              </div>
              <div className="text-[11px] text-blue-200/70 mt-0.5">
                Your documents. Our priority.
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <ThemeToggle />
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-slate-950 font-sans shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Enter Workspace</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── Subheader Notice & Quick Step Selector ── */}
      <div className="bg-white dark:bg-[#0a1628] border-b border-slate-200 dark:border-blue-950 px-4 sm:px-8 py-3 shadow-xs">
        <div className="max-w-[1500px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-slate-800 dark:text-white">Interactive Demonstration:</span>
            <span>Click any step below to test its functionality or jump to the dedicated page.</span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-blue-950 text-slate-700 dark:text-cyan-300 border border-slate-200 dark:border-blue-800/40">
              Default: White Theme
            </span>
            <span className="text-slate-400">|</span>
            <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-cyan-200 border border-blue-200 dark:border-blue-700/40">
              Toggle: Blue Vault
            </span>
          </div>
        </div>
      </div>

      {/* ── Main 12-Step Grid Layout (Exact Poster Layout) ── */}
      <main className="max-w-[1500px] mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

          {/* ══════════════════════════════════════════
              STEP 1: Open the System
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            {/* Step Badge & Header */}
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  1
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Open the System</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Go to the login page of the Secure Document Management System.
                  </p>
                </div>
              </div>
              <Link to="/login" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform" title="Go to Login Page">
                <ExternalLink size={15} />
              </Link>
            </div>

            {/* Step Content Preview: Split SDMS Gov Box */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              {/* Fake Browser URL */}
              <div className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 flex items-center gap-1.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                <Lock size={10} className="text-emerald-500" />
                <span>https://sdms.gov.in</span>
              </div>

              {/* Login Card Miniature */}
              <div className="rounded-xl border border-slate-200 dark:border-blue-800/60 bg-gradient-to-br from-white to-slate-50 dark:from-[#0d223d] dark:to-[#081528] p-3 shadow-inner">
                <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-200 dark:border-blue-800/40">
                  <div className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center">
                    <Scale size={13} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-900 dark:text-white block leading-none">SDMS Gov Vault</span>
                    <span className="text-[8px] text-slate-400 dark:text-slate-400 font-mono">Encrypted Gateway</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-[10px]">
                  <div>
                    <label className="text-[9px] font-semibold text-slate-500 dark:text-slate-400">Username / Email</label>
                    <input
                      type="text"
                      readOnly
                      value="officer.legal@sdms.gov.in"
                      className="w-full px-2 py-1 rounded bg-slate-100 dark:bg-[#07101f] border border-slate-200 dark:border-blue-900/40 text-slate-800 dark:text-slate-200 text-[10px]"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-semibold text-slate-500 dark:text-slate-400">Password</label>
                    <input
                      type="password"
                      readOnly
                      value="••••••••••••"
                      className="w-full px-2 py-1 rounded bg-slate-100 dark:bg-[#07101f] border border-slate-200 dark:border-blue-900/40 text-slate-800 dark:text-slate-200 text-[10px]"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-0.5 text-[9px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <input type="checkbox" defaultChecked className="rounded" /> Remember me
                    </span>
                    <span className="text-blue-600 dark:text-cyan-400">Forgot?</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-1.5 pt-1">
                <Link
                  to="/login"
                  className="flex-1 py-1.5 px-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold text-center shadow-xs cursor-pointer"
                >
                  Login
                </Link>
                <Link
                  to="/login"
                  className="py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-[#09182d] hover:bg-slate-200 dark:hover:bg-[#0f2444] border border-slate-200 dark:border-blue-800/40 text-blue-700 dark:text-cyan-300 text-[10px] font-semibold text-center cursor-pointer"
                >
                  Login with Master Key
                </Link>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 2: Master Key Login
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  2
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Master Key Login</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Enter the role-specific key required before access is granted.
                  </p>
                </div>
              </div>
              <Link to="/login" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-4 text-center">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-cyan-400 flex items-center justify-center mx-auto mt-1">
                <ShieldCheck size={22} />
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Required Master Key</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  Admin, investigator, lawyer and officer roles require their separate master key.
                </p>
              </div>

              <div className="flex justify-center">
                <input
                  type="text"
                  value={masterKey}
                  onChange={(e) => setMasterKey(e.target.value)}
                  className="w-full max-w-[170px] h-10 text-center font-bold text-[11px] rounded-lg bg-slate-50 dark:bg-[#071120] border-2 border-blue-500/40 focus:border-blue-600 text-slate-900 dark:text-cyan-300 outline-none shadow-xs"
                />
              </div>

              <div className="space-y-1.5">
                <button
                  onClick={() => navigate("/dashboard")}
                  className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md cursor-pointer transition-colors"
                >
                  Login
                </button>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 3: Dashboard Overview
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  3
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Dashboard Overview</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    After login, you'll see the dashboard with key information and quick actions.
                  </p>
                </div>
              </div>
              <Link to="/dashboard" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3 text-xs">
              {/* 2 Stat Cards */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40">
                  <div className="text-[10px] text-blue-700 dark:text-blue-300 font-semibold uppercase tracking-wider">Total Cases</div>
                  <div className="text-xl font-extrabold text-blue-900 dark:text-white mt-0.5">25</div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40">
                  <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold uppercase tracking-wider">Active Cases</div>
                  <div className="text-xl font-extrabold text-emerald-900 dark:text-white mt-0.5">12</div>
                </div>
              </div>

              {/* Recent Cases Preview */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Recent Cases</span>
                  <Link to="/cases" className="text-[10px] text-blue-600 dark:text-cyan-400 font-semibold hover:underline">
                    View All
                  </Link>
                </div>

                <div className="space-y-1.5">
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-blue-600 dark:text-cyan-400">CASE-2026-001</span>
                      <span className="text-[9px] text-slate-400">10-06-2026</span>
                    </div>
                    <div className="font-semibold text-slate-800 dark:text-white text-[11px] mt-0.5">
                      Financial Fraud Investigation
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-slate-500 mt-1">
                      <span className="px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-bold">Active</span>
                      <span>12 Documents</span>
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-blue-600 dark:text-cyan-400">CASE-2026-002</span>
                      <span className="text-[9px] text-slate-400">08-06-2026</span>
                    </div>
                    <div className="font-semibold text-slate-800 dark:text-white text-[11px] mt-0.5">
                      Cyber Crime Investigation
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-slate-500 mt-1">
                      <span className="px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-bold">Active</span>
                      <span>8 Documents</span>
                    </div>
                  </div>
                </div>
              </div>

              <Link
                to="/dashboard"
                className="w-full py-1.5 text-center text-xs font-semibold text-blue-600 dark:text-cyan-400 bg-blue-50 dark:bg-blue-950/40 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
              >
                Open Full Dashboard →
              </Link>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 4: Create a New Case
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  4
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Create a New Case</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Click on 'New Case' and fill in the details like case title, description, assigned officer, and dates.
                  </p>
                </div>
              </div>
              <Link to="/cases/create" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-2 text-[10px]">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Case Title *</label>
                <input
                  type="text"
                  readOnly
                  value="Financial Fraud Investigation"
                  className="w-full mt-0.5 px-2 py-1 rounded bg-slate-100 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  rows={2}
                  readOnly
                  value="Investigation related to financial fraud in a private company."
                  className="w-full mt-0.5 px-2 py-1 rounded bg-slate-100 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 text-slate-800 dark:text-slate-100 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Assigned To</label>
                  <select disabled className="w-full mt-0.5 px-2 py-1 rounded bg-slate-100 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 text-slate-800 dark:text-slate-100">
                    <option>Officer A</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Case Date</label>
                  <input
                    type="text"
                    readOnly
                    value="10-06-2026"
                    className="w-full mt-0.5 px-2 py-1 rounded bg-slate-100 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Status</label>
                <select disabled className="w-full mt-0.5 px-2 py-1 rounded bg-slate-100 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 text-slate-800 dark:text-slate-100">
                  <option>Active</option>
                </select>
              </div>

              <div className="flex gap-2 pt-1">
                <button type="button" className="flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                  Cancel
                </button>
                <Link
                  to="/cases/create"
                  className="flex-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-center shadow-xs cursor-pointer"
                >
                  Create
                </Link>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 5: Upload Documents
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  5
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Upload Documents</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Go to the case and upload your legal or investigation documents (PDF, images, Word, etc.).
                  </p>
                </div>
              </div>
              <Link to="/cases/CASE-2026-001" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              {/* Header: Case: CASE-2026-001 [Active] */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-blue-900/40">
                <div className="font-bold text-xs text-slate-900 dark:text-white">
                  Case: <span className="text-blue-600 dark:text-cyan-400 font-mono">CASE-2026-001</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                  Active
                </span>
              </div>

              {/* Tabs: Documents, Evidence, Timeline, Notes */}
              <div className="flex border-b border-slate-200 dark:border-blue-900/40 text-[10px] font-semibold gap-2">
                <span className="text-blue-600 dark:text-cyan-400 border-b-2 border-blue-600 dark:border-cyan-400 pb-1">
                  Documents
                </span>
                <span className="text-slate-400 hover:text-slate-600 pb-1 cursor-pointer">Evidence</span>
                <span className="text-slate-400 hover:text-slate-600 pb-1 cursor-pointer">Timeline</span>
                <span className="text-slate-400 hover:text-slate-600 pb-1 cursor-pointer">Notes</span>
              </div>

              {/* Drag and Drop Zone */}
              <div className="p-4 rounded-xl border-2 border-dashed border-blue-300 dark:border-blue-700/60 bg-blue-50/50 dark:bg-blue-950/20 text-center flex flex-col items-center justify-center">
                <UploadCloud size={24} className="text-blue-600 dark:text-cyan-400 mb-1" />
                <div className="text-[11px] font-bold text-slate-800 dark:text-white">
                  Drag & drop files here
                </div>
                <div className="text-[9px] text-slate-500 my-1">or</div>
                <Link
                  to="/documents/upload"
                  className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold shadow-xs cursor-pointer"
                >
                  Browse Files
                </Link>
                <div className="text-[8px] text-slate-400 mt-2 font-mono">
                  Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 50MB)
                </div>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 6: Organize & Categorize
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  6
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Organize & Categorize</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Categorize documents and manage them in folders for better organization.
                  </p>
                </div>
              </div>
              <Link to="/documents" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-3 flex-1 flex flex-col justify-between space-y-2 text-[10px]">
              <div className="grid grid-cols-2 gap-2 flex-1">
                {/* Left Folder Tree */}
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 space-y-1">
                  <div className="font-bold text-[10px] text-slate-700 dark:text-slate-300 mb-1">Documents</div>
                  
                  <div className="flex items-center justify-between px-1.5 py-0.5 rounded hover:bg-slate-200 dark:hover:bg-blue-900/30 cursor-pointer">
                    <span className="text-amber-500">📁 FIR</span>
                    <span className="text-[9px] text-slate-400">2 files</span>
                  </div>

                  <div className="bg-blue-100/50 dark:bg-blue-900/40 rounded px-1.5 py-0.5 text-blue-700 dark:text-cyan-300 font-semibold cursor-pointer">
                    <div className="flex items-center justify-between">
                      <span>📂 Evidence</span>
                      <span className="text-[9px]">5 files</span>
                    </div>
                    <div className="pl-3 space-y-0.5 mt-1 font-normal text-slate-600 dark:text-slate-300 text-[9px]">
                      <div>📁 Photos (3 files)</div>
                      <div>📁 Reports (2 files)</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-1.5 py-0.5 rounded hover:bg-slate-200 dark:hover:bg-blue-900/30 cursor-pointer">
                    <span className="text-amber-500">📁 Witness Statement</span>
                    <span className="text-[9px] text-slate-400">3 files</span>
                  </div>

                  <div className="flex items-center justify-between px-1.5 py-0.5 rounded hover:bg-slate-200 dark:hover:bg-blue-900/30 cursor-pointer">
                    <span className="text-amber-500">📁 Court Orders</span>
                    <span className="text-[9px] text-slate-400">1 file</span>
                  </div>
                </div>

                {/* Right Document Upload Preview */}
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 flex flex-col justify-between">
                  <div>
                    <div className="font-bold text-[10px] text-slate-700 dark:text-slate-300 mb-1.5">Upload Document</div>
                    <div className="space-y-1.5 text-[9px]">
                      <div className="flex items-center gap-1.5 p-1 rounded bg-white dark:bg-[#0d223d] border border-slate-200 dark:border-blue-900/40">
                        <span className="px-1 py-0.2 rounded bg-rose-100 text-rose-700 font-bold text-[8px]">PDF</span>
                        <div className="truncate flex-1 font-medium">Evidence_Report.pdf</div>
                        <span className="text-slate-400 font-mono text-[8px]">2.4 MB</span>
                      </div>

                      <div className="flex items-center gap-1.5 p-1 rounded bg-white dark:bg-[#0d223d] border border-slate-200 dark:border-blue-900/40">
                        <span className="px-1 py-0.2 rounded bg-blue-100 text-blue-700 font-bold text-[8px]">IMG</span>
                        <div className="truncate flex-1 font-medium">Photo_01.jpg</div>
                        <span className="text-slate-400 font-mono text-[8px]">1.2 MB</span>
                      </div>

                      <div className="flex items-center gap-1.5 p-1 rounded bg-white dark:bg-[#0d223d] border border-slate-200 dark:border-blue-900/40">
                        <span className="px-1 py-0.2 rounded bg-rose-100 text-rose-700 font-bold text-[8px]">PDF</span>
                        <div className="truncate flex-1 font-medium">Bank_Statement.pdf</div>
                        <span className="text-slate-400 font-mono text-[8px]">1.1 MB</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => alert("Simulated: Upload complete into Evidence category!")}
                    className="w-full mt-2 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[10px] shadow-xs cursor-pointer"
                  >
                    Upload
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 7: Search & Find
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  7
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Search & Find</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Use filters like case ID, document name, date, category or keywords to find files quickly.
                  </p>
                </div>
              </div>
              <Link to="/documents" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-3 flex-1 flex flex-col justify-between space-y-2 text-[10px]">
              {/* Search Bar */}
              <div className="flex gap-1">
                <div className="relative flex-1">
                  <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by case ID, doc name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-6 pr-2 py-1 rounded bg-slate-100 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 text-slate-800 dark:text-slate-200 text-[10px]"
                  />
                </div>
                <button className="px-2 py-1 rounded bg-blue-600 text-white font-bold text-[10px]">Search</button>
              </div>

              {/* Filters row */}
              <div className="grid grid-cols-3 gap-1 text-[9px]">
                <select className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 text-slate-700 dark:text-slate-300">
                  <option>All Cases</option>
                  <option>CASE-2026-001</option>
                </select>
                <select className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 text-slate-700 dark:text-slate-300">
                  <option>Categories</option>
                  <option>FIR</option>
                  <option>Evidence</option>
                </select>
                <select className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 text-slate-700 dark:text-slate-300">
                  <option>Date Range</option>
                </select>
              </div>

              {/* Micro Table */}
              <div className="border border-slate-200 dark:border-blue-900/40 rounded-lg overflow-hidden">
                <table className="w-full text-left text-[9px]">
                  <thead className="bg-slate-100 dark:bg-[#081528] border-b border-slate-200 dark:border-blue-900/40 font-bold text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="p-1">Name</th>
                      <th className="p-1">Category</th>
                      <th className="p-1">Case ID</th>
                      <th className="p-1 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-blue-900/30 text-slate-800 dark:text-slate-200">
                    <tr>
                      <td className="p-1 truncate max-w-[70px]">FIR.pdf</td>
                      <td className="p-1"><span className="px-1 rounded bg-rose-100 text-rose-700 font-bold text-[8px]">FIR</span></td>
                      <td className="p-1 font-mono text-[8px]">CASE-001</td>
                      <td className="p-1 text-right">
                        <Link to="/documents/preview" className="text-blue-600 hover:underline">👁️</Link>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-1 truncate max-w-[70px]">Bank_Stmt.pdf</td>
                      <td className="p-1"><span className="px-1 rounded bg-blue-100 text-blue-700 font-bold text-[8px]">Evidence</span></td>
                      <td className="p-1 font-mono text-[8px]">CASE-001</td>
                      <td className="p-1 text-right">
                        <Link to="/documents/preview" className="text-blue-600 hover:underline">👁️</Link>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-1 truncate max-w-[70px]">Witness.pdf</td>
                      <td className="p-1"><span className="px-1 rounded bg-cyan-100 text-cyan-800 font-bold text-[8px]">Witness</span></td>
                      <td className="p-1 font-mono text-[8px]">CASE-002</td>
                      <td className="p-1 text-right">
                        <Link to="/documents/preview" className="text-blue-600 hover:underline">👁️</Link>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 8: View & Manage Documents
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  8
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">View & Manage Documents</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Preview documents, download, share, add versions or set access permissions.
                  </p>
                </div>
              </div>
              <Link to="/documents/preview" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            {/* Document Viewer Simulator with CONFIDENTIAL stamp */}
            <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
              {/* Viewer Toolbar */}
              <div className="flex items-center justify-between px-2 py-1 rounded bg-slate-800 text-white text-[9px] font-mono">
                <span className="truncate max-w-[90px] font-sans font-bold">Evidence_Report.pdf</span>
                <div className="flex items-center gap-2">
                  <span>1 / 12</span>
                  <span>100%</span>
                  <Download size={10} className="cursor-pointer" />
                </div>
              </div>

              {/* Forensic Document Canvas */}
              <div className="relative p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shadow-sm text-[9px] overflow-hidden">
                <div className="text-center font-bold text-[10px] tracking-wider text-slate-900 dark:text-white border-b pb-1">
                  FORENSIC LAB REPORT
                </div>
                <div className="text-right text-[8px] font-mono text-slate-500 mt-1">
                  Case No: CASE-2026-001
                </div>

                <div className="space-y-0.5 mt-1 font-mono text-[8px] text-slate-700 dark:text-slate-300">
                  <div>Sample ID : <span className="font-bold">EV-001</span></div>
                  <div>Collected Date : 10-06-2026</div>
                  <div>Analysis Result : <span className="text-emerald-600 dark:text-emerald-400 font-bold">Match Found</span></div>
                  <div>Remarks : Evidence is valid</div>
                </div>

                {/* Large Red CONFIDENTIAL Stamp */}
                <div className="absolute bottom-2 right-2 border-2 border-rose-600 text-rose-600 font-extrabold text-[11px] px-2 py-0.5 rounded tracking-widest uppercase rotate-[-12deg] opacity-85 pointer-events-none select-none">
                  CONFIDENTIAL
                </div>
              </div>

              <Link
                to="/documents/preview"
                className="w-full py-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[10px] shadow-xs cursor-pointer block"
              >
                Open Full Forensic Viewer (12 Pages)
              </Link>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 9: Track Activity & Audit Logs
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  9
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Track Activity & Audit Logs</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    View who accessed, uploaded, edited or downloaded each document with timestamps.
                  </p>
                </div>
              </div>
              <Link to="/audit" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
              <div className="flex justify-between items-center text-[10px]">
                <span className="font-bold text-slate-800 dark:text-white">Recent Activity</span>
                <Link to="/audit" className="text-blue-600 dark:text-cyan-400 font-semibold hover:underline">View All</Link>
              </div>

              {/* Exact Timeline from infographic */}
              <div className="space-y-1.5 text-[9px]">
                <div className="flex items-center gap-2 p-1.5 rounded bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                  <div className="w-5 h-5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center shrink-0">
                    <Lock size={10} />
                  </div>
                  <div className="flex-1 truncate">
                    <span className="font-mono text-slate-500">10:32 AM</span> • <span className="font-semibold text-slate-800 dark:text-white">Officer A</span> uploaded Evidence_Report.pdf
                  </div>
                </div>

                <div className="flex items-center gap-2 p-1.5 rounded bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                  <div className="w-5 h-5 rounded bg-blue-100 dark:bg-blue-950 text-blue-600 flex items-center justify-center shrink-0">
                    <Eye size={10} />
                  </div>
                  <div className="flex-1 truncate">
                    <span className="font-mono text-slate-500">10:35 AM</span> • <span className="font-semibold text-slate-800 dark:text-white">Officer B</span> viewed Evidence_Report.pdf
                  </div>
                </div>

                <div className="flex items-center gap-2 p-1.5 rounded bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                  <div className="w-5 h-5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center shrink-0">
                    <Download size={10} />
                  </div>
                  <div className="flex-1 truncate">
                    <span className="font-mono text-slate-500">11:10 AM</span> • <span className="font-semibold text-slate-800 dark:text-white">Officer B</span> downloaded Evidence_Report.pdf
                  </div>
                </div>

                <div className="flex items-center gap-2 p-1.5 rounded bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                  <div className="w-5 h-5 rounded bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center shrink-0">
                    <UploadCloud size={10} />
                  </div>
                  <div className="flex-1 truncate">
                    <span className="font-mono text-slate-500">11:20 AM</span> • <span className="font-semibold text-slate-800 dark:text-white">Officer A</span> uploaded new version
                  </div>
                </div>
              </div>

              <div className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <ShieldCheck size={11} />
                <span>SHA-256 Tamper-Proof Audit Blockchain Active</span>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 10: Maintain Evidence Chain of Custody
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  10
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Maintain Evidence Chain of Custody</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Track evidence movement from collection to storage, handling and analysis.
                  </p>
                </div>
              </div>
              <Link to="/chain-of-custody" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-3 flex-1 flex flex-col justify-between space-y-2 text-[10px]">
              {/* Evidence details card */}
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 border border-slate-300 dark:border-slate-700">
                  <Smartphone size={20} className="text-blue-600 dark:text-cyan-400" />
                </div>
                <div className="text-[9px] space-y-0.5 font-mono">
                  <div>Evidence ID: <span className="font-bold text-blue-600 dark:text-cyan-400">EV-001</span></div>
                  <div>Description: Digital device (Mobile Phone)</div>
                  <div>Collected Date: 10-06-2026</div>
                  <div>Current Location: <span className="text-emerald-600 dark:text-emerald-400 font-bold">Evidence Locker</span></div>
                </div>
              </div>

              {/* Vertical Custody Timeline */}
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40">
                <div className="text-[9px] font-bold text-slate-700 dark:text-slate-300 mb-1.5">Chain of Custody</div>
                <div className="space-y-1.5 pl-2 border-l-2 border-blue-500 text-[9px]">
                  <div>
                    <span className="font-mono font-bold text-slate-500">10-06-2026</span> • Collected by Officer A
                  </div>
                  <div>
                    <span className="font-mono font-bold text-slate-500">11-06-2026</span> • Transferred to Lab (Officer B)
                  </div>
                  <div>
                    <span className="font-mono font-bold text-slate-500">12-06-2026</span> • Returned to Evidence Locker
                  </div>
                </div>
              </div>

              <Link
                to="/chain-of-custody"
                className="w-full py-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[10px] shadow-xs cursor-pointer block"
              >
                Open Custody Verification Ledger
              </Link>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 11: Set Permissions & Share
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  11
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Set Permissions & Share</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Manage user roles and give specific permissions. Set temporary access if needed.
                  </p>
                </div>
              </div>
              <Link to="/permissions" className="text-blue-600 dark:text-cyan-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-3 flex-1 flex flex-col justify-between space-y-2 text-[10px]">
              <div className="text-[9px] font-bold text-slate-800 dark:text-white">Access Permissions</div>

              {/* RBAC Matrix */}
              <div className="border border-slate-200 dark:border-blue-900/40 rounded-lg overflow-hidden">
                <table className="w-full text-[9px] text-left">
                  <thead className="bg-slate-100 dark:bg-[#081528] border-b border-slate-200 dark:border-blue-900/40 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="p-1">Role</th>
                      <th className="p-1 text-center">View</th>
                      <th className="p-1 text-center">Upload</th>
                      <th className="p-1 text-center">Edit</th>
                      <th className="p-1 text-center">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-blue-900/30">
                    {["admin", "investigator", "lawyer", "officer", "viewer"].map((role) => (
                      <tr key={role} className="hover:bg-slate-50 dark:hover:bg-blue-950/30">
                        <td className="p-1 font-semibold capitalize">{role}</td>
                        {["view", "upload", "edit", "delete"].map((action) => (
                          <td key={action} className="p-1 text-center">
                            <input
                              type="checkbox"
                              checked={permMatrix[role][action]}
                              onChange={() => togglePerm(role, action)}
                              className="rounded text-blue-600 cursor-pointer"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Temporary Access Row */}
              <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 flex items-center justify-between text-[9px]">
                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <Calendar size={10} />
                  <span>Expires on: <span className="font-mono font-bold text-blue-600 dark:text-cyan-400">15-06-2026</span></span>
                </div>
                <button
                  onClick={() => alert("Temporary access permissions saved until 15-06-2026!")}
                  className="px-2 py-0.5 rounded bg-blue-600 text-white font-bold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              STEP 12: Start Working & Stay Secure
              ══════════════════════════════════════════ */}
          <div className="bg-white dark:bg-[#0c1c33] rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
            <div className="p-4 border-b border-slate-100 dark:border-blue-900/40 bg-slate-50/50 dark:bg-[#091527] flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  12
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Start Working & Stay Secure</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    Your documents are now safely stored, organized and ready for use.
                  </p>
                </div>
              </div>
              <Link to="/ready" className="text-emerald-600 dark:text-emerald-400 hover:scale-110 transition-transform">
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3 text-center">
              {/* Green checkmark circle */}
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30">
                <CheckCircle2 size={28} />
              </div>

              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">You're All Set!</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Your legal and investigation documents are now securely managed.
                </p>
              </div>

              {/* 4 Feature Badges */}
              <div className="grid grid-cols-2 gap-1.5 text-[9px] font-bold">
                <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 text-blue-700 dark:text-cyan-300 flex items-center gap-1 justify-center">
                  <Shield size={10} /> Secure Access
                </div>
                <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 text-blue-700 dark:text-cyan-300 flex items-center gap-1 justify-center">
                  <FolderTree size={10} /> Organized Files
                </div>
                <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 text-blue-700 dark:text-cyan-300 flex items-center gap-1 justify-center">
                  <History size={10} /> Full Audit Trail
                </div>
                <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 text-blue-700 dark:text-cyan-300 flex items-center gap-1 justify-center">
                  <Lock size={10} /> Total Control
                </div>
              </div>

              <Link
                to="/dashboard"
                className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-lg text-xs shadow-md cursor-pointer block"
              >
                Go to Live Dashboard
              </Link>
            </div>
          </div>

        </div>
      </main>

      {/* ── Bottom Feature Banner (Matching the Infographic Base) ── */}
      <footer className="mt-12 bg-white dark:bg-[#071325] border-t border-slate-200 dark:border-blue-900/50 px-4 sm:px-8 py-8 transition-colors duration-300">
        <div className="max-w-[1500px] mx-auto flex flex-col xl:flex-row items-center justify-between gap-6">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md">
              <Scale size={22} />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                Secure Digital Document Management System
              </div>
              <div className="text-[11px] text-slate-500 dark:text-blue-300/70">
                for Legal and Investigation Documents
              </div>
            </div>
          </div>

          {/* 6 Platform Capabilities */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-1.5">
              <Lock size={14} className="text-blue-600 dark:text-cyan-400" />
              <span>Encryption & Data Security</span>
            </div>
            <div className="flex items-center gap-1.5">
              <UserCheck size={14} className="text-blue-600 dark:text-cyan-400" />
              <span>Role-Based Access Control</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FileSignature size={14} className="text-blue-600 dark:text-cyan-400" />
              <span>Digital Signature</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Server size={14} className="text-blue-600 dark:text-cyan-400" />
              <span>Backup & Recovery</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bell size={14} className="text-blue-600 dark:text-cyan-400" />
              <span>Notifications & Alerts</span>
            </div>
            <div className="flex items-center gap-1.5">
              <BarChart3 size={14} className="text-blue-600 dark:text-cyan-400" />
              <span>Reports & Analytics</span>
            </div>
          </div>

          {/* Right Action CTA */}
          <Link
            to="/dashboard"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 cursor-pointer shrink-0"
          >
            <span>Manage Documents with Confidence</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default MasterStepGuidePage;
