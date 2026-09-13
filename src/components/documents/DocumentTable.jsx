import React from "react";
import { Link } from "react-router-dom";
import { FileText, Eye, Download, Trash2, FolderOpen } from "lucide-react";
import { formatDate, formatFileSize } from "../../utils/formatDate";

export const DocumentTable = ({ documents, onPreview, onDelete }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800/60 dark:text-emerald-400";
      case "Pending Review":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-400";
      case "Confidential":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:border-rose-800/60 dark:text-rose-400";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800/60 dark:border-zinc-700/60 dark:text-zinc-400";
    }
  };

  if (!documents || documents.length === 0) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-12 text-center shadow-md">
        <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
          <FolderOpen size={28} />
        </div>
        <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          No Legal Documents in Repository
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-5">
          Your vault is currently empty. Upload pleading records, discovery exhibits, or contracts to begin indexing.
        </p>
        <Link
          to="/documents/upload"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/30 cursor-pointer"
        >
          <FileText size={15} />
          <span>Upload First Document</span>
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
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Document Name</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Matter / Docket</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Category</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Format</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Status</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px]">Date Filed</th>
              <th className="py-3.5 px-5 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[11px] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-blue-900/30">
            {documents.map((doc) => (
              <tr
                key={doc.id}
                className="hover:bg-slate-50 dark:hover:bg-blue-950/30 transition-colors"
              >
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                      <FileText size={16} />
                    </div>
                    <div>
                      <Link
                        to={`/documents/${doc.id}`}
                        className="font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 transition-colors block text-xs"
                      >
                        {doc.title}
                      </Link>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                        Filer: {doc.author}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-5 font-medium text-slate-700 dark:text-slate-200">
                  {doc.caseTitle || "General Practice"}
                </td>
                <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">
                  {doc.category}
                </td>
                <td className="py-3.5 px-5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  {doc.fileType} ({formatFileSize(doc.fileSize)})
                </td>
                <td className="py-3.5 px-5">
                  <span className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(doc.status)}`}>
                    {doc.status}
                  </span>
                </td>
                <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">
                  {formatDate(doc.uploadedAt)}
                </td>
                <td className="py-3.5 px-5 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      onClick={() => onPreview && onPreview(doc)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Preview"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      onClick={() => alert(`Downloading ${doc.title}...`)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Download"
                    >
                      <Download size={15} />
                    </button>
                    {onDelete && (
                      <button
                        onClick={() => onDelete(doc)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Archive"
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

export default DocumentTable;
