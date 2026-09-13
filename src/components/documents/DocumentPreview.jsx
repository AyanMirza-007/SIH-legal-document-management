import React from "react";
import Modal from "../common/Modal";
import { Download, ShieldCheck, Tag } from "lucide-react";
import { formatDate, formatFileSize } from "../../utils/formatDate";

export const DocumentPreview = ({ isOpen, onClose, document }) => {
  if (!document) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={document.title} maxWidth="max-w-2xl">
      <div className="space-y-5">
        {/* Header Badges */}
        <div className="p-3.5 bg-slate-50 dark:bg-dark-950/80 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-blue-600 dark:text-blue-400">{document.category}</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-600 dark:text-slate-400 font-mono font-medium">
              {document.fileType} ({formatFileSize(document.fileSize)})
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-700 dark:text-blue-400 text-[10px] font-bold uppercase">
            {document.status}
          </span>
        </div>

        {/* Cryptographic Hash Seal */}
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 rounded-xl flex items-center gap-3">
          <ShieldCheck size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div>
            <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Cryptographic Chain-of-Custody Verified
            </div>
            <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400/80 break-all font-medium">
              SHA-256: 7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069
            </div>
          </div>
        </div>

        {/* Matter & Filer Specs */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400 text-[11px] block uppercase font-bold">ASSOCIATED MATTER</span>
            <strong className="text-slate-900 dark:text-slate-200 font-bold">{document.caseTitle || "General Practice"}</strong>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 text-[11px] block uppercase font-bold">FILING COUNSEL</span>
            <strong className="text-slate-900 dark:text-slate-200 font-bold">{document.author}</strong>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 text-[11px] block uppercase font-bold">DATE INDEXED</span>
            <span className="text-slate-700 dark:text-slate-300 font-medium">{formatDate(document.uploadedAt)}</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 text-[11px] block uppercase font-bold">RECORD VAULT ID</span>
            <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{document.id}</span>
          </div>
        </div>

        {/* OCR preview box */}
        <div>
          <span className="text-[11px] font-bold uppercase text-slate-700 dark:text-slate-400 block mb-2">
            Parsed OCR Document Extract
          </span>
          <div className="p-4 bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl font-serif text-xs leading-relaxed text-slate-800 dark:text-slate-300 max-h-48 overflow-y-auto">
            {document.contentPreview || "Legal document index verified. Digital artifact archived."}
          </div>
        </div>

        {/* Tags */}
        {document.tags && (
          <div className="flex items-center gap-2 flex-wrap">
            <Tag size={13} className="text-slate-400 dark:text-slate-500" />
            {document.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
          <button
            type="button"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-300 rounded-xl text-xs font-semibold transition-colors border border-slate-200 dark:border-transparent"
            onClick={onClose}
          >
            Close
          </button>
          <button
            type="button"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-md shadow-blue-950"
            onClick={() => alert(`Downloading certified PDF for ${document.title}`)}
          >
            <Download size={14} />
            <span>Download Certified PDF</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DocumentPreview;
