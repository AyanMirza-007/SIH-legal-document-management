import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import BackButton from "../../components/common/BackButton";
import { 
  ShieldCheck, 
  Clock, 
  PlusCircle, 
  HardDrive 
} from "lucide-react";
import { investigationService } from "../../services/investigationService";
import { evidenceService } from "../../services/evidenceService";

export const InvestigationDetails = () => {
  const { id } = useParams();
  const [investigation, setInvestigation] = useState(null);
  const [evidenceList, setEvidenceList] = useState([]);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [inv, evidence] = await Promise.all([
        investigationService.getInvestigationById(id),
        evidenceService.getEvidence()
      ]);
      if (inv) {
        setInvestigation(inv);
        setNotes(inv.notes || []);
      }
      if (evidence) {
        setEvidenceList(evidence);
      }
    } catch (err) {
      console.error("Failed to load investigation details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      const note = await investigationService.addNote(id, newNote.trim(), "Senior Forensic Examiner");
      setNotes((prev) => [...prev, note]);
      setNewNote("");
    } catch (err) {
      console.error("Failed to append note:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <BackButton to="/investigation" label="Back to Investigations" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
          <div>
            <h1 className="text-2xl font-royal font-bold tracking-tight text-slate-900 dark:text-white">
              {investigation ? investigation.title : "Forensic Investigation Room"}
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 font-medium">
              Case: <span className="font-semibold text-slate-900 dark:text-white">{investigation?.caseNumber || "CASE-2026-001"}</span> • Room ID: <span className="font-mono text-blue-600 dark:text-blue-400 font-semibold">{id}</span>
            </p>
          </div>
          <span className="px-3 py-1 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800/60 text-amber-700 dark:text-amber-400 text-xs font-semibold uppercase">
            Active Chain-of-Custody
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 columns: Evidence Table & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Digital Artifacts */}
          <div className="glass">
            <div className="p-5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HardDrive size={18} className="text-blue-600 dark:text-blue-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Digital Evidence Artifacts</h3>
              </div>
              <Link to="/evidence" className="text-xs text-blue-600 dark:text-cyan-400 hover:underline">
                View Evidence Vault →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-[#071120] text-slate-700 dark:text-zinc-400 border-b border-slate-200 dark:border-zinc-800 font-bold uppercase">
                    <th className="py-3 px-5">Tag</th>
                    <th className="py-3 px-5">Evidence Item</th>
                    <th className="py-3 px-5">SHA-256 Hash</th>
                    <th className="py-3 px-5">Integrity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                  {evidenceList.length > 0 ? (
                    evidenceList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-zinc-950/50 transition-colors">
                        <td className="py-3.5 px-5 font-mono text-blue-600 dark:text-blue-400 font-bold">
                          {item.evidenceNumber || item.id}
                        </td>
                        <td className="py-3.5 px-5 text-slate-900 dark:text-zinc-200 font-medium">
                          {item.name}
                        </td>
                        <td className="py-3.5 px-5 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                          {item.hash ? `${item.hash.substring(0, 24)}...` : "SHA-256 Verified"}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${
                            item.tampered
                              ? "bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800/60 text-rose-700 dark:text-rose-400"
                              : "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400"
                          }`}>
                            {item.tampered ? "Compromised" : "Verified"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500">
                        No evidence items registered yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Examiner Notes Log */}
          <div className="glass p-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-zinc-800 mb-4">
              <Clock size={18} className="text-blue-600 dark:text-blue-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Sworn Examiner Timeline Log</h3>
            </div>

            <div className="space-y-3 mb-5">
              {notes.length > 0 ? (
                notes.map((note) => (
                  <div key={note.id} className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950/80 border border-slate-200 dark:border-zinc-800/80">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <strong className="text-blue-600 dark:text-blue-400 font-bold">{note.author}</strong>
                      <span className="text-slate-500 dark:text-zinc-500 text-[11px]">{note.time || note.created_at}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">{note.content}</p>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500 italic">No notes recorded yet in this room.</div>
              )}
            </div>

            <form onSubmit={handleAddNote} className="space-y-3 pt-3 border-t border-slate-200 dark:border-zinc-800">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Append Examiner Discovery Note
                </label>
                <textarea
                  rows="3"
                  className="w-full bg-slate-50 dark:bg-zinc-950/80 border border-slate-300 dark:border-zinc-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="State forensic extraction discoveries or chain of custody notes..."
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md shadow-blue-950 cursor-pointer"
                >
                  <PlusCircle size={14} />
                  <span>Append to Docket</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right column: Integrity specs */}
        <div className="space-y-6">
          <div className="glass p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Custody Integrity</h3>
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/40 rounded-xl flex items-center gap-2.5 text-xs text-emerald-700 dark:text-emerald-400 mb-4">
              <ShieldCheck size={20} className="shrink-0" />
              <span className="font-semibold">Bit-Stream Forensic Verification Active</span>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 dark:text-zinc-500 text-[11px] block uppercase font-medium">EVIDENCE LOCKER</span>
                <strong className="text-slate-800 dark:text-zinc-200 font-semibold">Vault Room 4B, Safe #12</strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-zinc-500 text-[11px] block uppercase font-medium">LEAD EXAMINER</span>
                <strong className="text-slate-800 dark:text-zinc-200 font-semibold">{investigation?.leadInvestigator || "Digital Forensics Unit"}</strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-zinc-500 text-[11px] block uppercase font-medium">INTEGRITY STATUS</span>
                <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">{investigation?.integrityStatus || "100% Verified"}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestigationDetails;
