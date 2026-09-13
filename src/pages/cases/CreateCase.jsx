import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import BackButton from "../../components/common/BackButton";
import { caseService } from "../../services/caseService";
import { AppContext } from "../../context/AppContext";
import { CASE_STATUSES, CASE_PRIORITIES, AUDIT_ACTIONS } from "../../utils/constants";
import { validateCase } from "../../utils/validation";

export const CreateCase = () => {
  const navigate = useNavigate();
  const { addAuditLog, showNotification } = useContext(AppContext);

  const [formData, setFormData] = useState({
    caseNumber: `CASE-${Math.floor(100 + Math.random() * 900)}`,
    title: "",
    court: "Superior Court",
    judge: "",
    clientName: "",
    leadAttorney: "Jessica Vance",
    status: CASE_STATUSES.ACTIVE,
    priority: CASE_PRIORITIES.MEDIUM,
    filingDate: new Date().toISOString().split("T")[0],
    nextHearing: "",
    description: ""
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateCase(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      const created = await caseService.createCase(formData);
      addAuditLog(
        AUDIT_ACTIONS.CASE_CREATE,
        `${created.caseNumber} - ${created.title}`,
        "Current User",
        `Created case for client ${created.clientName}`
      );
      showNotification(`Case "${created.title}" created successfully!`, "success");
      navigate(`/cases/${created.id}`);
    } catch (err) {
      showNotification(err.message || "Failed to create case", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <BackButton to="/cases" label="Back to Cases" />
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-2">
          Create New Case
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Add a new legal case, specify client details, and assign a lead lawyer.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-blue-900/40 bg-slate-50/70 dark:bg-[#091527] flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Case Information</h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">* Required fields</span>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Case Number *
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
                value={formData.caseNumber}
                onChange={(e) => setFormData({ ...formData, caseNumber: e.target.value })}
              />
              {errors.caseNumber && <p className="text-xs text-rose-500 mt-1 font-semibold">{errors.caseNumber}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Client Name *
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                placeholder="e.g. Acme Corp"
              />
              {errors.clientName && <p className="text-xs text-rose-500 mt-1 font-semibold">{errors.clientName}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Case Title *
            </label>
            <input
              type="text"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Acme Corp vs. Skyline Properties"
            />
            {errors.title && <p className="text-xs text-rose-500 mt-1 font-semibold">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Court / Jurisdiction
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
                value={formData.court}
                onChange={(e) => setFormData({ ...formData, court: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Judge Name
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
                value={formData.judge}
                onChange={(e) => setFormData({ ...formData, judge: e.target.value })}
                placeholder="Hon. Patricia Campbell"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Lead Lawyer *
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
                value={formData.leadAttorney}
                onChange={(e) => setFormData({ ...formData, leadAttorney: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Case Status
              </label>
              <select
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                {Object.values(CASE_STATUSES).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Priority
              </label>
              <select
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                {Object.values(CASE_PRIORITIES).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Filing Date
              </label>
              <input
                type="date"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
                value={formData.filingDate}
                onChange={(e) => setFormData({ ...formData, filingDate: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Next Hearing Date
              </label>
              <input
                type="date"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors"
                value={formData.nextHearing}
                onChange={(e) => setFormData({ ...formData, nextHearing: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Case Description / Notes
            </label>
            <textarea
              rows="3"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 transition-colors resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter summary or notes for this case..."
            />
          </div>
        </div>

        <div className="p-5 border-t border-slate-200 dark:border-blue-900/40 bg-slate-50/70 dark:bg-[#091527] flex items-center justify-between">
          <Link
            to="/cases"
            className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/30 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Creating Case..." : "Save Case"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCase;
