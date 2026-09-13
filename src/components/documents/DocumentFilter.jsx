import React from "react";
import { Search, RotateCcw } from "lucide-react";
import { DOCUMENT_CATEGORIES, DOCUMENT_STATUSES } from "../../utils/constants";

export const DocumentFilter = ({ filters, onChange, onReset }) => {
  return (
    <div className="bg-white dark:bg-[#071120] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 mb-6 shadow-sm flex flex-wrap items-center gap-3">
      {/* Search Bar */}
      <div className="relative flex-1 min-w-[240px]">
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        />
        <input
          type="text"
          name="search"
          value={filters.search || ""}
          onChange={(e) => onChange("search", e.target.value)}
          placeholder="Filter documents by title, tags, or docket..."
          className="w-full bg-slate-50 dark:bg-dark-950/70 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors font-medium"
        />
      </div>

      {/* Category Dropdown */}
      <div className="w-full sm:w-56">
        <select
          name="category"
          value={filters.category || "All"}
          onChange={(e) => onChange("category", e.target.value)}
          className="w-full bg-slate-50 dark:bg-dark-950/70 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-colors font-medium"
        >
          <option value="All">All Categories</option>
          {DOCUMENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Status Dropdown */}
      <div className="w-full sm:w-48">
        <select
          name="status"
          value={filters.status || "All"}
          onChange={(e) => onChange("status", e.target.value)}
          className="w-full bg-slate-50 dark:bg-dark-950/70 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-colors font-medium"
        >
          <option value="All">All Statuses</option>
          {Object.values(DOCUMENT_STATUSES).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Reset Action */}
      <button
        type="button"
        onClick={onReset}
        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-300 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border border-slate-200 dark:border-transparent"
        title="Reset Filters"
      >
        <RotateCcw size={14} />
        <span>Reset</span>
      </button>
    </div>
  );
};

export default DocumentFilter;
