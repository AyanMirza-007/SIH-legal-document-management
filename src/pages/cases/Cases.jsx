import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { PlusCircle, List, LayoutGrid, Search, RotateCcw } from "lucide-react";
import { caseService } from "../../services/caseService";
import { AppContext } from "../../context/AppContext";
import { CASE_STATUSES, CASE_PRIORITIES } from "../../utils/constants";
import CaseTable from "../../components/cases/CaseTable";
import CaseCard from "../../components/cases/CaseCard";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Loader from "../../components/common/Loader";

export const Cases = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [filters, setFilters] = useState({ search: "", status: "All", priority: "All" });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showNotification, addAuditLog } = useContext(AppContext);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const data = await caseService.getCases(filters);
      setCases(data);
    } catch (err) {
      showNotification("Failed to load cases", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [filters]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await caseService.deleteCase(deleteTarget.id);
      addAuditLog("Case Deleted", deleteTarget.title, "Current User", `Deleted case ${deleteTarget.caseNumber}`);
      showNotification(`Case "${deleteTarget.title}" deleted`, "success");
      setCases((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    } catch (err) {
      showNotification("Failed to delete case", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Cases & Litigation Matters
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track active court cases, disputes, and client legal matters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 dark:bg-white/[0.04] p-1 rounded-xl border border-slate-200 dark:border-white/[0.08]">
            <button
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              onClick={() => setViewMode("grid")}
              title="Grid View"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              onClick={() => setViewMode("table")}
              title="Table View"
            >
              <List size={16} />
            </button>
          </div>

          <Link
            to="/cases/create"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/30 cursor-pointer"
          >
            <PlusCircle size={15} />
            <span>New Case</span>
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-4 mb-6 flex flex-wrap items-center gap-3 shadow-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
            placeholder="Search cases by number, title, or client..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>

        <div className="w-full sm:w-48">
          <select
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-blue-500 transition-colors"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="All">All Statuses</option>
            {Object.values(CASE_STATUSES).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="w-full sm:w-48">
          <select
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-blue-500 transition-colors"
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          >
            <option value="All">All Priorities</option>
            {Object.values(CASE_PRIORITIES).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setFilters({ search: "", status: "All", priority: "All" })}
          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
      </div>

      {/* Main Content */}
      {loading ? (
        <Loader message="Loading cases..." />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cases.map((c) => (
            <CaseCard key={c.id} caseItem={c} />
          ))}
        </div>
      ) : (
        <CaseTable cases={cases} onDelete={(c) => setDeleteTarget(c)} />
      )}

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Case"
        message={`Are you sure you want to delete case "${deleteTarget?.title}"?`}
        confirmText="Delete Case"
      />
    </div>
  );
};

export default Cases;
