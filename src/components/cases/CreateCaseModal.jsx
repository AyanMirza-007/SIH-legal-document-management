import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Briefcase, Calendar, User, ShieldCheck, FolderPlus, CheckCircle2 } from "lucide-react";
import { caseService } from "../../services/caseService";

export const CreateCaseModal = ({ isOpen, onClose, onCaseCreated }) => {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("Officer A");
  const [caseDate, setCaseDate] = useState(new Date().toISOString().split("T")[0]);
  const [status, setStatus] = useState("Active");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleQuickPreset = () => {
    setTitle("Financial Fraud Investigation");
    setDescription("Investigation related to financial fraud and illegal fund diversions in a private commercial enterprise.");
    setAssignedTo("Officer A");
    setCaseDate("2026-06-10");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    const newCase = {
      caseNumber: `CASE-2026-00${Math.floor(Math.random() * 900) + 100}`,
      title: title.trim(),
      description: description.trim(),
      leadAttorney: assignedTo,
      assignedTo: assignedTo,
      filingDate: caseDate,
      status: status,
      priority: "High",
      documentsCount: 0,
    };

    await caseService.createCase(newCase);
    setLoading(false);
    setSuccess(true);

    setTimeout(() => {
      setSuccess(false);
      if (onCaseCreated) onCaseCreated(newCase);
      onClose();
      // Transition to Step 5 (Case & Upload documents)
      navigate(`/cases/${newCase.caseNumber || "CASE-2026-001"}`);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg bg-white dark:bg-[#0c1c33] rounded-3xl border border-slate-200 dark:border-blue-900/50 shadow-2xl overflow-hidden transition-colors duration-300"
      >
        {/* Header (Step 4 badge) */}
        <div className="p-5 border-b border-slate-200 dark:border-blue-900/40 bg-slate-50 dark:bg-[#081528] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
              4
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Create New Case</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Step 4: Register case title, officer, description, and status.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          {success ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 size={44} className="text-emerald-500 mx-auto animate-bounce" />
              <div className="text-base font-bold text-slate-900 dark:text-white">Case Registered Successfully!</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Redirecting to Step 5 (Document Upload)...</div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Quick testing?</span>
                <button
                  type="button"
                  onClick={handleQuickPreset}
                  className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>⚡ Quick Fill Demo Preset</span>
                </button>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Case Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Financial Fraud Investigation"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-blue-500 shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Investigation related to financial fraud in a private company."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-blue-500 resize-none shadow-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                    Assigned To
                  </label>
                  <select
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-sm font-semibold shadow-xs"
                  >
                    <option value="Officer A">Officer A (Lead Investigator)</option>
                    <option value="Officer B">Officer B (Forensic Specialist)</option>
                    <option value="Chief Inspector Vance">Chief Inspector Vance</option>
                    <option value="Attorney Reynolds">Attorney Reynolds</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                    Case Date
                  </label>
                  <input
                    type="date"
                    value={caseDate}
                    onChange={(e) => setCaseDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-sm font-semibold shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-sm font-semibold shadow-xs"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending Review</option>
                  <option value="Under Trial">Under Trial</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-blue-900/40">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-200 transition-colors cursor-pointer shadow-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-600/30 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FolderPlus size={16} />
                  <span>{loading ? "Creating..." : "Create"}</span>
                </button>
              </div>
            </>
          )}
        </form>
      </motion.div>
    </div>
  );
};

export default CreateCaseModal;
