import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Globe,
  KeyRound,
  LayoutDashboard,
  FolderPlus,
  UploadCloud,
  FolderTree,
  Search,
  FileCheck2,
  History,
  ShieldCheck,
  Lock,
  CheckCircle2,
  ChevronRight,
  Compass
} from "lucide-react";

export const STEPS_DATA = [
  { step: 1, title: "Open System", path: "/login", icon: Globe, desc: "sdms.gov.in portal" },
  { step: 2, title: "Master Key Login", path: "/login", icon: KeyRound, desc: "Role key gate" },
  { step: 3, title: "Dashboard", path: "/dashboard", icon: LayoutDashboard, desc: "25 Total / 12 Active" },
  { step: 4, title: "Create Case", path: "/cases/create", icon: FolderPlus, desc: "Financial Fraud Inv." },
  { step: 5, title: "Upload Docs", path: "/cases/CASE-2026-001", icon: UploadCloud, desc: "Drag & drop files" },
  { step: 6, title: "Organize", path: "/documents?tab=folders", icon: FolderTree, desc: "FIR & Evidence folders" },
  { step: 7, title: "Search & Find", path: "/documents?tab=search", icon: Search, desc: "Multi-filter search" },
  { step: 8, title: "Forensic Report", path: "/documents/preview", icon: FileCheck2, desc: "EV-001 Confidential" },
  { step: 9, title: "Audit Trail", path: "/audit", icon: History, desc: "Officer A/B timestamps" },
  { step: 10, title: "Chain of Custody", path: "/chain-of-custody", icon: ShieldCheck, desc: "Mobile Phone EV-001" },
  { step: 11, title: "Permissions", path: "/permissions", icon: Lock, desc: "RBAC Role Matrix" },
  { step: 12, title: "Stay Secure", path: "/ready", icon: CheckCircle2, desc: "You're All Set!" },
];

export const StepFlowNavigator = () => {
  const location = useLocation();

  const getCurrentStep = () => {
    const path = location.pathname;
    const search = location.search;

    if (path.includes("/ready")) return 12;
    if (path.includes("/permissions")) return 11;
    if (path.includes("/chain-of-custody")) return 10;
    if (path.includes("/audit")) return 9;
    if (path.includes("/documents/preview") || path.includes("/preview")) return 8;
    if (path.includes("/documents") && search.includes("search")) return 7;
    if (path.includes("/documents") && search.includes("folder")) return 6;
    if (path.includes("/documents")) return 6;
    if (path.includes("/cases/create")) return 4;
    if (path.includes("/cases/")) return 5;
    if (path.includes("/dashboard")) return 3;
    if (path.includes("/login")) return 1;
    return 3;
  };

  const currentStepNum = getCurrentStep();

  return (
    <div className="w-full bg-white dark:bg-[#0c1c33] border-b border-slate-200 dark:border-blue-900/40 px-3 sm:px-6 py-2.5 transition-colors duration-300 shadow-sm sticky top-[64px] z-20">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            <Compass size={16} />
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white hidden md:inline">
            12-Step Legal Workflow:
          </span>
          <Link
            to="/steps"
            className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
          >
            <span>Step {currentStepNum} of 12</span>
            <ChevronRight size={14} />
          </Link>
        </div>

        {/* Scrollable steps pills */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none scroll-smooth">
          {STEPS_DATA.map((s) => {
            const isActive = currentStepNum === s.step;
            const isCompleted = currentStepNum > s.step;

            return (
              <Link
                key={s.step}
                to={s.path}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md ring-2 ring-blue-400/50"
                    : isCompleted
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60 hover:bg-emerald-100"
                    : "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.08]"
                }`}
                title={`Step ${s.step}: ${s.title} — ${s.desc}`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-extrabold shrink-0 ${
                    isActive
                      ? "bg-white text-blue-700 shadow-xs"
                      : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-300 dark:bg-slate-700 text-slate-800 dark:text-white"
                  }`}
                >
                  {s.step}
                </span>
                <span className="text-xs whitespace-nowrap">{s.title}</span>
              </Link>
            );
          })}
        </div>

        {/* View full grid button */}
        <Link
          to="/steps"
          className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-blue-950/60 text-slate-800 dark:text-cyan-300 hover:bg-slate-200 dark:hover:bg-blue-900/60 border border-slate-300 dark:border-blue-800/60 transition-all hidden lg:inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <span>Poster Grid</span>
        </Link>
      </div>
    </div>
  );
};

export default StepFlowNavigator;
