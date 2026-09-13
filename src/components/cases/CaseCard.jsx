import React from "react";
import { Link } from "react-router-dom";
import { Briefcase, Calendar, Scale, UserCheck, ArrowRight, FileText } from "lucide-react";
import { formatDate } from "../../utils/formatDate";

export const CaseCard = ({ caseItem }) => {
  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "Urgent":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:border-rose-800/60 dark:text-rose-400";
      case "High":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-400";
      case "Medium":
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:border-blue-800/60 dark:text-blue-400";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800/60 dark:border-zinc-700/60 dark:text-zinc-400";
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "In Trial":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:border-rose-800/60 dark:text-rose-400";
      case "Discovery":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-400";
      case "Active":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800/60 dark:text-emerald-400";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800/60 dark:border-zinc-700/60 dark:text-zinc-400";
    }
  };

  return (
    <div className="flex flex-col glass-card-interactive rounded-2xl p-5 shadow-lg group">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span className="font-mono text-[11px] text-blue-600 dark:text-cyan-400 font-bold block">
            {caseItem.caseNumber}
          </span>
          <span className={`inline-block px-2 py-0.5 mt-1 rounded-md border text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(caseItem.status)}`}>
            {caseItem.status}
          </span>
        </div>
        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${getPriorityBadge(caseItem.priority)}`}>
          {caseItem.priority}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 mb-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug mb-1">
          <Link to={`/cases/${caseItem.id}`}>
            {caseItem.title}
          </Link>
        </h4>

        <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2">
          Client: {caseItem.clientName}
        </div>

        <p className="text-xs text-slate-600 dark:text-zinc-300 line-clamp-2 leading-relaxed mb-4">
          {caseItem.description || "No docket briefing summary filed."}
        </p>

        <div className="space-y-1.5 text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
          <div className="flex items-center gap-1.5 truncate">
            <Scale size={13} className="shrink-0 text-slate-400 dark:text-zinc-500" />
            <span className="truncate">{caseItem.court}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <UserCheck size={13} className="text-slate-400 dark:text-zinc-500" />
            <span>Lead: {caseItem.leadAttorney}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar size={13} className="text-slate-400 dark:text-zinc-500" />
            <span>Filing: {formatDate(caseItem.filingDate)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-slate-200 dark:border-zinc-800/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 font-medium">
          <FileText size={14} />
          <span>{caseItem.documentsCount || 0} filings</span>
        </div>

        <Link
          to={`/cases/${caseItem.id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline transition-colors"
        >
          <span>Docket Room</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
};

export default CaseCard;
