import React from "react";
import { Link } from "react-router-dom";
import { FileText, Download, Eye, Calendar, User, Tag } from "lucide-react";
import { formatDate, formatFileSize } from "../../utils/formatDate";

export const DocumentCard = ({ document, onPreview, onDelete }) => {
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

  return (
    <div className="flex flex-col glass-card-interactive rounded-2xl p-5 shadow-lg group">
      {/* Card Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <FileText size={20} />
          </div>
          <div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 block font-semibold">
              {document.fileType || "PDF"} • {formatFileSize(document.fileSize)}
            </span>
            <span className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(document.status)}`}>
              {document.status}
            </span>
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="flex-1 mb-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug mb-1.5">
          <Link to={`/documents/${document.id}`}>
            {document.title}
          </Link>
        </h4>

        <p className="text-xs text-slate-600 dark:text-zinc-300 line-clamp-2 mb-3 leading-relaxed">
          {document.summary || "No executive summary recorded for this legal instrument."}
        </p>

        <div className="space-y-1 text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
          <div className="flex items-center gap-1.5">
            <Calendar size={13} className="text-slate-400 dark:text-zinc-500" />
            <span>Uploaded: {formatDate(document.uploadedAt)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <User size={13} className="text-slate-400 dark:text-zinc-500" />
            <span>Filer: {document.author}</span>
          </div>
        </div>

        {document.tags && document.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {document.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="pt-3 border-t border-slate-200 dark:border-zinc-800/80 flex items-center justify-between">
        <Link
          to={`/documents/${document.id}`}
          className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline transition-colors"
        >
          View Details &rarr;
        </Link>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onPreview && onPreview(document)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            title="Preview"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => alert(`Downloading verified legal file: ${document.title}`)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            title="Download"
          >
            <Download size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentCard;
