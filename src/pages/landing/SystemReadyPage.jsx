import React from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Shield,
  FolderTree,
  History,
  Lock,
  ArrowRight,
  Scale,
  UserCheck,
  FileSignature,
  Server,
  Bell,
  BarChart3,
  Compass,
  FileText
} from "lucide-react";
import BackButton from "../../components/common/BackButton";

export const SystemReadyPage = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-entrance">
      {/* ── Top Header ── */}
      <div className="flex items-center justify-between">
        <BackButton to="/dashboard" label="Back to Dashboard" />
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center">
            12
          </span>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Step 12: Start Working & Stay Secure
          </span>
        </div>
      </div>

      {/* ── Center Completion Card (Step 12 Exact Infographic Replica) ── */}
      <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-8 sm:p-14 text-center shadow-xl space-y-6">
        {/* Large Green Checkmark */}
        <div className="w-20 h-20 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/30 animate-pulse">
          <CheckCircle2 size={46} />
        </div>

        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            You're All Set!
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
            Your legal and investigation documents are now safely stored, organized and ready for use.
          </p>
        </div>

        {/* 4 Security Badges Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 text-center space-y-2 hover:border-blue-500 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-cyan-400 flex items-center justify-center mx-auto">
              <Shield size={20} />
            </div>
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">Secure Access</div>
            <div className="text-[10px] text-slate-500">Master Key & Zero Knowledge</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 text-center space-y-2 hover:border-blue-500 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-cyan-400 flex items-center justify-center mx-auto">
              <FolderTree size={20} />
            </div>
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">Organized Files</div>
            <div className="text-[10px] text-slate-500">Structured Legal Folders</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 text-center space-y-2 hover:border-blue-500 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-cyan-400 flex items-center justify-center mx-auto">
              <History size={20} />
            </div>
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">Full Audit Trail</div>
            <div className="text-[10px] text-slate-500">SHA-256 Timestamps</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 text-center space-y-2 hover:border-blue-500 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-cyan-400 flex items-center justify-center mx-auto">
              <Lock size={20} />
            </div>
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">Total Control</div>
            <div className="text-[10px] text-slate-500">Granular RBAC Policies</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Manage Documents with Confidence</span>
            <ArrowRight size={15} />
          </Link>

          <Link
            to="/steps"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass size={15} />
            <span>Replay 12-Step Visual Flow</span>
          </Link>
        </div>
      </div>

      {/* ── Bottom Feature Highlights (From Infographic Base) ── */}
      <div className="rounded-3xl bg-slate-50 dark:bg-[#071325] border border-slate-200 dark:border-blue-900/50 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
            <Scale size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Secure Digital Document Management System
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-300/70">
              for Legal and Investigation Documents
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40">
            <Lock size={15} className="text-blue-600 dark:text-cyan-400 shrink-0" />
            <span>Encryption & Data Security</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40">
            <UserCheck size={15} className="text-blue-600 dark:text-cyan-400 shrink-0" />
            <span>Role-Based Access Control</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40">
            <FileSignature size={15} className="text-blue-600 dark:text-cyan-400 shrink-0" />
            <span>Digital Signature</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40">
            <Server size={15} className="text-blue-600 dark:text-cyan-400 shrink-0" />
            <span>Backup & Recovery</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40">
            <Bell size={15} className="text-blue-600 dark:text-cyan-400 shrink-0" />
            <span>Notifications & Alerts</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40">
            <BarChart3 size={15} className="text-blue-600 dark:text-cyan-400 shrink-0" />
            <span>Reports & Analytics</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemReadyPage;
