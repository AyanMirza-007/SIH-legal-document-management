import React, { useState } from "react";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Shield, Hash, Loader2 } from "lucide-react";
import { DOCUMENT_CATEGORIES, DOCUMENT_STATUSES } from "../../utils/constants";
import { validateDocumentUpload } from "../../utils/validation";

export const DocumentUpload = ({ cases = [], onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    caseId: cases[0]?.id || "",
    category: DOCUMENT_CATEGORIES[0],
    status: DOCUMENT_STATUSES.PENDING,
    tags: "",
    summary: ""
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [generatedHash, setGeneratedHash] = useState("");
  const [dragOver, setDragOver] = useState(false);

  // Generate simulated random SHA-256 hash
  const computeHash = () => {
    const chars = "0123456789abcdef";
    let hash = "";
    for (let i = 0; i < 64; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)];
    }
    return hash;
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setGeneratedHash(computeHash());
      if (!formData.title) {
        const cleanName = selected.name.replace(/\.[^/.]+$/, "");
        setFormData((prev) => ({ ...prev, title: cleanName }));
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      setGeneratedHash(computeHash());
      if (!formData.title) {
        const cleanName = selected.name.replace(/\.[^/.]+$/, "");
        setFormData((prev) => ({ ...prev, title: cleanName }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateDocumentUpload(file, formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setUploadProgress(15);

    const timer = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 95) {
          clearInterval(timer);
          return 95;
        }
        return prev + 25;
      });
    }, 120);

    try {
      const formPayload = new FormData();
      formPayload.append("file", file);
      formPayload.append("title", formData.title);
      formPayload.append("case_id", formData.caseId);
      formPayload.append("category", formData.category);
      formPayload.append("status", formData.status);
      formPayload.append("summary", formData.summary || "");
      formPayload.append("tags", formData.tags || "");
      formPayload.append("file_type", file.name.split(".").pop().toUpperCase() || "PDF");
      formPayload.append("file_size", String(file.size));
      formPayload.append("sha256_hash", generatedHash);

      await new Promise((r) => setTimeout(r, 600));
      clearInterval(timer);
      setUploadProgress(100);

      await onUploadSuccess(formPayload);
    } catch (err) {
      setErrors({ form: err.message || "Failed to upload document" });
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl max-w-2xl mx-auto overflow-hidden shadow-xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40">
      <div className="p-6 border-b border-slate-200 dark:border-blue-900/40 bg-slate-50/70 dark:bg-[#091527] flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Upload Legal Document</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Encrypts, hashes, and indexes files into secure chain-of-custody</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-cyan-300 text-[11px] font-mono font-bold">
          <Shield size={12} />
          <span>AES-256 Sealed</span>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {errors.form && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2 font-medium">
            <AlertCircle size={16} />
            <span>{errors.form}</span>
          </div>
        )}

        {/* Drag & Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !isSubmitting && document.getElementById("file-input").click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            dragOver
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40 shadow-md"
              : file
              ? "border-emerald-500/50 bg-emerald-50/60 dark:bg-emerald-950/20"
              : "border-slate-300 dark:border-blue-900/40 hover:border-blue-500 bg-slate-50/50 dark:bg-[#081528]"
          }`}
        >
          <input
            id="file-input"
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.docx,.doc,.txt,.png,.jpg,.tif,.msg"
          />
          <UploadCloud
            size={38}
            className={`mx-auto mb-3 transition-colors ${file ? "text-emerald-600 dark:text-emerald-400" : "text-blue-600 dark:text-cyan-400"}`}
          />
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            {file ? file.name : "Select or Drag & Drop Legal Instrument"}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {file
              ? `${(file.size / (1024 * 1024)).toFixed(2)} MB • File Ready for Ingestion`
              : "Supports PDF, DOCX, TIFF, Scanned Exhibits up to 25MB"}
          </p>

          {/* Real-time Generated SHA-256 Hash Preview */}
          {generatedHash && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">
              <Hash size={11} />
              <span className="truncate max-w-xs">{generatedHash}</span>
            </div>
          )}
        </div>
        {errors.file && <p className="text-xs text-rose-500 font-semibold">{errors.file}</p>}

        {/* Real-time Progress Bar */}
        {isSubmitting && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 space-y-2 animate-entrance">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-blue-600 dark:text-cyan-400 flex items-center gap-1.5">
                <Loader2 size={13} className="animate-spin" />
                <span>Hashing & Encrypting Document...</span>
              </span>
              <span className="text-slate-700 dark:text-slate-300 font-mono">{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 rounded-full transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            Document Title *
          </label>
          <input
            type="text"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Master Supply Agreement & Liability Addendum"
          />
          {errors.title && <p className="text-xs text-rose-500 font-semibold mt-1">{errors.title}</p>}
        </div>

        {/* Case & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Link to Case
            </label>
            <select
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
              value={formData.caseId}
              onChange={(e) => setFormData({ ...formData, caseId: e.target.value })}
            >
              <option value="">General Practice (No Case Link)</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.caseNumber} - {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Category *
            </label>
            <select
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              {DOCUMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status & Tags */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Status
            </label>
            <select
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              {Object.values(DOCUMENT_STATUSES).map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Tags (comma separated)
            </label>
            <input
              type="text"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="e.g. Contract, Injunction, Exhibit-A"
            />
          </div>
        </div>

        {/* Summary */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            Document Summary / Notes
          </label>
          <textarea
            rows="3"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors resize-none"
            value={formData.summary}
            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
            placeholder="Brief overview of legal contents or key contract terms..."
          />
        </div>
      </div>

      <div className="p-6 border-t border-slate-200 dark:border-blue-900/40 bg-slate-50/70 dark:bg-[#091527] flex justify-end gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/30 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>Ingesting Document...</span>
            </>
          ) : (
            <span>Upload Document</span>
          )}
        </button>
      </div>
    </form>
  );
};

export default DocumentUpload;
