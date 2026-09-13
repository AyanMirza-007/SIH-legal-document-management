import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  SearchCheck, 
  Plus, 
  ArrowRight,
  HardDrive
} from "lucide-react";
import { formatDate } from "../../utils/formatDate";
import Modal from "../../components/common/Modal";
import { investigationService } from "../../services/investigationService";

export const Investigations = () => {
  const [investigations, setInvestigations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    caseNumber: "CASE-2026-001",
    caseTitle: "Financial Fraud Investigation",
    leadInvestigator: "Digital Forensics Unit",
    status: "In Progress",
    evidenceItems: 1,
    integrityStatus: "Verified",
    description: ""
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await investigationService.getInvestigations();
      setInvestigations(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    try {
      const created = await investigationService.createInvestigation(form);
      setInvestigations((prev) => [created, ...prev]);
      setModalOpen(false);
      setForm({
        title: "",
        caseNumber: "CASE-2026-001",
        caseTitle: "Financial Fraud Investigation",
        leadInvestigator: "Digital Forensics Unit",
        status: "In Progress",
        evidenceItems: 1,
        integrityStatus: "Verified",
        description: ""
      });
    } catch (err) {
      console.error("Failed to create investigation:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Forensic Discovery & Investigations
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Chain of custody, forensic electronic discovery (eDiscovery), and privileged investigative rooms.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/30 cursor-pointer"
        >
          <Plus size={15} />
          <span>Launch Investigation</span>
        </button>
      </div>

      {investigations.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-12 text-center shadow-md">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
            <SearchCheck size={28} />
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            No Active Investigations
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-5">
            Launch an electronic discovery or digital forensics investigation room to manage hardware write-block evidence and examiner timelines.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/30 cursor-pointer"
          >
            <Plus size={15} />
            <span>Launch First Investigation</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {investigations.map((inv) => (
            <div key={inv.id} className="rounded-2xl p-5 bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-blue-600 dark:text-cyan-400 font-bold">{inv.caseNumber}</span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:border-blue-800/60 dark:text-cyan-300 uppercase">
                    {inv.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  <Link to={`/investigation/${inv.id}`} className="hover:text-blue-600 dark:hover:text-cyan-400 transition-colors">
                    {inv.title}
                  </Link>
                </h3>
                <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2">Matter: {inv.caseTitle}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed mb-4 font-medium">
                  {inv.description || "Forensic investigation room active under sealed chain of custody."}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-blue-900/40 flex items-center justify-between text-xs">
                <span className="text-emerald-700 dark:text-emerald-400 text-[11px] font-bold">Custody: {inv.integrityStatus}</span>
                <Link
                  to={`/investigation/${inv.id}`}
                  className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-400 hover:underline font-bold"
                >
                  <span>Room</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Launch Investigation Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Launch Forensic Investigation Room" maxWidth="max-w-lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Investigation Title *
            </label>
            <input
              type="text"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Algorithmic Source Code Disassembly"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Docket #
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500"
                value={form.caseNumber}
                onChange={(e) => setForm({ ...form, caseNumber: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Lead Examiner
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500"
                value={form.leadInvestigator}
                onChange={(e) => setForm({ ...form, leadInvestigator: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Matter Caption
            </label>
            <input
              type="text"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500"
              value={form.caseTitle}
              onChange={(e) => setForm({ ...form, caseTitle: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Scope of Examination
            </label>
            <textarea
              rows="3"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-blue-500 resize-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="State hardware imaging procedures, bit-stream hashing, or keyword discovery parameters..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-blue-900/40">
            <button
              type="button"
              className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-xl cursor-pointer"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-600/30 cursor-pointer"
            >
              Initialize Room
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Investigations;
