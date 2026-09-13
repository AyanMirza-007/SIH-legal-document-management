import React from "react";
import { Link } from "react-router-dom";
import { Briefcase, ArrowUpRight, Trash2 } from "lucide-react";
import { formatDate } from "../../utils/formatDate";

export const CaseTable = ({ cases, onDelete }) => {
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

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "Urgent":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:border-rose-800/60 dark:text-rose-400";
      case "High":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-400";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800/60 dark:border-zinc-700/60 dark:text-zinc-400";
    }
  };

  if (!cases || cases.length === 0) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-12 text-center shadow-md">
        <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
          <Briefcase size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          No Active Litigation Matters
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-5">
          There are no case dockets registered in your workspace. Initiate a new matter to start tracking dockets and court filings.
        </p>
        <Link
          to="/cases/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/30 cursor-pointer"
        >
          <Briefcase size={15} />
          <span>Open First Matter</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden shadow-lg bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100/90 dark:bg-[#071120] border-b border-slate-200 dark:border-blue-900/40">
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Docket / Case #</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Matter Caption</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Client Represented</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Court / Jurisdiction</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Lead Counsel</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Priority</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Status</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-blue-900/30">
            {cases.map((c) => (
              <tr
                key={c.id}
                className="hover:bg-slate-50 dark:hover:bg-blue-950/30 transition-colors"
              >
                <td className="py-3.5 px-5 font-mono text-blue-600 dark:text-cyan-400 font-bold text-xs">
                  {c.caseNumber}
                </td>
                <td className="py-3.5 px-5">
                  <Link
                    to={`/cases/${c.id}`}
                    className="font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 transition-colors block text-xs"
                  >
                    {c.title}
                  </Link>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    Filing: {formatDate(c.filingDate)}
                  </span>
                </td>
                <td className="py-3.5 px-5 font-semibold text-slate-800 dark:text-slate-200">
                  {c.clientName}
                </td>
                <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">
                  {c.court}
                </td>
                <td className="py-3.5 px-5 font-medium text-slate-700 dark:text-slate-200">
                  {c.leadAttorney}
                </td>
                <td className="py-3.5 px-5">
                  <span className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${getPriorityBadge(c.priority)}`}>
                    {c.priority}
                  </span>
                </td>
                <td className="py-3.5 px-5">
                  <span className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(c.status)}`}>
                    {c.status}
                  </span>
                </td>
                <td className="py-3.5 px-5 text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      to={`/cases/${c.id}`}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
                      title="View Docket"
                    >
                      <ArrowUpRight size={15} />
                    </Link>
                    {onDelete && (
                      <button
                        onClick={() => onDelete(c)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Archive Case"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CaseTable;
