import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, X, FileText, Briefcase, ShieldAlert, Sparkles, ArrowRight } from "lucide-react";
import { documentService } from "../../services/documentService";
import { caseService } from "../../services/caseService";
import { evidenceService } from "../../services/evidenceService";

export const GlobalSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ docs: [], cases: [], evidence: [] });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        onClose ? onClose(!isOpen) : null;
      }
      if (e.key === "Escape" && isOpen) {
        onClose(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ docs: [], cases: [], evidence: [] });
      return;
    }
    const q = query.toLowerCase();
    const allDocs = documentService.getDocumentsSync ? documentService.getDocumentsSync() : [];
    const allCases = caseService.getCasesSync ? caseService.getCasesSync() : [];
    const allEvd = evidenceService.getEvidenceList();

    setResults({
      docs: allDocs.filter((d) => d.title?.toLowerCase().includes(q) || d.category?.toLowerCase().includes(q)).slice(0, 3),
      cases: allCases.filter((c) => c.title?.toLowerCase().includes(q) || c.caseNumber?.toLowerCase().includes(q)).slice(0, 3),
      evidence: allEvd.filter((e) => e.name?.toLowerCase().includes(q) || e.id?.toLowerCase().includes(q)).slice(0, 3)
    });
  }, [query]);

  if (!isOpen) return null;

  const totalResults = results.docs.length + results.cases.length + results.evidence.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-start justify-center pt-24 px-4">
      <div className="bg-white dark:bg-[#0c1c33] rounded-3xl border border-slate-200 dark:border-zinc-700 w-full max-w-2xl overflow-hidden shadow-2xl animate-entrance">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-zinc-800 flex items-center gap-3 bg-slate-50 dark:bg-zinc-950/80">
          <Search size={20} className="text-blue-600 dark:text-blue-400 shrink-0 ml-2" />
          <input
            type="text"
            autoFocus
            placeholder="Search documents, cases, evidence, or hashes (Ctrl + K)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none font-medium"
          />
          <button
            onClick={() => onClose(false)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Results / Suggestions */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          {!query.trim() ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-zinc-500 font-medium">
              <Sparkles size={24} className="mx-auto mb-2 text-amber-500 dark:text-amber-400/80" />
              <span>Type a keyword like </span>
              <button onClick={() => setQuery("Trade Secret")} className="text-blue-600 dark:text-blue-400 underline font-semibold mx-1">Trade Secret</button>
              <span>or </span>
              <button onClick={() => setQuery("2026-CV-001")} className="text-blue-600 dark:text-blue-400 underline font-semibold mx-1">2026-CV-001</button>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-zinc-500 font-medium">
              No matching records found for "{query}".
            </div>
          ) : (
            <>
              {/* Documents */}
              {results.docs.length > 0 && (
                <div>
                  <div className="text-[10px] font-royal uppercase tracking-wider text-slate-600 dark:text-zinc-400 font-bold mb-2 flex items-center gap-1.5">
                    <FileText size={12} className="text-blue-600 dark:text-blue-400" />
                    <span>Documents</span>
                  </div>
                  <div className="space-y-1">
                    {results.docs.map((doc) => (
                      <Link
                        key={doc.id}
                        to={`/documents/${doc.id}`}
                        onClick={() => onClose(false)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition-colors text-xs text-slate-800 dark:text-zinc-200 group font-medium"
                      >
                        <span className="group-hover:text-blue-600 dark:group-hover:text-blue-400 font-semibold">{doc.title}</span>
                        <ArrowRight size={13} className="text-slate-400 dark:text-zinc-500 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Cases */}
              {results.cases.length > 0 && (
                <div>
                  <div className="text-[10px] font-royal uppercase tracking-wider text-slate-600 dark:text-zinc-400 font-bold mb-2 flex items-center gap-1.5">
                    <Briefcase size={12} className="text-amber-600 dark:text-amber-400" />
                    <span>Litigation Cases</span>
                  </div>
                  <div className="space-y-1">
                    {results.cases.map((c) => (
                      <Link
                        key={c.id}
                        to={`/cases/${c.id}`}
                        onClick={() => onClose(false)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition-colors text-xs text-slate-800 dark:text-zinc-200 group font-medium"
                      >
                        <div>
                          <span className="font-mono text-amber-700 dark:text-amber-400 font-bold mr-2">{c.caseNumber}</span>
                          <span className="group-hover:text-amber-600 dark:group-hover:text-amber-300 font-semibold">{c.title}</span>
                        </div>
                        <ArrowRight size={13} className="text-slate-400 dark:text-zinc-500 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Evidence */}
              {results.evidence.length > 0 && (
                <div>
                  <div className="text-[10px] font-royal uppercase tracking-wider text-slate-600 dark:text-zinc-400 font-bold mb-2 flex items-center gap-1.5">
                    <ShieldAlert size={12} className="text-indigo-600 dark:text-indigo-400" />
                    <span>Evidence Items</span>
                  </div>
                  <div className="space-y-1">
                    {results.evidence.map((e) => (
                      <Link
                        key={e.id}
                        to="/evidence"
                        onClick={() => onClose(false)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition-colors text-xs text-slate-800 dark:text-zinc-200 group font-medium"
                      >
                        <div>
                          <span className="font-mono text-indigo-700 dark:text-indigo-400 font-bold mr-2">{e.id}</span>
                          <span className="group-hover:text-indigo-600 dark:group-hover:text-indigo-300 font-semibold">{e.name}</span>
                        </div>
                        <ArrowRight size={13} className="text-slate-400 dark:text-zinc-500 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="p-3 bg-slate-50 dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-800 text-[11px] text-slate-600 dark:text-zinc-500 flex items-center justify-between px-5 font-medium">
          <span>Navigate with <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-mono">↑</kbd> <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-mono">↓</kbd></span>
          <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-mono">ESC</kbd> to close</span>
        </div>
      </div>
    </div>
  );
};
export default GlobalSearchModal;
