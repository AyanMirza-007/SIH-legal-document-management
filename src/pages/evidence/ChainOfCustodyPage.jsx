import React, { useState, useEffect, useContext } from "react";
import { Link, useParams } from "react-router-dom";
import { 
  ShieldCheck, 
  AlertTriangle, 
  ArrowLeft, 
  Lock, 
  Download, 
  Clock, 
  User, 
  Terminal,
  CheckCircle2, 
  AlertOctagon, 
  Smartphone, 
  Plus, 
  Send, 
  Building, 
  KeyRound
} from "lucide-react";
import BackButton from "../../components/common/BackButton";
import { evidenceService } from "../../services/evidenceService";
import { securityService } from "../../services/securityService";
import { AppContext } from "../../context/AppContext";

export const ChainOfCustodyPage = () => {
  const { id } = useParams();
  const [isTampered, setIsTampered] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [evidenceData, setEvidenceData] = useState({
    id: "EV-001",
    description: "Digital device (Mobile Phone)",
    collectedDate: "10-06-2026",
    collectedBy: "Officer A",
    currentLocation: "Evidence Locker",
    caseNumber: "CASE-2026-001",
    caseTitle: "Financial Fraud Investigation",
    hash: "8f4b29c09a82e75e114bc4d79124a91cf32b13e9a4f48b59cfc892b98e72a091",
  });
  const [custodyTrail, setCustodyTrail] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showNotification, addAuditLog } = useContext(AppContext);

  const loadEvidenceInfo = async () => {
    try {
      const targetId = id || "EV-001";
      const ev = await evidenceService.getEvidenceById(targetId);
      if (ev) {
        setEvidenceData({
          id: ev.evidenceNumber || ev.id,
          rawId: ev.id,
          description: ev.name || "Digital device (Mobile Phone)",
          collectedDate: ev.collectedDate ? new Date(ev.collectedDate).toISOString().split("T")[0] : "10-06-2026",
          collectedBy: ev.collectedBy || "Officer A",
          currentLocation: ev.currentLocation || "Evidence Locker",
          caseNumber: ev.caseNumber || "CASE-2026-001",
          caseTitle: ev.caseTitle || "Financial Fraud Investigation",
          hash: ev.hash || "8f4b29c09a82e75e114bc4d79124a91cf32b13e9a4f48b59cfc892b98e72a091"
        });
        setIsTampered(Boolean(ev.tampered));

        if (ev.custodyTimeline && ev.custodyTimeline.length > 0) {
          setCustodyTrail(ev.custodyTimeline.map((item, idx) => ({
            id: item.id || idx,
            date: item.transfer_date ? new Date(item.transfer_date).toISOString().split("T")[0] : "10-06-2026",
            time: item.transfer_date ? new Date(item.transfer_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "10:00 AM",
            action: `Transferred to ${item.to_person || item.toPerson || "Laboratory"}`,
            actor: item.to_person || item.toPerson || "Officer B",
            fromActor: item.from_person || item.fromPerson || "Officer A",
            location: item.location || "Evidence Locker",
            notes: item.purpose || "Chain of custody log entry",
            signature: item.signature || "VERIFIED_DIGITAL_SIG"
          })));
        } else {
          setCustodyTrail([]);
        }
      }
    } catch (err) {
      console.error(err);
      showNotification("Unable to load custody trail for selected evidence.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvidenceInfo();
  }, [id]);

  const [newTransferActor, setNewTransferActor] = useState("Judge Davis (Court Registry)");
  const [newTransferLocation, setNewTransferLocation] = useState("Courtroom 4B - High Judicial Vault");

  const handleAddTransfer = async (e) => {
    e.preventDefault();
    try {
      await evidenceService.addCustodyTransfer(evidenceData.rawId || "evd-001", {
        toPerson: newTransferActor,
        fromPerson: "Officer A",
        location: newTransferLocation,
        purpose: "Formal judicial custody transfer for trial exhibit entry"
      });
      addAuditLog("Custody Transferred", evidenceData.id, "Officer A", `Custody assigned to ${newTransferActor}`);
      showNotification(`Custody event logged: Transferred to ${newTransferActor}`, "success");
      await loadEvidenceInfo();
      setShowTransferModal(false);
    } catch (err) {
      showNotification("Failed to log transfer: " + err.message, "error");
    }
  };

  const handleToggleTamper = async () => {
    const nextState = !isTampered;
    setIsTampered(nextState);
    await evidenceService.toggleTamperSimulation(evidenceData.rawId || "evd-001", isTampered);
    if (nextState) {
      showNotification("CRITICAL ALERT: SHA-256 Bitstream divergence flagged!", "error");
      addAuditLog("SECURITY_ALERT", evidenceData.id, "Sentinel Node", "Cryptographic hash mismatch simulated.");
    } else {
      showNotification("Evidence seal verified and restored.", "success");
    }
  };

  const handleVerifyChain = async () => {
    try {
      const res = await securityService.verifyEvidenceCustody(evidenceData.rawId || "evd-001");
      if (res && res.custodyVerified) {
        showNotification(res.message || "Full unbroken judicial chain of custody verified.", "success");
      } else {
        showNotification("SECURITY WARNING: " + (res.message || "Chain of custody integrity violation!"), "error");
      }
      await loadEvidenceInfo();
    } catch (err) {
      showNotification("Failed to verify custody: " + (err.message || "Network Error"), "error");
    }
  };

  const evidenceDetails = evidenceData;

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BackButton to="/evidence" label="Back to Evidence Room" />
          <div className="flex items-center gap-2 mt-1">
            <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
              10
            </span>
            <span className="text-xs font-bold text-blue-600 dark:text-cyan-400 uppercase tracking-wider">
              Step 10: Maintain Evidence Chain of Custody
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5">
            Chain of Custody Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track evidence movement from collection to storage, handling, forensic lab analysis, and court submission.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleVerifyChain}
            className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-cyan-300 border-blue-200 dark:border-blue-800 hover:bg-blue-100 flex items-center gap-1.5"
          >
            <ShieldCheck size={14} />
            <span>Verify Seal on Node</span>
          </button>

          <button
            onClick={handleToggleTamper}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              isTampered
                ? "bg-emerald-600 text-white border-emerald-500 shadow-md"
                : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100"
            }`}
          >
            {isTampered ? "Reset to Legitimate State" : "Simulate File Tampering"}
          </button>
          
          <button
            onClick={() => setShowTransferModal(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/30 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} />
            <span>Log Transfer Event</span>
          </button>
        </div>
      </div>

      {/* ── Tampering Alert Box ── */}
      {isTampered && (
        <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/80 border-2 border-rose-500 text-rose-900 dark:text-rose-200 shadow-xl">
          <div className="flex items-start gap-3.5">
            <AlertOctagon size={26} className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 animate-bounce" />
            <div className="space-y-2 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-rose-700 dark:text-rose-300 uppercase tracking-wider">
                  SECURITY ALERT: CRITICAL HASH MISMATCH DETECTED
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-mono font-bold">
                  CHAIN LOCKDOWN
                </span>
              </div>
              <p className="text-xs text-rose-700 dark:text-rose-300">
                The calculated checksum on disk diverges from the original acquisition seal. Custody transfer is frozen until re-certified.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono pt-1">
                <div className="p-2 rounded-lg bg-white dark:bg-black/50 border border-rose-300 dark:border-rose-800">
                  <span className="text-slate-400 block text-[9px] uppercase">ORIGINAL VAULT SEAL (SHA-256)</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold break-all">{evidenceDetails.hash}</span>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-black/50 border border-rose-300 dark:border-rose-600">
                  <span className="text-rose-500 block text-[9px] uppercase">CURRENT TAMPERED HASH</span>
                  <span className="text-rose-600 dark:text-rose-400 font-bold break-all">39bf81c5a98290faef728b9c1d2e3f4a5b6c7d8e9f0123456789abcdef01234</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Top Evidence Details Card (Step 10 Infographic) ── */}
      <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-blue-900/40 mb-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={18} className="text-blue-600 dark:text-cyan-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Evidence Details (Step 10)</h2>
          </div>
          <span className="font-mono text-xs font-bold text-blue-600 dark:text-cyan-400">
            Matter: {evidenceDetails.caseNumber} - {evidenceDetails.caseTitle}
          </span>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Photo / Thumbnail of Evidence Item */}
          <div className="w-24 h-24 rounded-2xl bg-slate-100 dark:bg-[#071120] border-2 border-slate-300 dark:border-blue-800/60 flex flex-col items-center justify-center text-center p-2 shadow-inner shrink-0">
            <Smartphone size={32} className="text-blue-600 dark:text-cyan-400" />
            <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300 mt-1">EV-001</span>
          </div>

          {/* Details Table Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 flex-1 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Evidence ID</span>
              <div className="font-mono font-bold text-sm text-blue-600 dark:text-cyan-400 mt-0.5">
                {evidenceDetails.id}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Description</span>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                {evidenceDetails.description}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Collected Date</span>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                {evidenceDetails.collectedDate}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Collected By</span>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                {evidenceDetails.collectedBy}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Current Location</span>
              <div className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
                <CheckCircle2 size={13} />
                <span>{evidenceDetails.currentLocation}</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Integrity Status</span>
              <div className="font-bold text-blue-600 dark:text-cyan-400 mt-0.5">
                {isTampered ? "Tampering Suspected" : "Verified Sealed"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Vertical Chain of Custody Timeline (Step 10 Exact Replica) ── */}
      <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-blue-900/40">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Chain of Custody Events</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Sequential, timestamped handling log conforming to ISO/IEC 27037</p>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
            {custodyTrail.length} Custody Transitions
          </span>
        </div>

        {/* Vertical Timeline */}
        <div className="relative pl-6 sm:pl-8 space-y-6 border-l-2 border-blue-500/40 ml-4 sm:ml-6">
          {custodyTrail.map((item, index) => (
            <div key={item.id} className="relative group">
              {/* Timeline Bullet Node */}
              <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shadow-md shadow-blue-600/30">
                {index + 1}
              </div>

              {/* Event Card */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30 space-y-1.5 transition-colors hover:border-blue-400">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-600 dark:text-cyan-400">
                      {item.date}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="font-mono text-xs text-slate-500">{item.time}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-cyan-300 border border-blue-200 dark:border-blue-800">
                    Location: {item.location}
                  </span>
                </div>

                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {item.action}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.notes}
                </p>

                <div className="pt-2 text-[10px] font-mono text-slate-400 flex items-center gap-1.5">
                  <KeyRound size={11} className="text-emerald-500" />
                  <span>Officer Signature: {item.actor} • Verified Under Digital Pin</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Log Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-[#0c1c33] rounded-3xl p-6 border border-slate-200 dark:border-blue-900/50 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Log Evidence Custody Transfer</h3>
            <p className="text-xs text-slate-500">Record physical or judicial custody movement of Item EV-001.</p>

            <form onSubmit={handleAddTransfer} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Transfer Recipient</label>
                <input
                  type="text"
                  value={newTransferActor}
                  onChange={(e) => setNewTransferActor(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 text-slate-900 dark:text-white font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Destination Facility</label>
                <input
                  type="text"
                  value={newTransferLocation}
                  onChange={(e) => setNewTransferLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 text-slate-900 dark:text-white font-medium"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md cursor-pointer"
                >
                  Record Custody Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChainOfCustodyPage;
